-- Twinks (2026-11-22, the owner: «выследи всех игроков, найди твинков… ограничения на создание промокодов, только
-- твинкам, автоматически»). user_ips: a keyed hash of the address an account opened the app from (never the address).
-- users.twink_of: the main account this one is linked to (set by the tick's detectTwinks), twink_reasons: why;
-- twink_cleared: an owner said «не твинк» — the detector leaves the account alone for good.
CREATE TABLE IF NOT EXISTS user_ips (
  user_id BIGINT NOT NULL,
  ip_hash TEXT NOT NULL,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, ip_hash)
);
CREATE INDEX IF NOT EXISTS user_ips_hash ON user_ips (ip_hash);
ALTER TABLE users ADD COLUMN IF NOT EXISTS twink_of BIGINT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS twink_reasons TEXT[];
ALTER TABLE users ADD COLUMN IF NOT EXISTS twink_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS twink_cleared BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS users_twink_of ON users (twink_of) WHERE twink_of IS NOT NULL;
