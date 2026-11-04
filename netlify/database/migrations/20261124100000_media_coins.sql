-- 2026-11-04: media coins, the Media Merchant, reviewed video/stream submissions. Applied by the Worker
-- (server/autoMigrate.ts) — safe to run twice.
ALTER TABLE users ADD COLUMN IF NOT EXISTS media_coins NUMERIC(16, 2) NOT NULL DEFAULT 0 CHECK (media_coins >= 0);

-- Every change of a media's MC (reason: video, stream, level, friend, buy, cashout, admin_give, admin_reset).
CREATE TABLE IF NOT EXISTS media_coin_log (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users (id),
  amount NUMERIC(16, 2) NOT NULL,
  reason TEXT NOT NULL,
  ref TEXT,
  admin_id BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS media_coin_log_user ON media_coin_log (user_id, created_at);
-- +5 MC once per friend (the piggy bank).
CREATE UNIQUE INDEX IF NOT EXISTS media_coin_log_friend ON media_coin_log (user_id, ref) WHERE reason = 'friend';
-- One cash-out per Saturday.
CREATE UNIQUE INDEX IF NOT EXISTS media_coin_log_cashout ON media_coin_log (user_id, ref) WHERE reason = 'cashout';

CREATE TABLE IF NOT EXISTS media_merchant (
  id BIGSERIAL PRIMARY KEY,
  brainrot_id TEXT NOT NULL REFERENCES brainrots (id),
  price NUMERIC(16, 2) NOT NULL CHECK (price > 0),
  stock INT CHECK (stock IS NULL OR stock >= 0),
  sold INT NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  sort INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media_purchases (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users (id),
  item_id BIGINT NOT NULL REFERENCES media_merchant (id),
  brainrot_id TEXT NOT NULL,
  price NUMERIC(16, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Submissions are videos or streams; an approved one pays MC.
ALTER TABLE media_videos ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'video';
ALTER TABLE media_videos ADD COLUMN IF NOT EXISTS reward_mc NUMERIC(16, 2) NOT NULL DEFAULT 0;
ALTER TABLE media_videos ADD COLUMN IF NOT EXISTS live_peak INT;
ALTER TABLE media_videos ADD COLUMN IF NOT EXISTS checked_at TIMESTAMPTZ;
ALTER TABLE media_videos ADD COLUMN IF NOT EXISTS note TEXT;
-- Stream links point at a channel: the same channel can be handed in again for another stream.
DROP INDEX IF EXISTS media_videos_platform_video;
CREATE UNIQUE INDEX IF NOT EXISTS media_videos_platform_video_kind ON media_videos (platform, video_id) WHERE kind = 'video';

-- Telegram channel owners are a second kind of partner (referrals only).
INSERT INTO settings (key, value) VALUES ('media_chat', to_jsonb('https://t.me/+ZNzdlnjZEzw1YzVi'::text)) ON CONFLICT (key) DO NOTHING;
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_media_platform_check;
ALTER TABLE users ADD CONSTRAINT users_media_platform_check CHECK (media_platform IN ('tiktok', 'youtube', 'twitch', 'telegram'));
