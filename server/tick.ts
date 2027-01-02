import { detectTwinks } from './twinks';
import { winterTick } from './winter';
import { leagueCoolTick } from './mediaLeague';
import { resolveStaleBattles } from './battles';
import { healCases } from './caseHealth';
import { expireOverdue } from './itemDeposits';
import { advanceWithdrawals } from './withdrawals';
import { runNotifications } from './notifications';
import { sendMailNotices } from './mail';
import { copyProdOnce, isTestStage, mirrorCatalog } from './stage';
import { broadcast } from './live';
import { bumpCatalogVersion } from './catalog';
import { settleDueGiveaways } from './giveaways';
import { closeIdleRoads } from './road';
import { closeIdleMines } from './mines';
import { closeIdleChests } from './chests';
import { closeIdleButtons } from './button';
import { ensureSchema } from './autoMigrate';
import { payPlayedMilestones, settleRevShare } from './referrals';
import { q } from './db';
import { rotateFloatingPrices } from './floatingPrice';
import { tellLimits } from './limits';
import { skyTick } from './sky';
import { settleSquid } from './squid';
import { settleArena } from './arena';
import { checkCryptoOrders } from './crypto';
import { mediaChannelsTick } from './mediaChannels';
import { payMediaLossShare } from './mediaCoins';
import { swapGaramaForCash, unmutateCases } from './caseSwap';
import { machinesTick } from './machines';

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
 * battles below roll healthy tables), overdue trades, abandoned battles, road runs and mines rounds, giveaways whose time is up
 * «Крупные приглашения» reached by playing, and bot notifications. (Referrers' deposit share is paid on each friend's
 * deposit, at once — there is no weekly payout any more.)
 */
export async function runTick() {
  const started = Date.now();
  // Migrations the Worker applies itself (server/autoMigrate.ts) go first: the jobs below may need them.
  await job('schema', () => ensureSchema());
  // Floating prices move first, so the healer below sees the new ones.
  const floated = await job('float', async () => {
    const moved = await rotateFloatingPrices();
    if (moved.length) {
      await bumpCatalogVersion();
      broadcast('catalog');
    }
    return moved.map((m) => `${m.id} ${m.price}`);
  });
  const healed = await job('heal', async () => {
    const done = await healCases();
    if (done.length) {
      await bumpCatalogVersion();
      broadcast('catalog');
    }
    return done.map((h) => `${h.id} ${h.before}%→${h.after}%`);
  });
  // Limited cases: numbers the per-case throttle held back reach the open apps.
  await job('limits', () => tellLimits());
  const expiredTrades = await job('trades', () => expireOverdue());
  const withdrawals = await job('withdrawals', () => advanceWithdrawals());
  const soloBattles = await job('battles', () => resolveStaleBattles());
  const roads = await job('roads', () => closeIdleRoads());
  const mines = await job('mines', () => closeIdleMines());
  const chests = await job('chests', () => closeIdleChests());
  const buttons = await job('button', () => closeIdleButtons());
  // «Автоматы»: pools whose prices moved are closed, empty machines get new capsules.
  const machines = await job('machines', () => machinesTick());
  // «Новогодний сезон»: Black Friday windows, the Friday race, friends' flakes, the advent and raffle draws.
  const winter = await job('winter', () => winterTick());
  const giveaways = await job('giveaways', () => settleDueGiveaways());
  const milestones = await job('milestones', () => payPlayedMilestones());
  // RevShare: the week before a Friday 17:00 MSK onto the referral balances (once; the bot tells them in `notify`).
  const revshare = await job('revshare', () => settleRevShare());
  // Media league: cooling warnings (3 / 7 / 14 days without content), twice an hour.
  if (new Date().getUTCMinutes() % 30 === 7) await job('media_league', () => leagueCoolTick());
  if (new Date().getUTCMinutes() % 10 === 3) await job('twinks', () => detectTwinks());
  // «Небо Meowl» with auto-repeat: the next flight once its interval since the last start has passed.
  const sky = await job('sky', () => skyTick());
  // «Игра Кальмара»: the results once the room says it is over (players' apps usually get there first).
  const squid = await job('squid', () => settleSquid());
  // «Admin Abuse»: gifts, badges and bans from the island's room into the database.
  const arena = await job('arena', () => settleArena());
  // Crypto invoices whose webhook didn't come (or isn't set up): asked about in one call.
  const crypto = await job('crypto', () => checkCryptoOrders());
  const mediaChannels = await job('media_channels', () => mediaChannelsTick());
  await job('media_loss', () => payMediaLossShare());
  // One-off: Garama and Madundung → Cash or Card in every case, chances kept (server/caseSwap.ts).
  await job('case_swap', async () => {
    const n = await swapGaramaForCash();
    if (n) await bumpCatalogVersion();
    return n;
  });
  // Тест-сервер: production's catalog at every tick — every 5 minutes there (only when its version moved).
  // 2026-11-18: the automatic mirror wiped the owner's hours of case setup on the test server — off; the admin's
  // «Скопировать каталог с прода сейчас» button still copies on purpose.
  const mirror = false && isTestStage()
    ? await job('mirror', async () => {
        const v = await mirrorCatalog();
        // Production's copies still carry production's prices: re-price them by this build's multipliers.
        if (v && v !== 'same') {
          await q(`SELECT reprice_mutants()`).catch(() => null);
          await bumpCatalogVersion();
        }
        return v;
      })
    : null;
  const prodCopy = isTestStage() ? await job('prod_copy', () => copyProdOnce()) : null;
  // After the test mirror (it re-copies production's mutants): every mutated case item → the closest-priced regular brainrot, chances kept (server/caseSwap.ts).
  const unmutated = await job('case_unmutate', async () => {
    const n = await unmutateCases();
    if (n) await bumpCatalogVersion();
    return n;
  });
  // Kept for the app to look up an opening it didn't hear back about: a day is plenty.
  await job('open_results', () => q(`DELETE FROM case_open_results WHERE created_at < now() - interval '1 day'`));
  // «Почта»: gift notices of list letters the request itself didn't get to (sent in quiet hours too: the admin sent them).
  const mail = await job('mail', () => sendMailNotices(25, started + NOTIFY_UNTIL_MS));
  const notified = await job('notify', () => runNotifications(new Date(), started + NOTIFY_UNTIL_MS));
  return { winter, chests, mirror, prodCopy, unmutated, mail, floated, healed, expiredTrades, withdrawals, soloBattles, roads, mines, buttons, machines, giveaways, milestones, revshare, sky, squid, arena, crypto, mediaChannels, notified };
}
