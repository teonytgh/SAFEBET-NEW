/**
 * «Сундуки Сэмми» (2026-11-14) — rules in shared/chests.ts. Built like «Мины»: a per-player key committed before the
 * stake, the traps stored with the round and never sent before it ends, the tick closes rounds left alone.
 */
import { createHash, randomBytes } from 'node:crypto';
import { round2 } from '../shared/money';
import { payoutFor } from '../shared/payout';
import {
  CHESTS,
  MAX_CHEST_ITEMS,
  MAX_CHEST_PAYOUT,
  MIN_CHEST_STAKE,
  chestMessage,
  chestMultiplier,
  nextOpenProblem,
  trapsFromDigests,
  type ChestRun,
  type ChestState,
} from '../shared/chests';
import { assertActive, type Viewer } from './auth';
import { activeBrainrots, publicName } from './catalog';
import { ms, num, q, tx, type Queryable } from './db';
import { giveItems, payOut, recordDrop, stakeDemo, takeItem } from './economy';
import { bad } from './errors';
import { afterResponse } from './live';
import { assertGameOpen } from './stage';
import { notify } from './telegram';
import { ids, int, type Body } from './validate';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
export const CHESTS_IDLE_MS = 30 * 60 * 1000;

function newSeed() {
  const seed = randomBytes(32).toString('hex');
  return { seed, hash: sha256(seed) };
}

async function seedRow(c: Queryable, userId: number, lock: boolean) {
  const s = newSeed();
  await c.query('INSERT INTO chests_seeds (user_id, seed, hash) VALUES ($1, $2, $3) ON CONFLICT (user_id) DO NOTHING', [userId, s.seed, s.hash]);
  const { rows } = await c.query<{ seed: string; hash: string }>(`SELECT seed, hash FROM chests_seeds WHERE user_id = $1${lock ? ' FOR UPDATE' : ''}`, [userId]);
  return rows[0]!;
}

interface RunRow {
  id: string;
  user_id: string;
  stake_value: string;
  stake: string[];
  seed: string;
  hash: string;
  traps: number[];
  picks: number[];
  bust: number | null;
  status: ChestRun['status'];
  payout: ChestRun['payout'];
  demo: boolean;
}

function runView(r: RunRow): ChestRun {
  const over = r.status !== 'active';
  return {
    id: num(r.id),
    picks: r.picks,
    status: r.status,
    bust: r.bust,
    stakeValue: num(r.stake_value),
    stake: r.stake,
    multiplier: chestMultiplier(r.picks.length),
    hash: r.hash,
    seed: over ? r.seed : null,
    traps: over ? r.traps : null,
    payout: r.payout,
  };
}

const activeRun = async (c: Queryable, userId: number) =>
  (await c.query<RunRow>(`SELECT * FROM chests_runs WHERE user_id = $1 AND status = 'active' FOR UPDATE`, [userId])).rows[0];

interface DropRow {
  result: 'win' | 'lose';
  stake_value: string;
  payout_value: string | null;
  brainrot_id: string | null;
  meta: { picks?: number; multiplier?: number } | null;
  created_at: string;
}

export async function chestsState(v: Viewer): Promise<ChestState> {
  const [seed, run, mine, top] = await Promise.all([
    tx((c) => seedRow(c, v.id, false)),
    q<RunRow>(`SELECT * FROM chests_runs WHERE user_id = $1 AND status = 'active'`, [v.id]),
    q<DropRow>(`SELECT result, stake_value, payout_value, brainrot_id, meta, created_at FROM drops WHERE user_id = $1 AND game = 'chests' ORDER BY id DESC LIMIT 12`, [v.id]),
    q<DropRow & { first_name: string; last_name: string | null; hide_stats: boolean }>(
      `SELECT d.result, d.stake_value, d.payout_value, d.brainrot_id, d.meta, d.created_at, u.first_name, u.last_name, u.hide_stats
       FROM drops d JOIN users u ON u.id = d.user_id
       WHERE d.game = 'chests' AND d.result = 'win' AND NOT d.demo AND d.created_at > now() - interval '7 days'
       ORDER BY d.payout_value DESC, d.id LIMIT 10`,
    ),
  ]);
  return {
    nextHash: seed.hash,
    run: run[0] ? runView(run[0]) : null,
    mine: mine.map((d) => ({
      picks: d.meta?.picks ?? 0,
      won: d.result === 'win',
      multiplier: Number(d.meta?.multiplier ?? 0),
      value: num(d.payout_value),
      stakeValue: num(d.stake_value),
      at: ms(d.created_at)!,
    })),
    top: top.map((d) => ({ name: publicName(d), multiplier: Number(d.meta?.multiplier ?? 0), value: num(d.payout_value), brainrotId: d.brainrot_id, at: ms(d.created_at)! })),
  };
}

