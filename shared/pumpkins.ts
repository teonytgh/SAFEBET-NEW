import { floor2 } from './money';

/**
 * «Тыквенная ночь»: a 5×5 patch of pumpkins with ghosts hidden in some of them. Every safe pumpkin raises the
 * multiplier; a ghost burns the stake. The player cashes out whenever they like and gets the dearest brainrot
 * that fits into stake × multiplier plus the change in coins (like crash and dice).
 */
export const PUMPKIN_CELLS = 25;
export const PUMPKIN_GHOST_CHOICES = [1, 3, 5, 10, 24] as const;
export const PUMPKIN_GHOSTS_MIN = 1;
export const PUMPKIN_GHOSTS_MAX = 24;
/** Same 4 % edge as crash. */
export const PUMPKIN_RTP = 0.96;
export const PUMPKIN_MAX_MULT = 1000;
export const MAX_PUMPKIN_ITEMS = 5;

export type PumpkinStatus = 'active' | 'lost' | 'cashed';

/** What the player sees of a round; the ghost cells and the seed only once it is over. */
export interface PumpkinRound {
  roundId: number;
  status: PumpkinStatus;
  ghosts: number;
  stake: string[];
  stakeValue: number;
  picks: number[];
  multiplier: number;
  /** The multiplier after one more safe pumpkin (null when none are left). */
  next: number | null;
  hash: string;
  cells?: number[];
  seed?: string;
  payout?: { brainrotId: string | null; coins: number; itemId: number | null } | null;
}

/** Fair odds of `picks` safe pumpkins in a row are C(25−g, k) / C(25, k); the multiplier pays 96 % of the inverse. */
export function pumpkinMultiplier(ghosts: number, picks: number): number {
  if (picks <= 0) return 1;
  let m = 1;
  for (let i = 0; i < picks; i++) m *= (PUMPKIN_CELLS - i) / (PUMPKIN_CELLS - ghosts - i);
  return Math.min(PUMPKIN_MAX_MULT, Math.max(1, floor2(m * PUMPKIN_RTP)));
}

/** Chance that the next pumpkin is safe after `picks` safe ones. */
export function pumpkinSafeChance(ghosts: number, picks: number): number {
  const left = PUMPKIN_CELLS - picks;
  return left <= 0 ? 0 : (left - ghosts) / left;
}

/** The string whose SHA-256 is shown before the round: the ghost cells and a random seed. */
export function pumpkinCommit(cells: readonly number[], seed: string): string {
  return `${[...cells].sort((a, b) => a - b).join(',')}:${seed}`;
}
