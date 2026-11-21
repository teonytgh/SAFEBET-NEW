-- 2026-11-21, the owner: «верни апгрейдер» — the upgrader keeps 20 % again (UPGRADE_RTP 0.8), so its stakes play the
-- wagering requirement down again, like every other game (undoes 20261217100000_upgrade_fair.sql).
CREATE OR REPLACE FUNCTION drops_wager() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.demo THEN
    RETURN NULL;
  END IF;
  IF NEW.stake_value > 0 THEN
    UPDATE users SET wager_left = greatest(wager_left - NEW.stake_value, 0) WHERE id = NEW.user_id AND wager_left > 0;
  ELSIF coalesce(NEW.payout_value, 0) > 0 THEN
    PERFORM wager_add(NEW.user_id, NEW.payout_value, 'bonus');
  END IF;
  RETURN NULL;
END $$;
