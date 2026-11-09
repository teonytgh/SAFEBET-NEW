-- «Ритуал» trials (2026-11-09): one row per participant of a completed ritual. The payout is credited when the row is
-- written; `chests` only reveal it in the trial world. Positions are the participant's last tap (shared with the others).
CREATE TABLE IF NOT EXISTS ritual_trials (
  id BIGSERIAL PRIMARY KEY,
  ritual_no INT NOT NULL,
  user_id BIGINT NOT NULL REFERENCES users (id),
  name TEXT NOT NULL,
  photo TEXT,
  stake_brainrot TEXT NOT NULL,
  stake_value NUMERIC(16,2) NOT NULL,
  mult NUMERIC(6,2) NOT NULL,
  payout_value NUMERIC(16,2) NOT NULL,
  chests JSONB NOT NULL,
  opened INT NOT NULL DEFAULT 0,
  pos_x INT NOT NULL DEFAULT 500,
  pos_y INT NOT NULL DEFAULT 500,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS ritual_trials_user ON ritual_trials (user_id, id DESC);
CREATE INDEX IF NOT EXISTS ritual_trials_no ON ritual_trials (ritual_no);
