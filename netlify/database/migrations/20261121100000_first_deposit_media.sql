-- 2026-11-04: the first-deposit bonus. Applied by the Worker (server/autoMigrate.ts) — safe to run twice.

-- When the account took its first-deposit bonus (+20 % of the first deposit, wagered). Players who had already
-- deposited before the bonus existed are marked as having had it: it is for a FIRST deposit only.
ALTER TABLE users ADD COLUMN IF NOT EXISTS first_bonus_at TIMESTAMPTZ;
-- What it paid (0 for players marked because they had deposited before): «Экономика» counts it as a bonus.
ALTER TABLE users ADD COLUMN IF NOT EXISTS first_bonus NUMERIC(16, 2) NOT NULL DEFAULT 0;
UPDATE users u SET first_bonus_at = now()
WHERE u.first_bonus_at IS NULL
  AND (EXISTS (SELECT 1 FROM star_payments sp WHERE sp.user_id = u.id)
    OR EXISTS (SELECT 1 FROM item_deposits d WHERE d.user_id = u.id AND d.status = 'credited'));

