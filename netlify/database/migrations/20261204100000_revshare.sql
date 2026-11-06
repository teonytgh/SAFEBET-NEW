-- 2026-11-06 (the owner: «сделай такой реферал такими правилами»): weekly RevShare instead of the instant share of every
-- friend deposit. Each Friday at 17:00 MSK a referrer gets 15 % of each friend's net loss of the week in cases, battles
-- and upgrades, counted at most ± what that friend deposited that week (server/referrals.ts#settleRevShare).
-- Applied by the Worker — safe to run twice.

-- One row per friend and week: the week's deposits, the friend's net result (positive = the friend lost), what counted
-- after the cap and the referrer's share of it (negative when the friend won). The key makes a second payment impossible.
CREATE TABLE IF NOT EXISTS ref_revshare (
  referral_id BIGINT NOT NULL REFERENCES users (id),
  week_end TIMESTAMPTZ NOT NULL,
  referrer_id BIGINT NOT NULL REFERENCES users (id),
  deposits NUMERIC(16, 2) NOT NULL,
  result NUMERIC(16, 2) NOT NULL,
  counted NUMERIC(16, 2) NOT NULL,
  amount NUMERIC(16, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (referral_id, week_end)
);
CREATE INDEX IF NOT EXISTS ref_revshare_referrer ON ref_revshare (referrer_id, week_end DESC);

-- One row per referrer and week: the total, how many friends counted, the referral balance after (below zero = carried)
-- and when the bot told them (NULL = not yet; weeks that brought nothing are marked at once).
CREATE TABLE IF NOT EXISTS ref_revshare_weeks (
  referrer_id BIGINT NOT NULL REFERENCES users (id),
  week_end TIMESTAMPTZ NOT NULL,
  amount NUMERIC(16, 2) NOT NULL,
  friends INT NOT NULL DEFAULT 0,
  balance NUMERIC(16, 2) NOT NULL DEFAULT 0,
  notified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (referrer_id, week_end)
);
CREATE INDEX IF NOT EXISTS ref_revshare_weeks_unsent ON ref_revshare_weeks (week_end) WHERE notified_at IS NULL;

-- Counting starts now: deposits before this moment already paid the old instant share, nothing is paid twice.
INSERT INTO settings (key, value)
VALUES ('ref_revshare', jsonb_build_object('since', floor(extract(epoch FROM now()) * 1000), 'until', floor(extract(epoch FROM now()) * 1000)))
ON CONFLICT (key) DO NOTHING;

-- The first RevShare (iterations 20–22) left carried losses behind; the new one starts clean (only before its first week).
UPDATE users SET ref_carry = 0 WHERE ref_carry <> 0 AND NOT EXISTS (SELECT 1 FROM ref_revshare_weeks);
