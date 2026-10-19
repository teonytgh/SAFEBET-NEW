import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { HOUSES, HOUSE_IDS, MAX_TRICK_MULT, TRICK_RTP, houseMultiplier, knocksFromDigest, routeChance, routeMultiplier, routeProblem } from './trick';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');

describe('Сладость или гадость', () => {
  it('scarier houses pay more, and a full route pays 95 % of its fair price', () => {
    const singles = HOUSE_IDS.map(houseMultiplier);
    expect(singles).toEqual([...singles].sort((a, b) => a - b));
    expect(houseMultiplier('granny')).toBe(1.18);
    expect(houseMultiplier('castle')).toBe(11.87);
    expect(routeMultiplier(['granny', 'farm', 'haunted'])).toBe(4.94);
    for (const a of HOUSE_IDS) {
      for (const b of HOUSE_IDS) {
        const r = [a, b];
        expect(routeChance(r) * routeMultiplier(r)).toBeLessThanOrEqual(TRICK_RTP + 1e-9);
        expect(routeChance(r) * routeMultiplier(r)).toBeGreaterThan(TRICK_RTP - 0.01);
      }
    }
  });

  it('refuses empty, long, unknown and too scary routes', () => {
    expect(routeProblem([])).toBe('empty');
    expect(routeProblem(['granny', 'granny', 'granny', 'granny', 'granny', 'granny'])).toBe('too_long');
    expect(routeProblem(['granny', 'mall'])).toBe('unknown');
    expect(routeProblem(['castle', 'castle', 'castle'])).toBe('too_scary');
    expect(routeMultiplier(['castle', 'castle', 'castle'])).toBeGreaterThan(MAX_TRICK_MULT);
    expect(routeProblem(['castle', 'castle'])).toBeNull();
  });

  it('stops at the first trick and follows each house chance', () => {
    expect(knocksFromDigest(['granny', 'granny'], '00000000ffffffff')).toEqual([true, false]);
    expect(knocksFromDigest(['granny', 'granny'], 'ffffffff00000000')).toEqual([false]);
    for (const h of HOUSES) {
      let treats = 0;
      const runs = 4000;
      for (let n = 0; n < runs; n++) if (knocksFromDigest([h.id], sha(`${h.id} ${n}`))[0]) treats++;
      expect(Math.abs(treats / runs - h.chance)).toBeLessThan(0.03);
    }
  });
});
