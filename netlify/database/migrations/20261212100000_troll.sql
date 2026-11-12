-- «Троллинг» (2026-11-12, the owner): harmless on-screen pranks an admin sends to a player — only to a player who
-- switched «Разрешить троллинг» on in Настройки (users.troll_ok). Nothing here ever touches money or clicks for them.
ALTER TABLE users ADD COLUMN IF NOT EXISTS troll_ok BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS troll_events (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  admin_id BIGINT NOT NULL,
  kind TEXT NOT NULL,
  text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  seen_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS troll_events_user_idx ON troll_events (user_id, id) WHERE seen_at IS NULL;
