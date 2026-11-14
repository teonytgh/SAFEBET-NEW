/**
 * «Лифт» (2026-11-14) — rules in shared/lift.ts. One round for everybody: made lazily by the first request after the
 * previous one ended (under an advisory lock), its broken floor fixed and hashed at once. Nobody polls for the
 * break: the request that makes a round asks the live hub to tell every open app at the break moment (`scheduleAll`).
 * Exits are settled by the server's clock; the bets still inside when it broke lose, auto exits at or below the
 * broken floor are paid — when anybody next looks (state, a bet) or by the tick.
 */
import { createHash, randomBytes } from 'node:crypto';
import { round2 } from '../shared/money';
import { payoutFor } from '../shared/payout';
import {
  LIFT_BET_MS,
  LIFT_FLOORS,
  LIFT_PAUSE_MS,
  MAX_LIFT_ITEMS,
  MAX_LIFT_PAYOUT,
  MIN_LIFT_STAKE,
  liftBreakAt,
  liftFailFloor,
  liftFloorAt,
  liftMaxFloor,
  liftMessage,
  liftMultiplier,
  type LiftBetView,
  type LiftPush,
  type LiftState,
} from '../shared/lift';
import { assertActive, type Viewer } from './auth';
import { activeBrainrots, publicName } from './catalog';
import { ms, num, q, tx, type Queryable } from './db';
import { payOut, recordDrop, stakeDemo, takeItem } from './economy';
import { bad } from './errors';
import { pushAll, scheduleAll, touch } from './live';
import { assertGameOpen } from './stage';
import { ids, int, type Body } from './validate';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

interface RoundRow {
  id: string;
  seed: string;
  hash: string;
  fail_floor: number;
  starts_at: string;
  break_at: string;
  settled_at: string | null;
}

interface BetRow {
  id: string;
  round_id: string;
  user_id: string;
  stake: string[];
  stake_value: string;
  auto_floor: number | null;
  max_floor: number;
  cashed_floor: number | null;
  payout: { brainrotId: string | null; coins: number; itemId: number | null; value: number } | null;
  lost: boolean;
  demo: boolean;
}

/** The round to show: the running one, or a new one once the last has broken and its pause is over. */
async function currentRound(c: Queryable, now: number): Promise<RoundRow> {
  await c.query(`SELECT pg_advisory_xact_lock(hashtext('lift-round'))`);
  const last = (await c.query<RoundRow>('SELECT * FROM lift_rounds ORDER BY id DESC LIMIT 1')).rows[0];
  if (last && now < ms(last.break_at)! + LIFT_PAUSE_MS) return last;
  const seed = randomBytes(32).toString('hex');
  const failFloor = liftFailFloor(sha256(liftMessage(seed)));
  const startsAt = now + LIFT_BET_MS;
  const breakAt = liftBreakAt(startsAt, failFloor);
  const { rows } = await c.query<RoundRow>(
    `INSERT INTO lift_rounds (seed, hash, fail_floor, starts_at, break_at) VALUES ($1, $2, $3, to_timestamp($4 / 1000.0), to_timestamp($5 / 1000.0)) RETURNING *`,
    [seed, sha256(seed), failFloor, startsAt, breakAt],
  );
  const r = rows[0]!;
  // Every open app hears the break at its moment (the hub's alarm) — nobody has to poll for it.
  scheduleAll(breakAt, { type: 'lift', roundId: num(r.id), failFloor, breakAt, seed } satisfies LiftPush);
  return r;
}

async function payBet(c: Queryable, b: BetRow, floor: number): Promise<BetRow> {
  const stakeValue = num(b.stake_value);
  const multiplier = liftMultiplier(floor);
  const payout = payoutFor(stakeValue * multiplier, await activeBrainrots(c, { mutants: true }));
  const userId = num(b.user_id);
  const itemId = await payOut(c, userId, payout, 'lift', b.demo);
  const paid = { brainrotId: payout.brainrot?.id ?? null, coins: payout.coins, itemId, value: payout.value };
  const { rows } = await c.query<BetRow>(`UPDATE lift_bets SET cashed_floor = $2, payout = $3::jsonb WHERE id = $1 RETURNING *`, [b.id, floor, JSON.stringify(paid)]);
  await recordDrop(c, {
    userId,
    game: 'lift',
    win: true,
    stakeValue,
    brainrotId: paid.brainrotId,
    coins: paid.coins,
    payoutValue: paid.value,
    meta: { floor, multiplier, round: num(b.round_id), from: b.stake },
    demo: b.demo,
  });
  touch(userId, 'me');
  return rows[0]!;
}

