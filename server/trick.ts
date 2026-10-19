import { createHash, randomBytes } from 'node:crypto';
import { halloweenActive } from '../shared/halloween';
import { round2 } from '../shared/money';
import { payoutFor } from '../shared/payout';
import {
  HOUSE_IDS,
  MAX_STOPS,
  MAX_TRICK_ITEMS,
  MAX_TRICK_MULT,
  MIN_TRICK_STAKE,
  knocksFromDigest,
  routeMultiplier,
  routeProblem,
  trickMessage,
  type HouseId,
  type TrickResult,
  type TrickState,
} from '../shared/trick';
import { assertActive, type Viewer } from './auth';
import { activeBrainrots, publicName } from './catalog';
import { ms, num, q, tx, type Queryable } from './db';
import { payOut, recordDrop, spendCoins, takeItem } from './economy';
import { bad } from './errors';
import { getSettings } from './settings';
import { ids, money, oneOf, type Body } from './validate';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

function newSeed() {
  const seed = randomBytes(32).toString('hex');
  return { seed, hash: sha256(seed) };
}

/** The player's next night key, created on first use; locked by a walk so that it is used exactly once. */
async function seedRow(c: Queryable, userId: number, lock: boolean) {
  const s = newSeed();
  await c.query('INSERT INTO trick_seeds (user_id, seed, hash) VALUES ($1, $2, $3) ON CONFLICT (user_id) DO NOTHING', [userId, s.seed, s.hash]);
  const { rows } = await c.query<{ seed: string; hash: string }>(`SELECT seed, hash FROM trick_seeds WHERE user_id = $1${lock ? ' FOR UPDATE' : ''}`, [userId]);
  return rows[0]!;
}

interface DropRow {
  result: 'win' | 'lose';
  stake_value: string;
  payout_value: string | null;
  brainrot_id: string | null;
  meta: { route?: HouseId[]; multiplier?: number } | null;
  created_at: string;
}

export async function trickState(v: Viewer): Promise<TrickState> {
  const settings = await getSettings();
  const [seed, mine, top] = await Promise.all([
    tx((c) => seedRow(c, v.id, false)),
    q<DropRow>(`SELECT result, stake_value, payout_value, brainrot_id, meta, created_at FROM drops WHERE user_id = $1 AND game = 'trick' ORDER BY id DESC LIMIT 12`, [v.id]),
    q<DropRow & { first_name: string; last_name: string | null }>(
      `SELECT d.result, d.stake_value, d.payout_value, d.brainrot_id, d.meta, d.created_at, u.first_name, u.last_name
       FROM drops d JOIN users u ON u.id = d.user_id
       WHERE d.game = 'trick' AND d.result = 'win'
       ORDER BY d.payout_value DESC, d.id LIMIT 10`,
    ),
  ]);
  return {
    event: { ...settings.halloween, active: halloweenActive(settings.halloween) },
    nextHash: seed.hash,
    mine: mine.map((d) => ({
      route: d.meta?.route ?? [],
      won: d.result === 'win',
      multiplier: Number(d.meta?.multiplier ?? 0),
      value: num(d.payout_value),
      stakeValue: num(d.stake_value),
      at: ms(d.created_at)!,
    })),
    top: top.map((d) => ({
      name: publicName(d),
      route: d.meta?.route ?? [],
      multiplier: Number(d.meta?.multiplier ?? 0),
      value: num(d.payout_value),
      brainrotId: d.brainrot_id,
      at: ms(d.created_at)!,
    })),
  };
}

/** One night: the stake goes in, the walker knocks door by door; treats all the way pay the route multiplier. */
export async function walkNight(v: Viewer, body: Body): Promise<TrickResult> {
  assertActive(v);
  if (!Array.isArray(body.route) || body.route.length > MAX_STOPS) throw bad('invalid', `Маршрут — от 1 до ${MAX_STOPS} домов`);
  const route = body.route.map((h) => oneOf<HouseId>(h, 'дом', HOUSE_IDS));
  const problem = routeProblem(route);
  if (problem === 'empty' || problem === 'too_long') throw bad('invalid', `Маршрут — от 1 до ${MAX_STOPS} домов`);
  if (problem === 'too_scary') throw bad('too_scary', `Слишком страшный маршрут — больше x${MAX_TRICK_MULT}`);
  const raw = body.itemIds ?? [];
  const itemIds = Array.isArray(raw) && raw.length === 0 ? [] : ids(raw, 'брейнроты', MAX_TRICK_ITEMS);
  const coins = body.coins === undefined || body.coins === null || body.coins === 0 ? 0 : money(body.coins, 'монеты', 0.01, 100_000_000);
  if (!itemIds.length && !coins) throw bad('invalid', 'Поставь брейнротов или монеты');
  const settings = await getSettings();
  if (!halloweenActive(settings.halloween)) throw bad('event_over', 'Хэллоуин-ивент закончился');
  return tx(async (c) => {
    const key = await seedRow(c, v.id, true);
    const stakes = [];
    for (const id of itemIds) stakes.push(await takeItem(c, v.id, id));
    if (coins) await spendCoins(c, v.id, coins);
    const stakeValue = round2(stakes.reduce((s, x) => s + x.price, 0) + coins);
    if (stakeValue < MIN_TRICK_STAKE) throw bad('stake_too_small', `Ставка — от ${MIN_TRICK_STAKE} B`);
    const multiplier = routeMultiplier(route);
    const knocks = knocksFromDigest(route, sha256(trickMessage(key.seed)));
    const won = knocks.length === route.length && knocks.every(Boolean);
    const payout = won ? payoutFor(stakeValue * multiplier, await activeBrainrots(c)) : { brainrot: null, coins: 0, value: 0 };
    const itemId = won ? await payOut(c, v.id, payout, 'trick') : null;
    const next = newSeed();
    await c.query('UPDATE trick_seeds SET seed = $2, hash = $3, nonce = nonce + 1 WHERE user_id = $1', [v.id, next.seed, next.hash]);
    await recordDrop(c, {
      userId: v.id,
      game: 'trick',
      win: won,
      stakeValue,
      brainrotId: payout.brainrot?.id ?? null,
      coins: payout.coins,
      payoutValue: payout.value,
      meta: { route, knocks: knocks.length, multiplier, hash: key.hash, seed: key.seed, from: stakes.map((x) => x.brainrotId), coins: coins || undefined },
    });
    return {
      route,
      knocks,
      won,
      multiplier,
      stakeValue,
      payout: { brainrotId: payout.brainrot?.id ?? null, coins: payout.coins, itemId, value: payout.value },
      seed: key.seed,
      hash: key.hash,
      nextHash: next.hash,
    };
  });
}