export async function startChests(v: Viewer, body: Body): Promise<{ run: ChestRun; nextHash: string }> {
  assertActive(v);
  await assertGameOpen('chests', v);
  if (body.coins) throw bad('items_only', 'Ставка — только брейнроты');
  const raw = body.itemIds ?? [];
  if (Array.isArray(raw) && raw.length === 0) throw bad('invalid', 'Поставь брейнротов');
  const itemIds = ids(raw, 'брейнроты', MAX_CHEST_ITEMS);
  return tx(async (c) => {
    const key = await seedRow(c, v.id, true);
    if (await activeRun(c, v.id)) throw bad('run_active', 'Сначала закончи раунд');
    const stakes = [];
    for (const id of itemIds) stakes.push(await takeItem(c, v.id, id));
    const demo = stakeDemo(stakes);
    const stakeValue = round2(stakes.reduce((s, x) => s + x.price, 0));
    if (stakeValue < MIN_CHEST_STAKE) throw bad('stake_too_small', 'Поставь брейнротов');
    if (nextOpenProblem(0, stakeValue)) throw bad('limit', `Слишком большая ставка: выигрыш больше ${MAX_CHEST_PAYOUT.toLocaleString('ru-RU')} B`);
    const traps = trapsFromDigests(Array.from({ length: CHESTS }, (_, i) => sha256(chestMessage(key.seed, i))));
    const { rows } = await c.query<RunRow>(
      `INSERT INTO chests_runs (user_id, stake_value, stake, seed, hash, traps, demo) VALUES ($1, $2, $3::jsonb, $4, $5, $6, $7) RETURNING *`,
      [v.id, stakeValue, JSON.stringify(stakes.map((x) => x.brainrotId)), key.seed, key.hash, traps, demo],
    );
    const next = newSeed();
    await c.query('UPDATE chests_seeds SET seed = $2, hash = $3, nonce = nonce + 1 WHERE user_id = $1', [v.id, next.seed, next.hash]);
    return { run: runView(rows[0]!), nextHash: next.hash };
  });
}

async function cashOut(c: Queryable, r: RunRow): Promise<RunRow> {
  const userId = num(r.user_id);
  const stakeValue = num(r.stake_value);
  const multiplier = chestMultiplier(r.picks.length);
  const payout = payoutFor(stakeValue * multiplier, await activeBrainrots(c, { mutants: true }));
  const itemId = await payOut(c, userId, payout, 'chests', r.demo);
  const paid = { brainrotId: payout.brainrot?.id ?? null, coins: payout.coins, itemId, value: payout.value };
  const { rows } = await c.query<RunRow>(
    `UPDATE chests_runs SET status = 'cashed', payout = $2::jsonb, updated_at = now(), finished_at = now() WHERE id = $1 RETURNING *`,
    [r.id, JSON.stringify(paid)],
  );
  await recordDrop(c, {
    userId,
    game: 'chests',
    win: true,
    stakeValue,
    brainrotId: paid.brainrotId,
    coins: paid.coins,
    payoutValue: paid.value,
    meta: { picks: r.picks.length, multiplier, hash: r.hash, seed: r.seed, from: r.stake },
    demo: r.demo,
  });
  return rows[0]!;
}

