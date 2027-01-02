import brainflipRefund from '../netlify/database/migrations/20261107100000_brainflip_refund.sql';
import growth from '../netlify/database/migrations/20261107100001_growth.sql';
import tickets from '../netlify/database/migrations/20261108100000_tickets.sql';
import caseConfigs from '../netlify/database/migrations/20261109100000_case_configs.sql';
import iteration35 from '../netlify/database/migrations/20261110100000_iteration35.sql';
import demo from '../netlify/database/migrations/20261111100000_demo.sql';
import sky from '../netlify/database/migrations/20261112100000_sky.sql';
import squid from '../netlify/database/migrations/20261113100000_squid.sql';
import wager from '../netlify/database/migrations/20261114100000_wager.sql';
import skyPool from '../netlify/database/migrations/20261115100000_sky_pool.sql';
import pass from '../netlify/database/migrations/20261116100000_pass.sql';
import refOnce from '../netlify/database/migrations/20261117100000_ref_once.sql';
import wagerX2 from '../netlify/database/migrations/20261118100000_wager_x2.sql';
import cryptoPay from '../netlify/database/migrations/20261119100000_crypto.sql';
import randomRefCodes from '../netlify/database/migrations/20261120100000_random_ref_codes.sql';
import firstDepositMedia from '../netlify/database/migrations/20261121100000_first_deposit_media.sql';
import mediaLevels from '../netlify/database/migrations/20261122100000_media_levels.sql';
import mediaChannels from '../netlify/database/migrations/20261123100000_media_channels.sql';
import mediaCoins from '../netlify/database/migrations/20261124100000_media_coins.sql';
import mediaBatch from '../netlify/database/migrations/20261125100000_media_batch.sql';
import crashShared from '../netlify/database/migrations/20261126100000_crash_shared.sql';
import mutations from '../netlify/database/migrations/20261127100000_mutations.sql';
import mutationArt from '../netlify/database/migrations/20261128100000_mutation_art.sql';
import mutationPrices from '../netlify/database/migrations/20261129100000_mutation_prices.sql';
import caseMutants from '../netlify/database/migrations/20261130100000_case_mutants.sql';
import gearsChances from '../netlify/database/migrations/20261201100000_gears_chances.sql';
import mutationArt2 from '../netlify/database/migrations/20261202100000_mutation_art2.sql';
import mediaLoss from '../netlify/database/migrations/20261203100000_media_loss.sql';
import revshare from '../netlify/database/migrations/20261204100000_revshare.sql';
import achievements from '../netlify/database/migrations/20261206100000_achievements.sql';
import fairPrivacy from '../netlify/database/migrations/20261208100000_fair_privacy.sql';
import cheapSection from '../netlify/database/migrations/20261209100000_cheap_section.sql';
import cheapTop from '../netlify/database/migrations/20261209200000_cheap_top.sql';
import flight from '../netlify/database/migrations/20261210100000_flight.sql';
import promoRollback from '../netlify/database/migrations/20261210300000_promo_rollback.sql';
import ritualTrials from '../netlify/database/migrations/20261210400000_ritual_trials.sql';
import troll from '../netlify/database/migrations/20261212100000_troll.sql';
import friendWin from '../netlify/database/migrations/20261212200000_friend_win.sql';
import buttonBottle from '../netlify/database/migrations/20261212300000_button_bottle.sql';
import depositPromoCodes from '../netlify/database/migrations/20261212400000_deposit_promo_codes.sql';
import mail from '../netlify/database/migrations/20261212500000_mail.sql';
import liftChests from '../netlify/database/migrations/20261215100000_lift_chests.sql';
import memeCases from '../netlify/database/migrations/20261214100000_meme_cases_admin_snapshot.sql';
import twinksMig from '../netlify/database/migrations/20261227100000_twinks.sql';
import upgradeCommission from '../netlify/database/migrations/20261226100000_upgrade_commission.sql';
import upgradeFair2 from '../netlify/database/migrations/20261228100000_upgrade_fair2.sql';
import winterMig from '../netlify/database/migrations/20261229100000_winter.sql';
import pinExtra from '../netlify/database/migrations/20261225100000_pin_extra.sql';
import pinMig from '../netlify/database/migrations/20261224100000_pin.sql';
import caseRebalance2 from '../netlify/database/migrations/20261223100000_case_rebalance2.sql';
import caseRebalance from '../netlify/database/migrations/20261222100000_case_rebalance.sql';
import chestsOff from '../netlify/database/migrations/20261221100000_chests_off.sql';
import gamesLive from '../netlify/database/migrations/20261216100000_games_live.sql';
import upgradeFair from '../netlify/database/migrations/20261217100000_upgrade_fair.sql';
import goBrainrots from '../netlify/database/migrations/20261218100000_go_brainrots.sql';
import mutationFlat from '../netlify/database/migrations/20261220100000_mutation_flat.sql';
import battleBot from '../netlify/database/migrations/20261219100000_battle_bot.sql';
import limitsStreak from '../netlify/database/migrations/20270101200000_limits_streak.sql';
import arenaMig from '../netlify/database/migrations/20270102100000_arena.sql';
import machinesMig from '../netlify/database/migrations/20270101100000_machines.sql';
import { q, tx } from './db';

