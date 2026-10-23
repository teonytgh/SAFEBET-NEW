import { resolveStaleBattles } from './battles';
import { healCases } from './caseHealth';
import { expireOverdue } from './itemDeposits';
import { advanceWithdrawals } from './withdrawals';
import { runNotifications } from './notifications';
import { broadcast } from './live';
import { bumpCatalogVersion } from './catalog';
import { settleDueGiveaways } from './giveaways';
import { closeIdleRoads } from './road';
import { closeIdleMines } from './mines';
import { closeIdleFlips } from './flip';
import { ensureSchema } from './autoMigrate';
import { payPlayedMilestones } from './referrals';

/** Netlify stops a scheduled function after 30 s; bot messages get whatever time is left up to this. */
const NOTIFY_UNTIL_MS = 20_000;

/** One job failing must not cost the others their minute. */
async function job<T>(name: string, fn: () => Promise<T>): Promise<T | { error: string }> {
  try {
    return await fn();
  } catch (e) {
    console.error('tick job failed', name, e);
    return { error: String(e) };
  }
}

/**
 * Work that must happen even when nobody has the app open: cases re-balanced after price edits (first, so
 * battles below roll healthy tables), overdue trades, abandoned battles, road runs, mines rounds and BrainFlips, giveaways whose time is up
 * «Крупные приглашения» reached by playing, and bot notifications. (Referrers' deposit share is paid on each friend's
 * deposit, at once — there is no weekly payout any more.)
 */
export async function runTick() {
  const started = Date.now();
  // Migrations the Worker applies itself (server/autoMigrate.ts) go first: the jobs below may need them.
  await job('schema', () => ensureSchema());
  const healed = await job('heal', async () => {
    const done = await healCases();
    if (done.length) {
      await bumpCatalogVersion();
      broadcast('catalog');
    }
    return done.map((h) => `${h.id} ${h.before}%→${h.after}%`);
  });
  const expiredTrades = await job('trades', () => expireOverdue());
  const withdrawals = await job('withdrawals', () => advanceWithdrawals());
  const soloBattles = await job('battles', () => resolveStaleBattles());
  const roads = await job('roads', () => closeIdleRoads());
  const mines = await job('mines', () => closeIdleMines());
  const flips = await job('flips', () => closeIdleFlips());
  const giveaways = await job('giveaways', () => settleDueGiveaways());
  const milestones = await job('milestones', () => payPlayedMilestones());
  const notified = await job('notify', () => runNotifications(new Date(), started + NOTIFY_UNTIL_MS));
  return { healed, expiredTrades, withdrawals, soloBattles, roads, mines, flips, giveaways, milestones, notified };
}
