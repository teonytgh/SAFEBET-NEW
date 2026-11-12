-- «Кнопка» and «Бутылочка» (2026-11-12, the owner's reference video). Idempotent: the Worker applies it.
CREATE TABLE IF NOT EXISTS button_seeds (
  user_id BIGINT PRIMARY KEY REFERENCES users (id),
  seed TEXT NOT NULL,
  hash TEXT NOT NULL,
  nonce INT NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS button_runs (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users (id),
  stake_value NUMERIC(16, 2) NOT NULL CHECK (stake_value > 0),
  stake JSONB NOT NULL,
  seed TEXT NOT NULL,
  hash TEXT NOT NULL,
  held INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cashed', 'busted', 'refunded')),
  payout JSONB,
  consolation NUMERIC(16, 2) NOT NULL DEFAULT 0,
  demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS button_runs_one_active ON button_runs (user_id) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS button_runs_stale ON button_runs (updated_at) WHERE status = 'active';
-- A «Бутылочка» board shown to the player: the spin plays exactly this board (or refuses if the stake changed).
CREATE TABLE IF NOT EXISTS bottle_boards (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users (id),
  item_ids BIGINT[] NOT NULL,
  stake_value NUMERIC(16, 2) NOT NULL,
  tiles JSONB NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bottle_boards_user ON bottle_boards (user_id, id DESC);
CREATE INDEX IF NOT EXISTS drops_button_top ON drops (payout_value DESC) WHERE game = 'button';
CREATE INDEX IF NOT EXISTS drops_bottle_top ON drops (payout_value DESC) WHERE game = 'bottle';