/** A broken round: auto exits at or below the broken floor are paid, everyone else still inside loses. Once. */
async function settleRound(c: Queryable, roundId: string) {
  const r = (await c.query<RoundRow>('SELECT * FROM lift_rounds WHERE id = $1 AND settled_at IS NULL FOR UPDATE', [roundId])).rows[0];
  if (!r || Date.now() < ms(r.break_at)!) return;
  const bets = (await c.query<BetRow>('SELECT * FROM lift_bets WHERE round_id = $1 AND cashed_floor IS NULL AND NOT lost FOR UPDATE', [roundId])).rows;
  for (const b of bets) {
    const exit = Math.min(b.auto_floor ?? LIFT_FLOORS + 1, b.max_floor);
    // The roof pays everyone left (up to their cap); otherwise an auto exit counts if the lift got there.
    const floor = r.fail_floor >= LIFT_FLOORS ? Math.min(LIFT_FLOORS, b.max_floor) : exit <= r.fail_floor ? exit : 0;
    if (floor >= 1) await payBet(c, b, floor);
    else {
      await c.query('UPDATE lift_bets SET lost = true WHERE id = $1', [b.id]);
      await recordDrop(c, {
        userId: num(b.user_id),
        game: 'lift',
        win: false,
        stakeValue: num(b.stake_value),
        payoutValue: 0,
        meta: { floor: 0, broke: r.fail_floor, multiplier: 0, round: num(r.id), from: b.stake },
        demo: b.demo,
      });
    }
  }
  await c.query('UPDATE lift_rounds SET settled_at = now() WHERE id = $1', [roundId]);
}

/** Every round that broke and isn't settled yet (state, bets and the tick call it). */
export async function settleLiftRounds(): Promise<number> {
  const due = await q<{ id: string }>(`SELECT id FROM lift_rounds WHERE settled_at IS NULL AND break_at <= now() ORDER BY id LIMIT 5`);
  for (const { id } of due) await tx((c) => settleRound(c, id));
  return due.length;
}

export async function liftState(v: Viewer): Promise<LiftState> {
  await settleLiftRounds();
  const now = Date.now();
  const round = await tx((c) => currentRound(c, now));
  const [bets, hist] = await Promise.all([
    q<BetRow & { first_name: string; last_name: string | null; hide_stats: boolean }>(
      `SELECT b.*, u.first_name, u.last_name, u.hide_stats FROM lift_bets b JOIN users u ON u.id = b.user_id
        WHERE b.round_id = $1 ORDER BY b.stake_value DESC LIMIT 40`,
      [round.id],
    ),
    q<{ fail_floor: number }>(`SELECT fail_floor FROM lift_rounds WHERE break_at <= now() ORDER BY id DESC LIMIT 15`),
  ]);
  const broke = now >= ms(round.break_at)!;
  return {
    serverNow: now,
    round: {
      id: num(round.id),
      hash: round.hash,
      startsAt: ms(round.starts_at)!,
      failFloor: broke ? round.fail_floor : null,
      breakAt: broke ? ms(round.break_at)! : null,
      seed: broke ? round.seed : null,
      bets: bets.map(
        (b): LiftBetView => ({
          name: publicName(b),
          me: num(b.user_id) === v.id,
          stakeValue: num(b.stake_value),
          brainrotId: b.stake[0] ?? null,
          floor: b.cashed_floor,
          lost: b.lost,
          auto: num(b.user_id) === v.id ? b.auto_floor : null,
          payoutValue: b.payout?.value ?? null,
        }),
      ),
    },
    history: hist.map((h) => h.fail_floor),
  };
}

