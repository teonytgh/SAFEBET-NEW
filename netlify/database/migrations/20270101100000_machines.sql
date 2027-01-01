-- «Автоматы» (2027-01 «Goo Park»): claw machines with a finite pool of capsules shared by everybody (shared/machines.ts,
-- server/machines.ts). Tables and the four starter machines only; the pools are filled by the code from the current catalog.
CREATE TABLE IF NOT EXISTS machines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tone TEXT NOT NULL,
  -- Which cabinet is drawn.
  art TEXT NOT NULL,
  -- For the next filling; a running pool keeps the price it was filled for.
  price NUMERIC(16, 2) NOT NULL CHECK (price > 0),
  capsules INT NOT NULL CHECK (capsules BETWEEN 20 AND 60),
  enabled BOOLEAN NOT NULL DEFAULT true,
  sort INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS machine_pools (
  id BIGSERIAL PRIMARY KEY,
  machine_id TEXT NOT NULL REFERENCES machines (id),
  no INT NOT NULL,
  price NUMERIC(16, 2) NOT NULL,
  total INT NOT NULL,
  -- [{brainrotId, coins, total, value}]: the public prize list, value = the catalog price at filling.
  prizes JSONB NOT NULL,
  -- Capsules left of each prize, in the list's order.
  lefts INT[] NOT NULL,
  taken INT NOT NULL DEFAULT 0 CHECK (taken BETWEEN 0 AND total),
  -- The key is secret (and never leaves the server) until the pool is over.
  seed TEXT NOT NULL,
  hash TEXT NOT NULL,
  value NUMERIC(16, 2) NOT NULL,
  taken_in NUMERIC(16, 2) NOT NULL DEFAULT 0,
  paid_out NUMERIC(16, 2) NOT NULL DEFAULT 0,
  -- open → empty (sold out) or closed (prices moved, an owner's refill).
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'empty', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  UNIQUE (machine_id, no)
);
CREATE UNIQUE INDEX IF NOT EXISTS machine_pools_one_open ON machine_pools (machine_id) WHERE status = 'open';

CREATE TABLE IF NOT EXISTS machine_pulls (
  pool_id BIGINT NOT NULL REFERENCES machine_pools (id),
  -- 1…total: a capsule can't be handed out twice.
  position INT NOT NULL,
  capsule INT NOT NULL,
  user_id BIGINT NOT NULL REFERENCES users (id),
  brainrot_id TEXT,
  coins NUMERIC(16, 2) NOT NULL DEFAULT 0,
  value NUMERIC(16, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (pool_id, position),
  UNIQUE (pool_id, capsule)
);

-- On Supabase the public schema is also served by its REST API: only our server talks to these tables.
ALTER TABLE machines ENABLE ROW LEVEL SECURITY;
ALTER TABLE machine_pools ENABLE ROW LEVEL SECURITY;
ALTER TABLE machine_pulls ENABLE ROW LEVEL SECURITY;

INSERT INTO machines (id, name, tone, art, price, capsules, sort) VALUES
  ('penny', 'Мелочёвка', 'sky', 'kiosk', 15, 60, 1),
  ('slime', 'Слаймохват', 'lime', 'goo', 50, 50, 2),
  ('jackpot', 'Большой куш', 'pink', 'tent', 150, 50, 3),
  ('gold', 'Золотая клешня', 'sun', 'crown', 500, 40, 4)
ON CONFLICT (id) DO NOTHING;
