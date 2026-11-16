-- 2026-11-16: the upgrader has no commission (UPGRADE_RTP = 1), so playing it costs nothing on average. Its stakes no
-- longer play the wagering requirement down — else a deposit/free bonus could be «wagered» at no cost and withdrawn.
CREATE OR REPLACE FUNCTION drops_wager() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.demo THEN
    RETURN NULL;
  END IF;
  IF NEW.stake_value > 0 THEN
    IF NEW.game <> 'upgrade' THEN
      UPDATE users SET wager_left = greatest(wager_left - NEW.stake_value, 0) WHERE id = NEW.user_id AND wager_left > 0;
    END IF;
  ELSIF coalesce(NEW.payout_value, 0) > 0 THEN
    PERFORM wager_add(NEW.user_id, NEW.payout_value, 'bonus');
  END IF;
  RETURN NULL;
END $$;
