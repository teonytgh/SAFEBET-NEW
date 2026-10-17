import { resolveStaleBattles } from './battles';
import { healCases } from './caseHealth';
import { expireOverdue } from './itemDeposits';
import { runNotifications } from './notifications';

/**
 * Work that must happen even when nobody has the app open: cases re-balanced after price edits (first, so
 * battles below roll healthy tables), overdue trades, abandoned battles and bot notifications.
 */
export async function runTick() {
  const healed = (await healCases()).map((h) => `${h.id} ${h.before}%→${h.after}%`);
  const [expiredTrades, soloBattles] = [await expireOverdue(), await resolveStaleBattles()];
  const notified = await runNotifications();
  return { healed, expiredTrades, soloBattles, notified };
}
