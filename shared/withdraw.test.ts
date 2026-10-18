import { describe, expect, it } from 'vitest';
import { DEFAULT_WITHDRAW_RULES, parseMskDate, withdrawBlock, withdrawProblem } from './withdraw';

const G = { name: 'Garama and Madundung', price: 45, withdrawable: true };

describe('withdrawal rules', () => {
  it('100 B or 2 brainrots', () => {
    expect(withdrawProblem([G], DEFAULT_WITHDRAW_RULES)).toContain('2 × Garama and Madundung');
    expect(withdrawProblem([G, G], DEFAULT_WITHDRAW_RULES)).toBeNull();
    expect(withdrawProblem([{ name: 'Big', price: 100 }], DEFAULT_WITHDRAW_RULES)).toBeNull();
    expect(withdrawProblem([], DEFAULT_WITHDRAW_RULES)).not.toBeNull();
  });

  it('junk and closed brainrots are blocked', () => {
    expect(withdrawBlock(G, DEFAULT_WITHDRAW_RULES)).toBeNull();
    expect(withdrawBlock({ ...G, price: 44.99 }, DEFAULT_WITHDRAW_RULES)).toContain('Хлам');
    expect(withdrawBlock({ ...G, withdrawable: false }, DEFAULT_WITHDRAW_RULES)).not.toBeNull();
  });
});

describe('admin dates (Moscow time)', () => {
  // 18 Oct 2026, 12:00 MSK = 09:00 UTC.
  const now = Date.UTC(2026, 9, 18, 9, 0);
  it('reads «ДД.ММ ЧЧ:ММ», «ЧЧ:ММ» and full dates', () => {
    expect(parseMskDate('19.10 18:30', now)).toBe(Date.UTC(2026, 9, 19, 15, 30));
    expect(parseMskDate('18:30', now)).toBe(Date.UTC(2026, 9, 18, 15, 30));
    // Earlier today → tomorrow.
    expect(parseMskDate('09:15', now)).toBe(Date.UTC(2026, 9, 19, 6, 15));
    expect(parseMskDate('20.10.2026 00:05', now)).toBe(Date.UTC(2026, 9, 19, 21, 5));
  });
  it('refuses nonsense and far dates', () => {
    expect(parseMskDate('завтра', now)).toBeNull();
    expect(parseMskDate('31.02 10:00', now)).toBeNull();
    expect(parseMskDate('25:00', now)).toBeNull();
    expect(parseMskDate('18.12 10:00', now)).toBeNull();
  });
});
