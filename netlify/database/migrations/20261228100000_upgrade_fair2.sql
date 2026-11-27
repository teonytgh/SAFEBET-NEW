-- 2026-11-27, the owner: «x2 был 50% честна» — no commission again (UPGRADE_RTP = 1); upgrade stakes stop playing the
-- wagering requirement down once more (undoes 20261226100000_upgrade_commission.sql, same body as upgrade_fair).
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
