-- «Ежедневный вход» (2026-11-14): the streak day last claimed and its MSK day index (shared/daily.ts).
ALTER TABLE users ADD COLUMN IF NOT EXISTS login_streak INT NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS login_day INT;
