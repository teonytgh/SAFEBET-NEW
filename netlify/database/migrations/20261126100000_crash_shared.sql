-- 2026-11-05: Crash is one shared round for everybody (a 10-second countdown, then the flight). Applied by the Worker
-- (server/autoMigrate.ts) — safe to run twice.
ALTER TABLE crash_rounds ADD COLUMN IF NOT EXISTS round_no BIGINT;
CREATE INDEX IF NOT EXISTS crash_rounds_round ON crash_rounds (round_no) WHERE round_no IS NOT NULL;
