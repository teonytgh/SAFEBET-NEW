import { createHash, randomBytes } from 'node:crypto';
import {
  BOT_ID,
  FLIP_IDLE_MS,
  FLIP_SIDES,
  FLIP_SIDE_NAME,
  MAX_FLIP_ITEMS,
  MAX_FLIP_VALUE,
  MIN_FLIP_VALUE,
  botStake,
  flipMessage,
  flipRange,
  flipSide,
  inFlipRange,
  type FlipSide,
  type FlipView,
  type FlipsState,
} from '../shared/flip';
import { round2 } from '../shared/money';
import { assertActive, type Viewer } from './auth';
import { ensureSchema } from './autoMigrate';
import { activeBrainrots, publicName } from './catalog';
import { ms, num, q, tx, type Queryable } from './db';
import { giveItems, recordDrop, takeItem } from './economy';
import { bad, notFound } from './errors';
import { afterResponse, touch } from './live';
import { escapeHtml, notify } from './telegram';
import { ids, int, oneOf, type Body } from './validate';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

interface FlipRow {
  id: string;
  creator_id: string;
  side: FlipSide;
  creator_items: string[];
  creator_value: string;
  joiner_id: string | null;
  bot: boolean;
  joiner_items: string[] | null;
  joiner_value: string | null;
  seed: string;
  hash: string;
  result: FlipSide | null;
  status: FlipView['status'];
  created_at: string;
  finished_at: string | null;
}

interface ViewRow extends FlipRow {
  c_first: string;
  c_last: string | null;
  c_photo: string | null;
  c_pub: string | null;
  j_first: string | null;
  j_last: string | null;
  j_photo: string | null;
  j_pub: string | null;
}

/** Flips with both players' public names; `bucket` tags the parts of the lobby query. */
const withPlayers = (bucket = '') => `
  SELECT ${bucket ? `'${bucket}' AS bucket, ` : ''}f.*, cu.first_name AS c_first, cu.last_name AS c_last, cu.photo_url AS c_photo,
         cu.public_id AS c_pub, ju.first_name AS j_first, ju.last_name AS j_last, ju.photo_url AS j_photo, ju.public_id AS j_pub
  FROM flips f JOIN users cu ON cu.id = f.creator_id LEFT JOIN users ju ON ju.id = f.joiner_id`;

function view(r: ViewRow, viewerId: number): FlipView {
  const creatorValue = num(r.creator_value);
  return {
    id: num(r.id),
    status: r.status,
    side: r.side,
    creator: { name: publicName({ first_name: r.c_first, last_name: r.c_last }), photoUrl: r.c_photo, publicId: r.c_pub },
    creatorItems: r.creator_items,
    creatorValue,
    joiner: r.bot
      ? { name: 'Бот', photoUrl: null, publicId: null }
      : r.j_first !== null
        ? { name: publicName({ first_name: r.j_first, last_name: r.j_last }), photoUrl: r.j_photo, publicId: r.j_pub }
        : null,
    bot: r.bot,
    joinerItems: r.joiner_items ?? [],
    joinerValue: num(r.joiner_value),
    result: r.result,
    winner: r.result === null ? null : r.result === r.side ? 'creator' : 'joiner',
    range: flipRange(creatorValue),
    hash: r.hash,
    // The key stays secret until the coin has landed.
    key: r.status === 'done' ? r.seed : null,
    joinerTag: r.bot ? BOT_ID : r.j_pub,
    mine: num(r.creator_id) === viewerId ? 'creator' : r.joiner_id !== null && num(r.joiner_id) === viewerId ? 'joiner' : null,
    createdAt: ms(r.created_at)!,
    finishedAt: ms(r.finished_at),
  };
}

async function viewById(c: Queryable, id: number, viewerId: number) {
  return view((await c.query<ViewRow>(`${withPlayers()} WHERE f.id = $1`, [id])).rows[0]!, viewerId);
}

