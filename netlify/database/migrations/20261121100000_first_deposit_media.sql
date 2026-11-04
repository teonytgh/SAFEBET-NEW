-- 2026-11-04: the first-deposit bonus and the media panel. Applied by the Worker (server/autoMigrate.ts) — safe to run twice.

-- When the account took its first-deposit bonus (+20 % of the first deposit, wagered). Players who had already
-- deposited before the bonus existed are marked as having had it: it is for a FIRST deposit only.
ALTER TABLE users ADD COLUMN IF NOT EXISTS first_bonus_at TIMESTAMPTZ;
UPDATE users u SET first_bonus_at = now()
WHERE u.first_bonus_at IS NULL
  AND (EXISTS (SELECT 1 FROM star_payments sp WHERE sp.user_id = u.id)
    OR EXISTS (SELECT 1 FROM item_deposits d WHERE d.user_id = u.id AND d.status = 'credited'));

-- Media (bloggers, streamers) an admin gave the media panel to.
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_media BOOLEAN NOT NULL DEFAULT false;
