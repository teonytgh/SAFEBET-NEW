import { describe, expect, it } from 'vitest';
import { leagueOf, leagueRating } from './mediaLeague';

const DAY = 86_400_000;

describe('media league', () => {
  it('adds points, cools from day 4 (2%/day) and day 8 (5%/day), content stops the cooling', () => {
    const t0 = Date.UTC(2026, 10, 2);
    const ev = [{ at: t0, points: 100, content: true }];
    expect(leagueRating(ev, t0 + 3 * DAY).rp).toBe(100);
    expect(leagueRating(ev, t0 + 4 * DAY).rp).toBe(98);
    expect(leagueRating(ev, t0 + 7 * DAY).rp).toBeCloseTo(100 * 0.98 ** 4, 1);
    expect(leagueRating(ev, t0 + 8 * DAY).rp).toBeCloseTo(100 * 0.98 ** 4 * 0.95, 1);
    // New content on day 10: what was lost stays lost, the clock restarts.
    const more = [...ev, { at: t0 + 10 * DAY, points: 10, content: true }];
    const at10 = 100 * 0.98 ** 4 * 0.95 ** 3 + 10;
    expect(leagueRating(more, t0 + 13 * DAY).rp).toBeCloseTo(at10, 1);
    // A friend adds points but does not stop the cooling.
    const friend = [...ev, { at: t0 + 5 * DAY, points: 3, content: false }];
    expect(leagueRating(friend, t0 + 5 * DAY).idle).toBe(5);
  });

  it('a long break drops the league', () => {
    const t0 = Date.UTC(2026, 10, 2);
    const ev = [{ at: t0, points: 160, content: true }];
    expect(leagueOf(leagueRating(ev, t0).rp).id).toBe('gold');
    expect(leagueOf(leagueRating(ev, t0 + 14 * DAY).rp).id).toBe('silver');
    expect(leagueOf(leagueRating(ev, t0 + 30 * DAY).rp).id).toBe('bronze');
  });
});
