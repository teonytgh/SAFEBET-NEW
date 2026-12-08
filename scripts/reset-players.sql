-- Manual player reset (replaces the admin «Опасная зона», 2026-12-08). Run through the Supabase Management API with the
-- ids in the first line. Same as the old «Обнулить игрока»: coins, brainrots, tickets, keys, history, open withdrawals,
-- game state, own promo codes, referral balances, ❄; deposits, Stars, titles, done withdrawals, rank gifts stay.
DO $$
DECLARE ids bigint[] := ARRAY[__IDS__]::bigint[]; t text;
BEGIN
  UPDATE withdrawals SET status = 'cancelled', note = 'Обнулено администрацией', updated_at = now()
   WHERE status NOT IN ('done', 'rejected', 'cancelled') AND user_id = ANY(ids);
  UPDATE inventory SET withdrawal_id = NULL WHERE withdrawal_id IS NOT NULL AND user_id = ANY(ids);
  DELETE FROM inventory WHERE user_id = ANY(ids);
  DELETE FROM withdrawals WHERE status <> 'done' AND user_id = ANY(ids);
  DELETE FROM drops WHERE user_id = ANY(ids);
  FOREACH t IN ARRAY ARRAY['crash_rounds','case_keys','cashback_claims','consolations','item_exchanges','free_shares',
    'auto_promo_uses','halloween_seeds','trick_seeds','fuse_seeds','road_seeds','road_runs','mines_seeds','mines_runs',
    'lift_bets','chests_seeds','chests_runs','button_seeds','button_runs','bottle_boards','giveaway_entries','quest_claims',
    'win_shares','sky_picks','sky_players','pass_claims','squid_players','user_achievements','flight_rounds','ritual_trials','mail']
  LOOP
    IF to_regclass(t) IS NOT NULL THEN EXECUTE format('DELETE FROM %I WHERE user_id = ANY($1)', t) USING ids; END IF;
  END LOOP;
  DELETE FROM ref_payouts WHERE referrer_id = ANY(ids);
  DELETE FROM ref_revshare WHERE referrer_id = ANY(ids);
  DELETE FROM ref_revshare_weeks WHERE referrer_id = ANY(ids);
  DELETE FROM battles WHERE status = 'waiting' AND creator_id = ANY(ids);
  DELETE FROM promo_codes WHERE owner_id IS NOT NULL AND owner_id = ANY(ids);
  UPDATE users SET balance = 0, ref_balance = 0, ref_carry = 0, tickets = 0, cases_opened = 0, upgrades = 0, dice_rolls = 0,
    crash_rounds = 0, withdrawn_value = 0, wager_left = 0, wager_total = 0, snow = 0, free_case_at = NULL, free_share_at = NULL,
    nick_case_at = NULL, free_notified_at = NULL, ach_title = NULL WHERE id = ANY(ids);
  INSERT INTO admin_log (admin_id, action, target_user, details)
    SELECT 7263901569, 'manual_reset', u, jsonb_build_object('reason', 'case farm 2026-12 (Пиратский/Гирсы/Админ Абьюз)') FROM unnest(ids) u;
END $$;