/** One chest: a trap burns the stake; after the last safe chest the prize is taken at once. */
export async function openChest(v: Viewer, body: Body): Promise<{ run: ChestRun; trapped: boolean }> {
  assertActive(v);
  const chest = int(body.chest, 'сундук', 0, CHESTS - 1);
  return tx(async (c) => {
    const r = await activeRun(c, v.id);
    if (!r) throw bad('no_run', 'Раунд не начат');
    if (r.picks.includes(chest)) throw bad('taken', 'Этот сундук уже открыт');
    const stakeValue = num(r.stake_value);
    if (nextOpenProblem(r.picks.length, stakeValue)) throw bad('limit', 'Дальше открывать нельзя — забирай выигрыш');
    if (r.traps.includes(chest)) {
      const { rows } = await c.query<RunRow>(
        `UPDATE chests_runs SET status = 'busted', bust = $2, updated_at = now(), finished_at = now() WHERE id = $1 RETURNING *`,
        [r.id, chest],
      );
      await recordDrop(c, {
        userId: v.id,
        game: 'chests',
        win: false,
        stakeValue,
        payoutValue: 0,
        meta: { picks: r.picks.length, bust: chest, multiplier: 0, hash: r.hash, seed: r.seed, from: r.stake },
        demo: r.demo,
      });
      return { run: runView(rows[0]!), trapped: true };
    }
    const { rows } = await c.query<RunRow>(`UPDATE chests_runs SET picks = array_append(picks, $2), updated_at = now() WHERE id = $1 RETURNING *`, [r.id, chest]);
    const moved = rows[0]!;
    const done = nextOpenProblem(moved.picks.length, stakeValue) ? await cashOut(c, moved) : moved;
    return { run: runView(done), trapped: false };
  });
}

export async function cashoutChests(v: Viewer): Promise<{ run: ChestRun }> {
  assertActive(v);
  return tx(async (c) => {
    const r = await activeRun(c, v.id);
    if (!r) throw bad('no_run', 'Раунд не начат');
    if (r.picks.length < 1) throw bad('no_step', 'Открой хотя бы один сундук');
    return { run: runView(await cashOut(c, r)) };
  });
}

/** Rounds left alone for 30 minutes: after a safe chest the prize is taken, before one the stake goes back. */
export async function closeIdleChests(now = Date.now()) {
  const cutoff = new Date(now - CHESTS_IDLE_MS);
  const stale = await q<{ id: string }>(`SELECT id FROM chests_runs WHERE status = 'active' AND updated_at < $1 ORDER BY updated_at LIMIT 20`, [cutoff]);
  let closed = 0;
  for (const { id } of stale) {
    const done = await tx(async (c) => {
      const r = (await c.query<RunRow>(`SELECT * FROM chests_runs WHERE id = $1 AND status = 'active' AND updated_at < $2 FOR UPDATE`, [id, cutoff])).rows[0];
      if (!r) return null;
      if (r.picks.length >= 1) return cashOut(c, r);
      for (const brainrotId of r.stake) await giveItems(c, num(r.user_id), brainrotId, 'chests_refund', 1, r.demo);
      return (await c.query<RunRow>(`UPDATE chests_runs SET status = 'refunded', updated_at = now(), finished_at = now() WHERE id = $1 RETURNING *`, [r.id])).rows[0]!;
    });
    if (!done) continue;
    closed++;
    await afterResponse(() =>
      notify(
        num(done.user_id),
        done.status === 'refunded'
          ? '🧰 Раунд в «Сундуках Сэмми» простоял 30 минут — ставка вернулась в инвентарь.'
          : `🧰 Ты оставил «Сундуки Сэмми» после ${done.picks.length} сундуков — выигрыш <b>${(done.payout?.value ?? 0).toLocaleString('ru-RU')} B</b> уже в инвентаре.`,
      ),
    );
  }
  return closed;
}
