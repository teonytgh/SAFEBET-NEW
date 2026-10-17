import { resolveStaleBattles } from './battles';
import { expireOverdue } from './itemDeposits';

/** Timers that must fire even when nobody has the app open: overdue trades and abandoned battles. */
export async function runTick() {
  const [expiredTrades, soloBattles] = [await expireOverdue(), await resolveStaleBattles()];
  return { expiredTrades, soloBattles };
}
