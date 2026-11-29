-- TEST SERVER ONLY (not in autoMigrate's MIGRATIONS, so production never runs it): the owner asked for
-- 1 000 000 ❄ on his account 7263901569 to try the winter shop (2026-11-29).
ALTER TABLE users ADD COLUMN IF NOT EXISTS snow NUMERIC(12, 2) NOT NULL DEFAULT 0;
UPDATE users SET snow = snow + 1000000 WHERE id = 7263901569;
