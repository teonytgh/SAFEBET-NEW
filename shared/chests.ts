import { floor2 } from './money';

/**
 * «Сундуки Сэмми» (2026-11-14, the owner: «шанс норм, чтоб не выигрывали всегда… и для них норм»): Sammyni Fatini
 * lays out 6 chests, 2 of them hide a trap. The player stakes brainrots (1–5) and opens chests one by one: every
 * safe chest raises the prize, a trap burns the stake, «Забрать» is there after the first safe chest; after the 4th
 * safe chest nothing is left to open and the prize is taken by itself.
 *
 * After k safe chests the chance of getting that far is C(4, k) / C(6, k); the multiplier is floor2(CHESTS_RTP / it),
 * so wherever the player stops the house keeps 12 % (like the cases): ×1.32, ×2.2, ×4.4, ×13.2.
 *
 * The traps come from the round's key, committed before the stake (its sha256 is shown first): the six chests are
 * ordered by sha256("chests:" + key + ":" + i) and the first two are traps. The key is shown when the round ends.
 */
export const CHESTS = 6;
export const CHEST_TRAPS = 2;
export const CHEST_SAFE = CHESTS - CHEST_TRAPS;
export const CHESTS_RTP = 0.88;
export const MAX_CHEST_ITEMS = 5;
export const MAX_CHEST_PAYOUT = 25_000;
export const MIN_CHEST_STAKE = 0.01;

/** Chance that the first k opened chests are all safe. */
export function chestSurvive(k: number): number {
  let p = 1;
  for (let i = 0; i < k; i++) p *= (CHEST_SAFE - i) / (CHESTS - i);
  return p;
}

/** What leaving after k safe chests pays (0 before the first). */
export function chestMultiplier(k: number): number {
  if (k <= 0 || k > CHEST_SAFE) return 0;
  return floor2(CHESTS_RTP / chestSurvive(k));
}

/** The chance that the NEXT chest is safe after k safe ones (shown under the ladder). */
export const nextSafeChance = (k: number) => (k >= CHEST_SAFE ? 0 : (CHEST_SAFE - k) / (CHESTS - k));

export const chestMessage = (seed: string, i: number) => `chests:${seed}:${i}`;

/** The traps from the six digests: the chests ordered by their digest, the first two. */
export function trapsFromDigests(digests: string[]): number[] {
  return digests
    .map((d, i) => ({ d, i }))
    .sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.i - b.i))
    .slice(0, CHEST_TRAPS)
    .map((x) => x.i)
    .sort((a, b) => a - b);
}

/** Why the next chest can't be opened (null = it can). */
export function nextOpenProblem(opened: number, stakeValue: number): string | null {
  if (opened >= CHEST_SAFE) return 'all';
  if (stakeValue * chestMultiplier(opened + 1) > MAX_CHEST_PAYOUT) return 'limit';
  return null;
}

export interface ChestRun {
  id: number;
  picks: number[];
  status: 'active' | 'cashed' | 'busted' | 'refunded';
  bust: number | null;
  stakeValue: number;
  stake: string[];
  multiplier: number;
  hash: string;
  seed: string | null;
  traps: number[] | null;
  payout: { brainrotId: string | null; coins: number; itemId: number | null; value: number } | null;
}

export interface ChestState {
  nextHash: string;
  run: ChestRun | null;
  mine: { picks: number; won: boolean; multiplier: number; value: number; stakeValue: number; at: number }[];
  top: { name: string; multiplier: number; value: number; brainrotId: string | null; at: number }[];
}