/**
 * Migrations the Worker applies to production by itself. Deploys come from Cloudflare Workers Builds on every push,
 * and production's other migrations need `node scripts/migrate-supabase.mjs` with a Supabase token — so from
 * iteration 30 on, new ones are listed here (their SQL is bundled as text) and recorded in the same `_migrations`
 * table that script uses, so it skips them later. Each must be safe to run twice (local dev and the tests have
 * already applied the file). Called by the tick and by the routes that need the new tables.
 */
const MIGRATIONS: { name: string; sql: string }[] = [
  // BrainFlip's own table (20261106100000_brainflip.sql) went out with the game; this closes what was left open.
  { name: '20261107100000_brainflip_refund.sql', sql: brainflipRefund },
  { name: '20261107100001_growth.sql', sql: growth },
  { name: '20261108100000_tickets.sql', sql: tickets },
  { name: '20261109100000_case_configs.sql', sql: caseConfigs },
  { name: '20261110100000_iteration35.sql', sql: iteration35 },
  { name: '20261111100000_demo.sql', sql: demo },
  { name: '20261112100000_sky.sql', sql: sky },
  { name: '20261113100000_squid.sql', sql: squid },
  { name: '20261114100000_wager.sql', sql: wager },
  { name: '20261115100000_sky_pool.sql', sql: skyPool },
  { name: '20261116100000_pass.sql', sql: pass },
  { name: '20261117100000_ref_once.sql', sql: refOnce },
  { name: '20261118100000_wager_x2.sql', sql: wagerX2 },
  { name: '20261119100000_crypto.sql', sql: cryptoPay },
  { name: '20261120100000_random_ref_codes.sql', sql: randomRefCodes },
  { name: '20261121100000_first_deposit_media.sql', sql: firstDepositMedia },
  { name: '20261122100000_media_levels.sql', sql: mediaLevels },
  { name: '20261123100000_media_channels.sql', sql: mediaChannels },
  { name: '20261124100000_media_coins.sql', sql: mediaCoins },
  { name: '20261125100000_media_batch.sql', sql: mediaBatch },
  { name: '20261126100000_crash_shared.sql', sql: crashShared },
  { name: '20261127100000_mutations.sql', sql: mutations },
  { name: '20261128100000_mutation_art.sql', sql: mutationArt },
  { name: '20261129100000_mutation_prices.sql', sql: mutationPrices },
  { name: '20261130100000_case_mutants.sql', sql: caseMutants },
  { name: '20261201100000_gears_chances.sql', sql: gearsChances },
  { name: '20261202100000_mutation_art2.sql', sql: mutationArt2 },
  { name: '20261203100000_media_loss.sql', sql: mediaLoss },
  { name: '20261204100000_revshare.sql', sql: revshare },
  { name: '20261206100000_achievements.sql', sql: achievements },
  { name: '20261208100000_fair_privacy.sql', sql: fairPrivacy },
  { name: '20261209100000_cheap_section.sql', sql: cheapSection },
  { name: '20261209200000_cheap_top.sql', sql: cheapTop },
  { name: '20261210100000_flight.sql', sql: flight },
  { name: '20261210300000_promo_rollback.sql', sql: promoRollback },
  { name: '20261210400000_ritual_trials.sql', sql: ritualTrials },
  { name: '20261212100000_troll.sql', sql: troll },
  { name: '20261212200000_friend_win.sql', sql: friendWin },
  { name: '20261212300000_button_bottle.sql', sql: buttonBottle },
  { name: '20261212400000_deposit_promo_codes.sql', sql: depositPromoCodes },
  { name: '20261212500000_mail.sql', sql: mail },
  { name: '20261215100000_lift_chests.sql', sql: liftChests },
  { name: '20261214100000_meme_cases_admin_snapshot.sql', sql: memeCases },
  { name: '20261216100000_games_live.sql', sql: gamesLive },
  { name: '20261221100000_chests_off.sql', sql: chestsOff },
  { name: '20261222100000_case_rebalance.sql', sql: caseRebalance },
  { name: '20261223100000_case_rebalance2.sql', sql: caseRebalance2 },
  { name: '20261224100000_pin.sql', sql: pinMig },
  { name: '20261225100000_pin_extra.sql', sql: pinExtra },
  { name: '20261226100000_upgrade_commission.sql', sql: upgradeCommission },
  { name: '20261227100000_twinks.sql', sql: twinksMig },
  { name: '20261228100000_upgrade_fair2.sql', sql: upgradeFair2 },
  { name: '20261229100000_winter.sql', sql: winterMig },
  { name: '20261217100000_upgrade_fair.sql', sql: upgradeFair },
  { name: '20261218100000_go_brainrots.sql', sql: goBrainrots },
  { name: '20261220100000_mutation_flat.sql', sql: mutationFlat },
  { name: '20261219100000_battle_bot.sql', sql: battleBot },
  { name: '20270101200000_limits_streak.sql', sql: limitsStreak },
  { name: '20270101100000_machines.sql', sql: machinesMig },
  { name: '20270102100000_arena.sql', sql: arenaMig },
];

