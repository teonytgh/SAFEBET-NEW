-- «Друг выиграл» (2026-11-12, the owner): the bot tells a referrer about a friend's big REAL win, at most once in
-- 6 hours per referrer. The cursor keeps one win from being told twice.
ALTER TABLE users ADD COLUMN IF NOT EXISTS friend_win_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS friend_win_drop BIGINT NOT NULL DEFAULT 0;
