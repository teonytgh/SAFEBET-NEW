import { describe, expect, it } from 'vitest';
import { SEED_BRAINROTS as BRAINROTS, seedBrainrot as getBrainrot } from './seed';
import { CASE_RTP, FREE_CASE_EV, PROFIT_SHARE, autoChances } from './cases';
import { round2 } from './money';
import { payoutFor } from './payout';
import { pointerAngle, rollUpgrade, targetForChance, targetForMultiplier, upgradeChance, upgradeTargets } from './upgrader';
import { countMatches, diceMultiplier, rollDice } from './dice';
import { generateCrashPoint, msToReach, multiplierAt, parseAutoCashout } from './crash';
import { PROMO_MAX_PERCENT, PROMO_MIN_PERCENT, PROMO_WINDOW_MS, currentPromo, promoForWindow } from './promo';
import { seededRandom } from './random';

const garama = getBrainrot('garama-and-madundung');
const moby = getBrainrot('capitano-moby');
const burguro = getBrainrot('burguro-and-fryuro');

describe('payout', () => {
  it('pays Burguro and Fryuro (90) for Garama (45) x2', () => {
    expect(payoutFor(garama.price * 2, BRAINROTS)).toEqual({ brainrot: burguro, coins: 0, value: 90 });
  });

  it('pays the closest cheaper brainrot plus coin change', () => {
    const p = payoutFor(110, BRAINROTS);
    expect(p.brainrot).toEqual(moby);
    expect(p.coins).toBe(5);
  });

  it('keeps kopecks: 188.17 pays Guest 666 (188.10) plus 0.07', () => {
    const p = payoutFor(188.179, BRAINROTS);
    expect(p).toMatchObject({ brainrot: { id: 'guest-666' }, coins: 0.07, value: 188.17 });
  });

  it('pays only coins below the cheapest brainrot', () => {
    expect(payoutFor(5, BRAINROTS)).toEqual({ brainrot: null, coins: 5, value: 5 });
  });

  it('never pays more than the value', () => {
    for (let v = 0; v < 60000; v += 137) {
      const p = payoutFor(v, BRAINROTS);
      expect(round2((p.brainrot?.price ?? 0) + p.coins)).toBe(v);
    }
  });
});

describe('upgrader', () => {
  it('chance is the price ratio', () => {
    expect(upgradeChance(50, 100)).toBe(0.5);
  });

  it('targets are strictly more expensive', () => {
    expect(upgradeTargets(100, BRAINROTS).every((b) => b.price > 100)).toBe(true);
  });

  it('x2 from Garama finds Capitano Moby', () => {
    expect(targetForMultiplier(50, 2, BRAINROTS)?.id).toBe('capitano-moby');
  });

  it('50% from Garama finds Capitano Moby', () => {
    expect(targetForChance(50, 0.5, BRAINROTS)?.id).toBe('capitano-moby');
  });

  it('no target above the most expensive brainrot', () => {
    expect(targetForMultiplier(BRAINROTS.at(-1)!.price, 2, BRAINROTS)).toBeNull();
  });

  it('roll wins below the chance', () => {
    expect(rollUpgrade(0.5, () => 0.49).win).toBe(true);
    expect(rollUpgrade(0.5, () => 0.5).win).toBe(false);
  });

  it('pointer lands inside the correct zone', () => {
    const rng = seededRandom(7);
    for (let i = 0; i < 2000; i++) {
      const chance = 0.02 + rng() * 0.95;
      const roll = rng();
      const angle = pointerAngle(roll, chance);
      if (roll < chance) expect(angle).toBeLessThan(chance * 360);
      else expect(angle).toBeGreaterThan(chance * 360);
      expect(angle).toBeGreaterThanOrEqual(0);
      expect(angle).toBeLessThanOrEqual(360);
    }
  });
});

