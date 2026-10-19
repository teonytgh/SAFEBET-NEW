import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { RACE_ROSTER, RACE_RTP, RACE_SIZE, betWins, finishOrder, halloweenActive, lineupFromDigest, top3Chances, winChances } from './halloween';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');

describe('Ночной забег', () => {
  it('draws six different runners from the roster with sane form and odds', () => {
    for (let n = 0; n < 200; n++) {
      const l = lineupFromDigest(sha(`lineup ${n}`));
      expect(l.runners).toHaveLength(RACE_SIZE);
      expect(new Set(l.runners.map((r) => r.id)).size).toBe(RACE_SIZE);
      for (const r of l.runners) {
        expect(RACE_ROSTER.some((x) => x.id === r.id)).toBe(true);
        expect(r.win).not.toBeNull();
        expect(r.win!).toBeGreaterThan(1.05);
        expect(r.form).toBeGreaterThan(0);
        expect(r.form).toBeLessThanOrEqual(1);
      }
    }
  });

  it('every bet pays at most 95 % of its fair price', () => {
    for (let n = 0; n < 200; n++) {
      const l = lineupFromDigest(sha(`odds ${n}`));
      const win = winChances(l.strength);
      const top3 = top3Chances(l.strength);
      expect(win.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
      expect(top3.reduce((a, b) => a + b, 0)).toBeCloseTo(3, 10);
      l.runners.forEach((r, k) => {
        expect(win[k]! * r.win!).toBeLessThanOrEqual(RACE_RTP + 1e-9);
        expect(win[k]! * r.win!).toBeGreaterThan(RACE_RTP - 0.02);
        if (r.top3 !== null) expect(top3[k]! * r.top3).toBeLessThanOrEqual(RACE_RTP + 1e-9);
      });
    }
  });

  it('the finish order is a permutation and follows the strengths', () => {
    const strength = [3, 1, 1, 1, 1, 1];
    let favourite = 0;
    const runs = 4000;
    for (let n = 0; n < runs; n++) {
      const order = finishOrder(strength, sha(`race ${n}`));
      expect([...order].sort()).toEqual([0, 1, 2, 3, 4, 5]);
      if (order[0] === 0) favourite++;
    }
    // 3 / 8 = 37.5 %
    expect(favourite / runs).toBeGreaterThan(0.34);
    expect(favourite / runs).toBeLessThan(0.41);
  });

  it('settles bets by place', () => {
    expect(betWins('win', 0)).toBe(true);
    expect(betWins('win', 1)).toBe(false);
    expect(betWins('top3', 2)).toBe(true);
    expect(betWins('top3', 3)).toBe(false);
  });

  it('runs only while enabled and before the end', () => {
    expect(halloweenActive({ enabled: true, endsAt: 2000 }, 1000)).toBe(true);
    expect(halloweenActive({ enabled: true, endsAt: 1000 }, 1000)).toBe(false);
    expect(halloweenActive({ enabled: false, endsAt: 2000 }, 1000)).toBe(false);
  });
});