/** A stake for the round that is waiting to go (not one already riding). */
export async function betLift(v: Viewer, body: Body): Promise<LiftState> {
  assertActive(v);
  await assertGameOpen('lift', v);
  if (body.coins) throw bad('items_only', 'Ставка — только брейнроты');
  const raw = body.itemIds ?? [];
  if (Array.isArray(raw) && raw.length === 0) throw bad('invalid', 'Поставь брейнротов');
  const itemIds = ids(raw, 'брейнроты', MAX_LIFT_ITEMS);
  const auto = body.auto === null || body.auto === undefined || body.auto === '' ? null : int(body.auto, 'автовыход', 1, LIFT_FLOORS);
  await settleLiftRounds();
  await tx(async (c) => {
    const now = Date.now();
    const round = await currentRound(c, now);
    if (now >= ms(round.starts_at)! - 300) throw bad('riding', 'Лифт уже поехал — ставка на следующий');
    const has = (await c.query('SELECT 1 FROM lift_bets WHERE round_id = $1 AND user_id = $2', [round.id, v.id])).rows[0];
    if (has) throw bad('already', 'Ты уже в этом лифте');
    const stakes = [];
    for (const id of itemIds) stakes.push(await takeItem(c, v.id, id));
    const demo = stakeDemo(stakes);
    const stakeValue = round2(stakes.reduce((s, x) => s + x.price, 0));
    if (stakeValue < MIN_LIFT_STAKE) throw bad('stake_too_small', 'Поставь брейнротов');
    const maxFloor = liftMaxFloor(stakeValue);
    if (maxFloor < 1) throw bad('limit', `Слишком большая ставка: выигрыш больше ${MAX_LIFT_PAYOUT.toLocaleString('ru-RU')} B`);
    await c.query(
      `INSERT INTO lift_bets (round_id, user_id, stake, stake_value, auto_floor, max_floor, demo) VALUES ($1, $2, $3::jsonb, $4, $5, $6, $7)`,
      [round.id, v.id, JSON.stringify(stakes.map((x) => x.brainrotId)), stakeValue, auto, maxFloor, demo],
    );
  });
  return liftState(v);
}

/** «Выйти»: the floor the lift stands at now, by the server's clock — unless it already broke. */
export async function cashoutLift(v: Viewer): Promise<{ floor: number; multiplier: number; payout: BetRow['payout'] }> {
  assertActive(v);
  await settleLiftRounds();
  return tx(async (c) => {
    const b = (
      await c.query<BetRow>(
        `SELECT b.* FROM lift_bets b JOIN lift_rounds r ON r.id = b.round_id
          WHERE b.user_id = $1 AND b.cashed_floor IS NULL AND NOT b.lost AND r.settled_at IS NULL
          ORDER BY b.id DESC LIMIT 1 FOR UPDATE OF b`,
        [v.id],
      )
    ).rows[0];
    if (!b) throw bad('no_bet', 'Ты не в лифте');
    const r = (await c.query<RoundRow>('SELECT * FROM lift_rounds WHERE id = $1', [b.round_id])).rows[0]!;
    const now = Date.now();
    const startsAt = ms(r.starts_at)!;
    if (now < startsAt) throw bad('not_started', 'Лифт ещё не поехал');
    // An auto exit below the current floor already happened there.
    const floor = Math.min(liftFloorAt(startsAt, now), r.fail_floor, b.max_floor, b.auto_floor ?? LIFT_FLOORS);
    if (now >= ms(r.break_at)! && r.fail_floor < LIFT_FLOORS) throw bad('broke', 'Не успел — лифт сорвался');
    if (floor < 1) throw bad('too_early', 'Выйти можно с 1-го этажа');
    const paid = await payBet(c, b, floor);
    const user = (await c.query<{ first_name: string; last_name: string | null; hide_stats: boolean }>('SELECT first_name, last_name, hide_stats FROM users WHERE id = $1', [v.id])).rows[0]!;
    pushAll({ type: 'lift_out', roundId: num(r.id), name: publicName(user), floor, multiplier: liftMultiplier(floor) } satisfies LiftPush);
    return { floor, multiplier: liftMultiplier(floor), payout: paid.payout };
  });
}
