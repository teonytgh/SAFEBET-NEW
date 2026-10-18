import { describe, expect, it } from 'vitest';
import { PUMPKIN_CELLS, pumpkinCommit, pumpkinMultiplier, pumpkinSafeChance } from './pumpkins';

describe('pumpkins', () => {
  it('pays 96 % of the fair odds, never below x1, capped at x1000', () => {
    expect(pumpkinMultiplier(3, 0)).toBe(1);
    expect(pumpkinMultiplier(1, 1)).toBe(1);
    expect(pumpkinMultiplier(3, 1)).toBe(1.09);
    expect(pumpkinMultiplier(24, 1)).toBe(24);
    expect(pumpkinMultiplier(10, 15)).toBe(1000);
    for (let g = 1; g < PUMPKIN_CELLS; g++) {
      for (let k = 1; k <= PUMPKIN_CELLS - g; k++) expect(pumpkinMultiplier(g, k)).toBeGreaterThanOrEqual(pumpkinMultiplier(g, k - 1));
    }
  });

  it('keeps the house edge: P(k safe) × multiplier ≤ 0.96', () => {
    for (let g = 1; g < PUMPKIN_CELLS; g++) {
      let p = 1;
      for (let k = 1; k <= PUMPKIN_CELLS - g; k++) {
        p *= pumpkinSafeChance(g, k - 1);
        expect(p * pumpkinMultiplier(g, k)).toBeLessThanOrEqual(0.9600001);
      }
    }
  });

  it('commits to the sorted cells and the seed', () => {
    expect(pumpkinCommit([7, 2, 19], 'ab')).toBe('2,7,19:ab');
  });
});