/** The lobby, the player's open flip and the latest flips — one round trip. */
export async function flipsState(v: Viewer): Promise<FlipsState> {
  await ensureSchema();
  const rows = await q<ViewRow & { bucket: 'open' | 'recent' | 'mine' }>(
    `(${withPlayers('open')} WHERE f.status = 'open' ORDER BY f.created_at DESC LIMIT 50)
     UNION ALL
     (${withPlayers('recent')} WHERE f.status = 'done' ORDER BY f.finished_at DESC LIMIT 15)
     UNION ALL
     (${withPlayers('mine')} WHERE f.status = 'done' AND (f.creator_id = $1 OR f.joiner_id = $1) ORDER BY f.finished_at DESC LIMIT 10)`,
    [v.id],
  );
  const open = rows.filter((r) => r.bucket === 'open').map((r) => view(r, v.id));
  return {
    open: open.filter((f) => f.mine !== 'creator'),
    mine: open.find((f) => f.mine === 'creator') ?? null,
    recent: rows.filter((r) => r.bucket === 'recent').map((r) => view(r, v.id)),
    myRecent: rows.filter((r) => r.bucket === 'mine').map((r) => view(r, v.id)),
  };
}

async function takeStake(c: Queryable, userId: number, itemIds: number[]) {
  const stakes = [];
  for (const id of itemIds) stakes.push(await takeItem(c, userId, id));
  return { items: stakes.map((s) => s.brainrotId), value: round2(stakes.reduce((s, x) => s + x.price, 0)) };
}

function stakeIds(body: Body) {
  if (body.coins) throw bad('items_only', 'Ставка — только брейнроты');
  const raw = body.itemIds ?? [];
  if (Array.isArray(raw) && raw.length === 0) throw bad('invalid', 'Поставь брейнротов');
  return ids(raw, 'брейнроты', MAX_FLIP_ITEMS);
}

/** Opens a flip: the stake leaves the inventory, the key's hash is shown. One open flip per player. */
export async function createFlip(v: Viewer, body: Body): Promise<{ flip: FlipView }> {
  assertActive(v);
  await ensureSchema();
  const side = oneOf(body.side, 'сторона', FLIP_SIDES);
  const itemIds = stakeIds(body);
  try {
    return await tx(async (c) => {
      const stake = await takeStake(c, v.id, itemIds);
      if (stake.value < MIN_FLIP_VALUE) throw bad('stake_too_small', `Ставка — от ${MIN_FLIP_VALUE} B`);
      if (stake.value > MAX_FLIP_VALUE) throw bad('limit', `Ставка — до ${MAX_FLIP_VALUE.toLocaleString('ru-RU')} B`);
      const seed = randomBytes(32).toString('hex');
      const { rows } = await c.query<{ id: string }>(
        `INSERT INTO flips (creator_id, side, creator_items, creator_value, seed, hash) VALUES ($1, $2, $3::jsonb, $4, $5, $6) RETURNING id`,
        [v.id, side, JSON.stringify(stake.items), stake.value, seed, sha256(seed)],
      );
      return { flip: await viewById(c, num(rows[0]!.id), v.id) };
    });
  } catch (e) {
    // The unique index: another flip of this player is still open.
    if ((e as { code?: string }).code === '23505') throw bad('flip_open', 'У тебя уже есть открытый флип — дождись соперника или отмени его');
    throw e;
  }
}

async function lockOpen(c: Queryable, id: number) {
  const r = (await c.query<FlipRow>('SELECT * FROM flips WHERE id = $1 FOR UPDATE', [id])).rows[0];
  if (!r) throw notFound('Флип не найден');
  if (r.status !== 'open') throw bad('taken', r.status === 'done' ? 'Этот флип уже сыгран' : 'Этот флип отменён');
  return r;
}

