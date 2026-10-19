import { createHash, randomBytes } from 'node:crypto';
import { round2 } from '../shared/money';
import { payoutFor } from '../shared/payout';
import {
  MAX_RACE_ITEMS,
  MIN_RACE_STAKE,
  RACE_BETS,
  RACE_SIZE,
  betWins,
  finishOrder,
  halloweenActive,
  lineupFromDigest,
  lineupMessage,
  resultMessage,
  type HalloweenState,
  type RaceBet,
  type RaceResult,
} from '../shared/halloween';
import { assertActive, type Viewer } from './auth';
import { activeBrainrots, publicName } from './catalog';
import { ms, num, q, tx, type Queryable } from './db';
import { payOut, recordDrop, spendCoins, takeItem } from './economy';
import { bad } from './errors';
import { getSettings } from './settings';
import { ids, int, money, oneOf, type Body } from './validate';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
const lineupOf = (seed: string) => lineupFromDigest(sha256(lineupMessage(seed)));

function newSeed() {
  const seed = randomBytes(32).toString('hex');
  return { seed, hash: sha256(seed) };
}

/** The player's next race key, created on first use; locked by a race so that it is used exactly once. */
async function seedRow(c: Queryable, userId: number, lock: boolean) {
  const s = newSeed();
  await c.query('INSERT INTO halloween_seeds (user_id, seed, hash) VALUES ($1, $2, $3) ON CONFLICT (user_id) DO NOTHING', [userId, s.seed, s.hash]);
  const { rows } = await c.query<{ seed: string; hash: string }>(`SELECT seed, hash FROM halloween_seeds WHERE user_id = $1${lock ? ' FOR UPDATE' : ''}`, [userId]);
  return rows[0]!;
}

interface DropRow {
  result: 'win' | 'lose';
  stake_value: string;
  payout_value: string | null;
  brainrot_id: string | null;
  meta: { runner?: string; bet?: RaceBet; odds?: number } | null;
  created_at: string;
}

export async function halloweenState(v: Viewer): Promise<HalloweenState> {
  const settings = await getSettings();
  const [seed, mine, top] = await Promise.all([
    tx((c) => seedRow(c, v.id, false)),
    q<DropRow>(
      `SELECT result, stake_value, payout_value, brainrot_id, meta, created_at FROM drops
       WHERE user_id = $1 AND game = 'halloween' ORDER BY id DESC LIMIT 12`,
      [v.id],
    ),
    q<DropRow & { first_name: string; last_name: string | null }>(
      `SELECT d.result, d.stake_value, d.payout_value, d.brainrot_id, d.meta, d.created_at, u.first_name, u.last_name
       FROM drops d JOIN users u ON u.id = d.user_id
       WHERE d.game = 'halloween' AND d.result = 'win'
       ORDER BY d.payout_value DESC, d.id LIMIT 10`,
    ),
  ]);
  return {
    event: { ...settings.halloween, active: halloweenActive(settings.halloween) },
    nextHash: seed.hash,
    lineup: lineupOf(seed.seed),
    mine: mine.map((d) => ({
      runner: d.meta?.runner ?? '',
      bet: d.meta?.bet ?? 'win',
      odds: Number(d.meta?.odds ?? 0),
      won: d.result === 'win',
      value: num(d.payout_value),
      stakeValue: num(d.stake_value),
      at: ms(d.created_at)!,
    })),
    top: top.map((d) => ({
      name: publicName(d),
      runner: d.meta?.runner ?? '',
      bet: d.meta?.bet ?? 'win',
      odds: Number(d.meta?.odds ?? 0),
      value: num(d.payout_value),
      brainrotId: d.brainrot_id,
      at: ms(d.created_at)!,
    })),
  };
}

/** One race: the stake (brainrots and/or coins) on one runner; it pays the odds shown on the card if the bet comes in. */
export async function runRace(v: Viewer, body: Body): Promise<RaceResult> {
  assertActive(v);
  const pick = int(body.pick, 'бегун', 0, RACE_SIZE - 1);
  const bet = oneOf<RaceBet>(body.bet, 'ставка', RACE_BETS);
  const raw = body.itemIds ?? [];
  const itemIds = Array.isArray(raw) && raw.length === 0 ? [] : ids(raw, 'брейнроты', MAX_RACE_ITEMS);
  const coins = body.coins === undefined || body.coins === null || body.coins === 0 ? 0 : money(body.coins, 'монеты', 0.01, 100_000_000);
  if (!itemIds.length && !coins) throw bad('invalid', 'Поставь брейнротов или монеты');
  const settings = await getSettings();
  if (!halloweenActive(settings.halloween)) throw bad('event_over', 'Хэллоуин-ивент закончился');
  return tx(async (c) => {
    const key = await seedRow(c, v.id, true);
    const lineup = lineupOf(key.seed);
    // The card the player saw: a different id means their lineup is stale (another device raced meanwhile).
    if (typeof body.runner === 'string' && body.runner !== lineup.runners[pick]!.id) throw bad('lineup_changed', 'Состав забега обновился — посмотри новых бегунов');
    const odds = lineup.runners[pick]![bet];
    if (odds === null) throw bad('no_odds', 'На это ставка не принимается — выбери «Победит»');
    const stakes = [];
    for (const id of itemIds) stakes.push(await takeItem(c, v.id, id));
    if (coins) await spendCoins(c, v.id, coins);
    const stakeValue = round2(stakes.reduce((s, x) => s + x.price, 0) + coins);
    if (stakeValue < MIN_RACE_STAKE) throw bad('stake_too_small', `Ставка — от ${MIN_RACE_STAKE} B`);
    const order = finishOrder(lineup.strength, sha256(resultMessage(key.seed)));
    const won = betWins(bet, order.indexOf(pick));
    const payout = won ? payoutFor(stakeValue * odds, await activeBrainrots(c)) : { brainrot: null, coins: 0, value: 0 };
    const itemId = won ? await payOut(c, v.id, payout, 'halloween') : null;
    const next = newSeed();
    await c.query('UPDATE halloween_seeds SET seed = $2, hash = $3, nonce = nonce + 1 WHERE user_id = $1', [v.id, next.seed, next.hash]);
    await recordDrop(c, {
      userId: v.id,
      game: 'halloween',
      win: won,
      stakeValue,
      brainrotId: payout.brainrot?.id ?? null,
      coins: payout.coins,
      payoutValue: payout.value,
      meta: {
        runner: lineup.runners[pick]!.id,
        bet,
        odds,
        order: order.map((i) => lineup.runners[i]!.id),
        hash: key.hash,
        seed: key.seed,
        from: stakes.map((x) => x.brainrotId),
        coins: coins || undefined,
      },
    });
    return {
      lineup,
      order,
      pick,
      bet,
      odds,
      won,
      stakeValue,
      payout: { brainrotId: payout.brainrot?.id ?? null, coins: payout.coins, itemId, value: payout.value },
      seed: key.seed,
      hash: key.hash,
      nextHash: next.hash,
      next: lineupOf(next.seed),
    };
  });
}