describe('dice', () => {
  it('pays x2 for one match, x3 for four, nothing otherwise', () => {
    expect([0, 1, 2, 3, 4].map(diceMultiplier)).toEqual([0, 2, 0, 0, 3]);
  });

  it('counts matches', () => {
    expect(countMatches(['red', 'blue', 'red', 'green'], 'red')).toBe(2);
  });

  it('rolls four valid colors', () => {
    const roll = rollDice(seededRandom(1));
    expect(roll).toHaveLength(4);
  });
});

describe('crash', () => {
  it('reaches x2 in 5.5 seconds and x3 faster than another 5.5', () => {
    expect(msToReach(2)).toBeCloseTo(5500, 0);
    expect(msToReach(3) - msToReach(2)).toBeLessThan(5500);
    expect(multiplierAt(0)).toBe(1);
  });

  it('about half of rockets reach x2', () => {
    const rng = seededRandom(42);
    const n = 200000;
    let reached = 0;
    for (let i = 0; i < n; i++) if (generateCrashPoint(rng) >= 2) reached++;
    expect(reached / n).toBeGreaterThan(0.46);
    expect(reached / n).toBeLessThan(0.5);
  });

  it('crash point is at least 1', () => {
    expect(generateCrashPoint(() => 0)).toBe(1);
  });

  it('parses auto cashout', () => {
    expect(parseAutoCashout('2')).toBe(2);
    expect(parseAutoCashout('1,5')).toBe(1.5);
    expect(parseAutoCashout('1')).toBeNull();
    expect(parseAutoCashout('abc')).toBeNull();
    expect(parseAutoCashout('101')).toBeNull();
  });
});

describe('promo', () => {
  it('keeps the bonus between 5 and 15 percent', () => {
    for (let i = 0; i < 5000; i++) {
      const { percent } = promoForWindow(i);
      expect(percent).toBeGreaterThanOrEqual(PROMO_MIN_PERCENT);
      expect(percent).toBeLessThanOrEqual(PROMO_MAX_PERCENT);
    }
  });

  it('uses every percent value', () => {
    const seen = new Set(Array.from({ length: 5000 }, (_, i) => promoForWindow(i).percent));
    expect(seen.size).toBe(PROMO_MAX_PERCENT - PROMO_MIN_PERCENT + 1);
  });

  it('is stable within a window and changes after 2 hours', () => {
    const start = 1000 * PROMO_WINDOW_MS;
    expect(currentPromo(start)).toEqual(currentPromo(start + PROMO_WINDOW_MS - 1));
    expect(currentPromo(start + PROMO_WINDOW_MS).windowIndex).toBe(1001);
    expect(currentPromo(start).endsAt).toBe(start + PROMO_WINDOW_MS);
  });
});

describe('auto case chances', () => {
  const prices = [26, 38, 45, 71, 90, 105, 151, 233.7, 500, 961.4, 6720];
  const casePrice = 99;
  const ev = (probs: number[]) => prices.reduce((s, p, i) => s + p * probs[i]!, 0);
  const profit = (probs: number[]) => probs.reduce((s, p, i) => s + (prices[i]! > casePrice ? p : 0), 0);

  it('averages 88% of the price with ~5% chance to profit', () => {
    const probs = autoChances(prices, casePrice);
    expect(probs.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    expect(ev(probs)).toBeCloseTo(casePrice * CASE_RTP, 2);
    expect(profit(probs)).toBeCloseTo(PROFIT_SHARE, 3);
  });

  it('the pricier the profit, the rarer', () => {
    const probs = autoChances(prices, casePrice);
    const p = probs.slice(prices.findIndex((x) => x > casePrice));
    expect(p.every((x, i) => i === 0 || x <= p[i - 1]!)).toBe(true);
  });

  it('x2 luck doubles the profit share', () => {
    const base = profit(autoChances(prices, casePrice));
    const lucky = profit(autoChances(prices, casePrice, 2));
    expect(lucky / (1 - lucky) / (base / (1 - base))).toBeCloseTo(2, 6);
  });

  it('free case pays a fixed average', () => {
    expect(ev(autoChances(prices, 0))).toBeCloseTo(FREE_CASE_EV, 2);
  });
});
