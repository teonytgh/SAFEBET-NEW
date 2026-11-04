-- 2026-11-04: media levels. Applied by the Worker (server/autoMigrate.ts) — safe to run twice.
-- users.media_level: the level reached (raised by the audience when the panel is read, never lowered by it) or set by
-- an admin (who may lower it). NULL for players who are not media.
ALTER TABLE users ADD COLUMN IF NOT EXISTS media_level SMALLINT CHECK (media_level BETWEEN 1 AND 4);
UPDATE users SET media_level = 1 WHERE media_platform IS NOT NULL AND media_level IS NULL;

-- One reward per level, claimed once.
CREATE TABLE IF NOT EXISTS media_claims (
  user_id BIGINT NOT NULL REFERENCES users (id),
  level SMALLINT NOT NULL,
  coins NUMERIC(16, 2) NOT NULL DEFAULT 0,
  tickets INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, level)
);

-- What media gave themselves in demo (the daily cap counts these).
CREATE TABLE IF NOT EXISTS media_grants (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users (id),
  kind TEXT NOT NULL CHECK (kind IN ('coins', 'brainrot')),
  brainrot_id TEXT,
  amount NUMERIC(16, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS media_grants_user_time ON media_grants (user_id, created_at);