/** Counts per brainrot id, so each kind goes in with one insert. */
function counted(list: string[]) {
  const m = new Map<string, number>();
  for (const id of list) m.set(id, (m.get(id) ?? 0) + 1);
  return m;
}

/**
 * The coin lands: the side comes from the key and the joiner's id, the winner takes every brainrot of both sides (the
 * bot's win keeps the player's stake out of the game), both get a history row and the winner a LIVE tile.
 */
async function settle(c: Queryable, r: FlipRow, joiner: { id: number; tag: string; items: string[]; value: number; bot: boolean }) {
  const result = flipSide(sha256(flipMessage(r.seed, joiner.tag)));
  const creatorId = num(r.creator_id);
  const creatorValue = num(r.creator_value);
  const creatorWins = result === r.side;
  const pot = round2(creatorValue + joiner.value);
  const winnerId = creatorWins ? creatorId : joiner.bot ? null : joiner.id;
  if (winnerId !== null) {
    for (const [brainrotId, count] of counted([...r.creator_items, ...joiner.items])) await giveItems(c, winnerId, brainrotId, 'flip', count);
  }
  await c.query(
    `UPDATE flips SET joiner_id = $2, bot = $3, joiner_items = $4::jsonb, joiner_value = $5, result = $6, status = 'done', finished_at = now()
     WHERE id = $1`,
    [r.id, joiner.bot ? null : joiner.id, joiner.bot, JSON.stringify(joiner.items), joiner.value, result],
  );
  const prices = new Map((await c.query<{ id: string; price: string }>('SELECT id, price FROM brainrots WHERE id = ANY($1)', [[...r.creator_items, ...joiner.items]])).rows.map((b) => [b.id, num(b.price)]));
  const dearest = (list: string[]) => list.reduce<string | null>((best, id) => (!best || (prices.get(id) ?? 0) > (prices.get(best) ?? 0) ? id : best), null);
  const meta = { flip: num(r.id), side: r.side, result, bot: joiner.bot, hash: r.hash, seed: r.seed };
  await recordDrop(c, {
    userId: creatorId,
    game: 'flip',
    win: creatorWins,
    stakeValue: creatorValue,
    // A win shows the opponent's dearest brainrot in LIVE.
    brainrotId: creatorWins ? dearest(joiner.items) : null,
    payoutValue: creatorWins ? pot : 0,
    meta,
  });
  if (!joiner.bot) {
    await recordDrop(c, {
      userId: joiner.id,
      game: 'flip',
      win: !creatorWins,
      stakeValue: joiner.value,
      brainrotId: creatorWins ? null : dearest(r.creator_items),
      payoutValue: creatorWins ? 0 : pot,
      meta,
    });
  }
  touch(creatorId, 'me', 'flips');
  return { result, creatorWins, pot };
}

/** Joins someone else's flip with a stake within ±10 % of theirs; the coin is thrown at once. */
export async function joinFlip(v: Viewer, idParam: string, body: Body): Promise<{ flip: FlipView }> {
  assertActive(v);
  await ensureSchema();
  const id = int(idParam, 'флип');
  const itemIds = stakeIds(body);
  const done = await tx(async (c) => {
    const r = await lockOpen(c, id);
    if (num(r.creator_id) === v.id) throw bad('own_flip', 'Это твой флип — зайти в него нельзя');
    const stake = await takeStake(c, v.id, itemIds);
    if (!inFlipRange(num(r.creator_value), stake.value)) {
      const range = flipRange(num(r.creator_value));
      throw bad('out_of_range', `Нужна ставка от ${range.min.toLocaleString('ru-RU')} до ${range.max.toLocaleString('ru-RU')} B`);
    }
    const tag = (await c.query<{ public_id: string }>('SELECT public_id FROM users WHERE id = $1', [v.id])).rows[0]!.public_id;
    const s = await settle(c, r, { id: v.id, tag, items: stake.items, value: stake.value, bot: false });
    return { ...s, creatorId: num(r.creator_id), flip: await viewById(c, id, v.id) };
  });
  const joinerName = escapeHtml(done.flip.joiner?.name ?? 'Игрок');
  await afterResponse(() =>
    notify(
      done.creatorId,
      done.creatorWins
        ? `🪙 ${joinerName} зашёл в твой BrainFlip — монета показала <b>${FLIP_SIDE_NAME[done.result]}</b>, ты забрал банк на <b>${done.pot.toLocaleString('ru-RU')} B</b>!`
        : `🪙 ${joinerName} зашёл в твой BrainFlip — монета показала <b>${FLIP_SIDE_NAME[done.result]}</b>. В этот раз не повезло.`,
    ),
  );
  return { flip: done.flip };
}