/** Once per isolate (a flag, not a shared promise: a Worker can't await another request's I/O). */
let applied = false;

/**
 * The test Worker (worker/test.ts) builds its own fresh database: it hands in EVERY migration file in name order
 * (server/testMigrations.gen.ts), applied here like the Worker's own ones and recorded in the same `_migrations`.
 */
let bootstrap: { name: string; sql: string }[] | null = null;
export function useBootstrapMigrations(list: { name: string; sql: string }[]) {
  bootstrap = list;
  applied = false;
}

export async function ensureSchema(): Promise<void> {
  if (applied) return;
  const list = bootstrap ?? MIGRATIONS;
  let done = new Set<string>();
  try {
    const rows = await q<{ name: string }>('SELECT name FROM _migrations WHERE name = ANY($1)', [list.map((m) => m.name)]);
    done = new Set(rows.map((r) => r.name));
  } catch (e) {
    // No _migrations table yet (a fresh local database): everything below is idempotent.
    if ((e as { code?: string }).code !== '42P01') throw e;
  }
  for (const m of list) {
    if (done.has(m.name)) continue;
    await tx(async (c) => {
      // Two isolates starting at once: one applies, the other finds it done.
      await c.query(`SELECT pg_advisory_xact_lock(hashtext('auto-migrate'))`);
      await c.query('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ DEFAULT now())');
      if ((await c.query('SELECT 1 FROM _migrations WHERE name = $1', [m.name])).rows.length) return;
      await c.query(m.sql);
      await c.query('INSERT INTO _migrations (name) VALUES ($1)', [m.name]);
      console.log('auto-migrate: applied', m.name);
    });
  }
  applied = true;
}
