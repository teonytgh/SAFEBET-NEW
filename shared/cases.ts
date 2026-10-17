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