/**
 * The creator plays the house bot: its stake is botStake (≤ 90 % of the player's) from the current catalog, the same
 * one the player saw (`expect`), else `offer_changed`.
 */
export async function botFlip(v: Viewer, idParam: string, body: Body): Promise<{ flip: FlipView }> {
  assertActive(v);
  await ensureSchema();
  const id = int(idParam, 'флип');
  const expect = Number(body.expect);
  return tx(async (c) => {
    const r = await lockOpen(c, id);
    if (num(r.creator_id) !== v.id) throw bad('not_yours', 'С ботом играет только тот, кто открыл флип');
    const offer = botStake(num(r.creator_value), await activeBrainrots(c));
    if (!offer) throw bad('no_bot_stake', 'Бот не может подобрать ставку под эту сумму');
    if (!Number.isFinite(expect) || Math.abs(offer.value - expect) > 0.004) {
      throw bad('offer_changed', 'Ставка бота изменилась — посмотри ещё раз', { offer: { items: offer.items.map((b) => b.id), value: offer.value } });
    }
    await settle(c, r, { id: 0, tag: BOT_ID, items: offer.items.map((b) => b.id), value: offer.value, bot: true });
    return { flip: await viewById(c, id, v.id) };
  });
}

async function refund(c: Queryable, r: FlipRow) {
  for (const [brainrotId, count] of counted(r.creator_items)) await giveItems(c, num(r.creator_id), brainrotId, 'flip_refund', count);
  await c.query(`UPDATE flips SET status = 'cancelled', finished_at = now() WHERE id = $1`, [r.id]);
  touch(num(r.creator_id), 'me', 'flips');
}

/** The creator takes the flip back before anyone joins: the same brainrots return. */
export async function cancelFlip(v: Viewer, idParam: string): Promise<{ flip: FlipView }> {
  assertActive(v);
  await ensureSchema();
  const id = int(idParam, 'флип');
  return tx(async (c) => {
    const r = await lockOpen(c, id);
    if (num(r.creator_id) !== v.id) throw bad('not_yours', 'Отменить флип может только тот, кто его открыл');
    await refund(c, r);
    return { flip: await viewById(c, id, v.id) };
  });
}

/** The tick: flips nobody joined within FLIP_IDLE_MS are cancelled and the brainrots go back. */
export async function closeIdleFlips(now = Date.now()) {
  await ensureSchema();
  const cutoff = new Date(now - FLIP_IDLE_MS);
  const stale = await q<{ id: string }>(`SELECT id FROM flips WHERE status = 'open' AND created_at < $1 ORDER BY created_at LIMIT 20`, [cutoff]);
  let closed = 0;
  for (const { id } of stale) {
    const r = await tx(async (c) => {
      const row = (await c.query<FlipRow>(`SELECT * FROM flips WHERE id = $1 AND status = 'open' AND created_at < $2 FOR UPDATE`, [id, cutoff])).rows[0];
      if (row) await refund(c, row);
      return row;
    });
    if (!r) continue;
    closed++;
    await afterResponse(() => notify(num(r.creator_id), '🪙 Твой BrainFlip 30 минут ждал соперника — брейнроты вернулись в инвентарь.'));
  }
  return closed;
}
