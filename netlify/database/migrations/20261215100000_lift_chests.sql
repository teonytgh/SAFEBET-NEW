-- «Лифт» (shared rounds, cash out on a floor) and «Сундуки Сэмми» (6 chests, 2 traps) — 2026-11-14.
CREATE TABLE IF NOT EXISTS lift_rounds (
  id BIGSERIAL PRIMARY KEY,
  seed TEXT NOT NULL,
  hash TEXT NOT NULL,
  -- Floors the lift passes safely (the secret until it breaks); = LIFT_FLOORS when it reaches the roof.
  fail_floor INT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  break_at TIMESTAMPTZ NOT NULL,
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lift_rounds_open ON lift_rounds (id) WHERE settled_at IS NULL;

CREATE TABLE IF NOT EXISTS lift_bets (
  id BIGSERIAL PRIMARY KEY,
  round_id BIGINT NOT NULL REFERENCES lift_rounds (id),
  user_id BIGINT NOT NULL REFERENCES users (id),
  stake JSONB NOT NULL,
  stake_value NUMERIC(16, 2) NOT NULL,
  auto_floor INT,
  max_floor INT NOT NULL,
  cashed_floor INT,
  payout JSONB,
  lost BOOLEAN NOT NULL DEFAULT false,
  demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (round_id, user_id)
);
CREATE INDEX IF NOT EXISTS lift_bets_user ON lift_bets (user_id, id DESC);

CREATE TABLE IF NOT EXISTS chests_seeds (
  user_id BIGINT PRIMARY KEY REFERENCES users (id),
  seed TEXT NOT NULL,
  hash TEXT NOT NULL,
  nonce INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS chests_runs (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users (id),
  stake_value NUMERIC(16, 2) NOT NULL,
  stake JSONB NOT NULL,
  seed TEXT NOT NULL,
  hash TEXT NOT NULL,
  traps INT[] NOT NULL,
  picks INT[] NOT NULL DEFAULT '{}',
  bust INT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cashed', 'busted', 'refunded')),
  payout JSONB,
  demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS chests_runs_one_active ON chests_runs (user_id) WHERE status = 'active';
