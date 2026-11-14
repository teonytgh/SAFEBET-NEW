import { floor2 } from './money';

/**
 * «Лифт» (2026-11-14, the owner: «шанс норм, чтоб не выигрывали всегда… и для них норм»): one lift for everybody.
 * 10 s to stake brainrots (1–5, coins never), then it rides up — a floor every LIFT_FLOOR_MS — and every floor raises
 * the multiplier. «Выйти» takes the current floor's prize; somewhere above the lift breaks and everyone still inside
 * loses the stake. An optional auto exit takes the prize at a chosen floor. The roof (LIFT_FLOORS) pays everyone left.
 *
 * Each floor is passed with LIFT_STEP; the multiplier of floor f is floor2(LIFT_RTP / LIFT_STEP^f), so wherever a
 * player gets out the house keeps 10 %: ×1.04 on the 1st, ×1.91 on the 5th, ×4.08 on the 10th, ×18.4 on the 20th,
 * ×39 on the roof.
 *
 * The floor it breaks above is fixed when the round is made: u = (first 52 bits of sha256("lift:" + key) + 1) / 2^52,
 * floors passed = min(LIFT_FLOORS, ⌊ln u / ln LIFT_STEP⌋) — P(it passes f floors) = LIFT_STEP^f exactly. Only the
 * key's sha256 is shown until it breaks; then the key is shown and anyone can recompute it.
 */
export const LIFT_RTP = 0.9;
export const LIFT_STEP = 0.86;
export const LIFT_FLOORS = 25;
export const LIFT_FLOOR_MS = 1600;
export const LIFT_BET_MS = 10_000;
export const LIFT_PAUSE_MS = 4000;
export const MAX_LIFT_ITEMS = 5;
export const MAX_LIFT_PAYOUT = 25_000;
export const MIN_LIFT_STAKE = 0.01;

export function liftMultiplier(floor: number): number {
  if (floor <= 0) return 0;
  return floor2(LIFT_RTP / LIFT_STEP ** Math.min(floor, LIFT_FLOORS));
}

export const liftMessage = (seed: string) => `lift:${seed}`;

/** Floors passed before it breaks, from the hex sha256 of liftMessage(key). */
export function liftFailFloor(digestHex: string): number {
  const u = (parseInt(digestHex.slice(0, 13), 16) + 1) / 2 ** 52;
  return Math.min(LIFT_FLOORS, Math.floor(Math.log(u) / Math.log(LIFT_STEP)));
}

/** When it breaks (or reaches the roof), from its start and the floors it passes. */
export const liftBreakAt = (startsAt: number, failFloor: number) =>
  startsAt + (failFloor >= LIFT_FLOORS ? LIFT_FLOORS : failFloor + 1) * LIFT_FLOOR_MS;

/** The floor the lift stands at (0 = still at the ground floor). */
export const liftFloorAt = (startsAt: number, now: number) =>
  Math.max(0, Math.min(LIFT_FLOORS, Math.floor((now - startsAt) / LIFT_FLOOR_MS)));

/** The highest floor whose prize for this stake fits the payout cap (auto exit there at the latest). */
export function liftMaxFloor(stakeValue: number): number {
  let f = 0;
  while (f < LIFT_FLOORS && stakeValue * liftMultiplier(f + 1) <= MAX_LIFT_PAYOUT) f++;
  return f;
}

export interface LiftBetView {
  name: string;
  me: boolean;
  stakeValue: number;
  brainrotId: string | null;
  /** The floor they got out at (null = still inside / lost). */
  floor: number | null;
  lost: boolean;
  /** Only for the viewer's own bet. */
  auto: number | null;
  payoutValue: number | null;
}

export interface LiftRoundView {
  id: number;
  hash: string;
  startsAt: number;
  /** Known once it broke: the floors it passed, the moment and the key. */
  failFloor: number | null;
  breakAt: number | null;
  seed: string | null;
  bets: LiftBetView[];
}

export interface LiftState {
  serverNow: number;
  round: LiftRoundView;
  /** The last rounds' floors (newest first). */
  history: number[];
}

/** Socket messages (src/lib/live.ts → `brc:lift`). */
export type LiftPush =
  | { type: 'lift'; roundId: number; failFloor: number; breakAt: number; seed: string }
  | { type: 'lift_out'; roundId: number; name: string; floor: number; multiplier: number };
