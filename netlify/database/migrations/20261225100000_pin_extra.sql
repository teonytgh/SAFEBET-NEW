-- PIN extras (2026-11-20, the owner): trusted IPs that skip the PIN, a recovery keyword (hashed) with its own hint.
ALTER TABLE users ADD COLUMN IF NOT EXISTS pin_ips TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN IF NOT EXISTS pin_word_hash TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS pin_hint TEXT;
