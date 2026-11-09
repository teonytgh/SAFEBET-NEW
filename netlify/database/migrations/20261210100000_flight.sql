-- Brainrot Flight (2026-11-09): one row per flight. The whole round is decided and paid in one transaction before the
-- animation; (user_id, request_id) makes a repeated press return the same flight instead of a second one.
CREATE TABLE IF NOT EXISTS flight_rounds (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  bet NUMERIC(16,2) NOT NULL CHECK (bet > 0),
  speed TEXT NOT NULL,
  rtp NUMERIC(6,4) NOT NULL,
  script JSONB NOT NULL,
  payout NUMERIC(16,2) NOT NULL DEFAULT 0 CHECK (payout >= 0),
  demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS flight_rounds_request ON flight_rounds (user_id, request_id);
CREATE INDEX IF NOT EXISTS flight_rounds_user ON flight_rounds (user_id, id DESC);
CREATE INDEX IF NOT EXISTS flight_rounds_time ON flight_rounds (created_at);
INSERT INTO settings (key, value) VALUES ('flight', '{"enabled":true,"rtp":0.94,"minBet":15,"maxBet":5000,"maxWin":250000}')
ON CONFLICT (key) DO NOTHING;
