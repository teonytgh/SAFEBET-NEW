-- 2026-11-08 (the owner's reference «Настройки»): «Скрыть свою статистику» and «Честная игра» (provably fair seed pairs).
-- Applied by the Worker — safe to run twice.

-- Hidden players show as «И**н» in LIVE, the top drop, giveaways and game tops; their public profile can't be opened.
ALTER TABLE users ADD COLUMN IF NOT EXISTS hide_stats BOOLEAN NOT NULL DEFAULT false;

-- One active pair per player: our server seed (only its SHA-256 is shown until the pair is changed), the player's client
-- seed and the number of games played on it. Every case drop and upgrade roll = HMAC-SHA256(server seed, client seed:nonce).
CREATE TABLE IF NOT EXISTS fair_seeds (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users (id),
  server_seed TEXT NOT NULL,
  server_hash TEXT NOT NULL,
  client_seed TEXT NOT NULL,
  nonce INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Set when the pair is changed (by the player, after 20 games, or a new client seed): the seed is shown from then on.
  revealed_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS fair_seeds_active ON fair_seeds (user_id) WHERE revealed_at IS NULL;
CREATE INDEX IF NOT EXISTS fair_seeds_user ON fair_seeds (user_id, id DESC);
