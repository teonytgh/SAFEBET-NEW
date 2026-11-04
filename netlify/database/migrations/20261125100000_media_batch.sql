-- 2026-11-04 (evening): media promo bonus on brainrot deposits, the wallet mode, media promo-code requests, the
-- merchant's saved configs. Applied by the Worker (server/autoMigrate.ts) — safe to run twice.
ALTER TABLE item_deposits ADD COLUMN IF NOT EXISTS partner_id BIGINT;

-- Which balance pays: the player's own coins or the demo coins — chosen by the player and kept until changed.
ALTER TABLE users ADD COLUMN IF NOT EXISTS wallet_mode TEXT NOT NULL DEFAULT 'real';
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_wallet_mode_check;
ALTER TABLE users ADD CONSTRAINT users_wallet_mode_check CHECK (wallet_mode IN ('real', 'demo'));

CREATE TABLE IF NOT EXISTS media_promo_requests (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users (id),
  code TEXT NOT NULL,
  max_uses INT NOT NULL,
  reward_type TEXT NOT NULL CHECK (reward_type IN ('coins', 'brainrot')),
  reward_amount INT NOT NULL,
  brainrot_id TEXT,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  promo_id BIGINT,
  decided_by BIGINT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS media_promo_requests_user ON media_promo_requests (user_id, created_at);

CREATE TABLE IF NOT EXISTS media_merchant_configs (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  items JSONB NOT NULL,
  created_by BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO settings (key, value) VALUES ('merchant_hidden', 'false'::jsonb) ON CONFLICT (key) DO NOTHING;
