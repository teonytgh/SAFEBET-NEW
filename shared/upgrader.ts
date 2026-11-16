import type { Brainrot } from './types';
import { secureRandom, type Rng } from './random';

/**
 * The smallest stake an upgrade takes, in B: any brainrot at all (2026-11-03, the owner: «хоть от 1 монетного брейнрота»;
 * it was 10 B since iteration 38).
 */
export const MIN_UPGRADE_STAKE = 0.01;

/**
 * The best chance an upgrade may have: the target costs at least stake × UPGRADE_RTP / 0.75 (the owner took it down to
 * 50 % in iteration 38 and back to 75 % the same day; the 20 % commission stayed).
 */
export const MAX_UPGRADE_CHANCE = 0.75;

/**
 * What an upgrade pays back on average: its chance is the stake/target price ratio times this. 1 since 2026-11-16 (the
 * owner: «честный по своим шансам — поставил на 50, сделал x2, получил 100»): no commission, 50 B → a 100 B target is
 * exactly 50 %. (Iteration 38 – 2026-11-16 it was 0.8, before that 0.88.) With no edge the upgrader pays nothing it
 * hasn't earned: it is out of RevShare, quests tickets, pass XP and wagering (see CLAUDE.md). The chance on the ring IS
 * the chance the server rolls.
 */
export const UPGRADE_RTP = 1;

/**
 * Small stakes can't aim at anything (2026-11-04, the owner: a 9 B glove at a 200 000 B brainrot still had a chance —
 * «абуз»). Below SMALL_STAKE B the target may cost at most stake × this multiplier, a tier per stake size; from
 * SMALL_STAKE B up there is no cap. The client hides targets past the cap; the server refuses them (`too_far`).
 */
export const SMALL_STAKE = 50;
export function maxUpgradeMultiplier(stakeValue: number): number | null {
  if (stakeValue >= SMALL_STAKE) return null;
  if (stakeValue < 5) return 15;
  if (stakeValue < 15) return 25;
  if (stakeValue < 30) return 40;
  return 60;
}
export const tooFar = (stakeValue: number, targetPrice: number) => {
  const cap = maxUpgradeMultiplier(stakeValue);
  return cap !== null && targetPrice > stakeValue * cap;
};

export function upgradeChance(inputPrice: number, targetPrice: number): number {
  if (targetPrice <= 0) return 0;
  return Math.min(1, (inputPrice / targetPrice) * UPGRADE_RTP);
}

/** Brainrots an upgrade of `inputPrice` may aim at: dear enough for a chance of at most MAX_UPGRADE_CHANCE. */
export function upgradeTargets(inputPrice: number, catalog: readonly Brainrot[]): Brainrot[] {
  return catalog
    .filter((b) => b.status === 'active' && b.price > inputPrice && upgradeChance(inputPrice, b.price) <= MAX_UPGRADE_CHANCE && !tooFar(inputPrice, b.price))
    .sort((a, b) => a.price - b.price);
}

/** Target whose price is closest (by ratio) to the desired price. */
export function closestTarget(inputPrice: number, desiredPrice: number, catalog: readonly Brainrot[]): Brainrot | null {
  let best: Brainrot | null = null;
  let bestDiff = Infinity;
  for (const b of upgradeTargets(inputPrice, catalog)) {
    const diff = Math.abs(Math.log(b.price / desiredPrice));
    if (diff < bestDiff) {
      best = b;
      bestDiff = diff;
    }
  }
  return best;
}

export function targetForMultiplier(inputPrice: number, multiplier: number, catalog: readonly Brainrot[]) {
  return closestTarget(inputPrice, inputPrice * multiplier, catalog);
}

export function targetForChance(inputPrice: number, chance: number, catalog: readonly Brainrot[]) {
  return closestTarget(inputPrice, (inputPrice * UPGRADE_RTP) / chance, catalog);
}

export function rollUpgrade(chance: number, rng: Rng = secureRandom): { roll: number; win: boolean } {
  const roll = rng();
  return { roll, win: roll < chance };
}

/** Pointer angle (0° = top, clockwise) for a roll, kept off the exact win/lose boundary so the result reads clearly. */
export function pointerAngle(roll: number, chance: number): number {
  const pad = 2;
  const edge = chance * 360;
  const angle = roll * 360;
  if (roll < chance) {
    return clamp(angle, Math.min(pad, edge / 2), Math.max(edge - pad, edge / 2));
  }
  return clamp(angle, Math.min(edge + pad, (edge + 360) / 2), Math.max(360 - pad, (edge + 360) / 2));
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}
