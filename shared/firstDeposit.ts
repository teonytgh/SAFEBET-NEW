/**
 * First-deposit bonus: +20 % of an account's first deposit (Stars, crypto or brainrots), at most 300 B, once per
 * account. The bonus is wagered like every free credit (× wagerBonus), on top of the deposit's own wagering, so a
 * player has to play about 2.4 × the deposit before a withdrawal — the house edge on that play (≈ 12–20 %) is larger
 * than the bonus, and the bonus never leaves as cash on its own.
 */
export const FIRST_DEPOSIT_PERCENT = 20;
export const FIRST_DEPOSIT_MIN = 30;
export const FIRST_DEPOSIT_MAX = 300;

export function firstDepositBonus(paid: number): number {
  if (!(paid >= FIRST_DEPOSIT_MIN)) return 0;
  return Math.min(FIRST_DEPOSIT_MAX, Math.floor(paid * FIRST_DEPOSIT_PERCENT) / 100);
}
