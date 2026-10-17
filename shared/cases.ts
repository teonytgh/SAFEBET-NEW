import type { CaseItem } from './types';
import { secureRandom, type Rng } from './random';

export function totalWeight(items: readonly CaseItem[]): number {
  return items.reduce((s, i) => s + i.weight, 0);
}

export function pickWeighted<T extends { weight: number }>(items: readonly T[], rng: Rng = secureRandom): T {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = rng() * total;
  for (const item of items) {
    r -= item.weight;
    if (r < 0) return item;
  }
  return items[items.length - 1]!;
}

export function expectedValue(items: readonly CaseItem[], priceOf: (id: string) => number): number {
  const total = totalWeight(items);
  return total ? items.reduce((s, i) => s + priceOf(i.brainrotId) * i.weight, 0) / total : 0;
}

/** Average drop as a share of the case price. */
export const CASE_RTP = 0.88;
/** Total chance of a drop worth more than the case («окуп»). */
export const PROFIT_SHARE = 0.05;
/** The free case has no price; its average drop is fixed instead. */
export const FREE_CASE_EV = 34;

const A_MIN = -12;
const A_MAX = 12;

function powerLaw(prices: readonly number[], a: number): number[] {
  const w = prices.map((p) => p ** -a);
  const s = w.reduce((x, y) => x + y, 0);
  return w.map((x) => x / s);
}

const mean = (prices: readonly number[], probs: readonly number[]) => prices.reduce((s, p, i) => s + p * probs[i]!, 0);

/** Bisection for a decreasing function f on [lo, hi]: f(x) ≈ target. */
function solveDecreasing(f: (x: number) => number, target: number, lo: number, hi: number): number {
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Drop chances from current prices, so catalog price edits re-balance every case at once.
 * Cheaper items dominate (weights ∝ price^-a); items worth more than the case share PROFIT_SHARE in total
 * and the average drop is CASE_RTP of the price. `luck` multiplies the chance of those profitable items
 * (the x2 luck event). Returns probabilities in item order.
 */
export function autoChances(prices: readonly number[], casePrice: number, luck = 1): number[] {
  if (prices.length === 0) return [];
  if (prices.length === 1) return [1];
  const ps = prices.map((p) => Math.max(p, 0.01));
  const free = casePrice <= 0;
  const target = free ? Math.max(FREE_CASE_EV, Math.min(...ps) * 1.25) : casePrice * CASE_RTP;
  const profit = ps.map((p) => !free && p > casePrice);
  const L = ps.filter((_, i) => !profit[i]);
  const P = ps.filter((_, i) => profit[i]);

  let probs: number[];
  if (!L.length || !P.length) {
    probs = powerLaw(ps, solveDecreasing((a) => mean(ps, powerLaw(ps, a)), target, A_MIN, A_MAX));
  } else {
    const evAt = (a: number, q: number) => (1 - q) * mean(L, powerLaw(L, a)) + q * mean(P, powerLaw(P, a));
    let q = PROFIT_SHARE;
    let a: number;
    if (evAt(A_MAX, q) > target) {
      // Even the cheapest-heavy spread pays too much: make profits rarer.
      a = A_MAX;
      q = -solveDecreasing((x) => evAt(a, -x), target, -PROFIT_SHARE, 0);
    } else if (evAt(A_MIN, q) < target) {
      // Cheap items alone can't reach the target: profits become more common.
      a = A_MIN;
      q = -solveDecreasing((x) => evAt(a, -x), target, -0.95, -PROFIT_SHARE);
    } else {
      a = solveDecreasing((x) => evAt(x, q), target, A_MIN, A_MAX);
    }
    const pl = powerLaw(L, a);
    const pp = powerLaw(P, a);
    let li = 0;
    let pi = 0;
    probs = profit.map((isP) => (isP ? q * pp[pi++]! : (1 - q) * pl[li++]!));
  }

  if (luck > 1 && profit.some(Boolean)) {
    probs = probs.map((p, i) => (profit[i] ? p * luck : p));
    const s = probs.reduce((x, y) => x + y, 0);
    probs = probs.map((p) => p / s);
  }
  return probs;
}
