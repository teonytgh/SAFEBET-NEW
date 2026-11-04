-- 2026-11-04: media channels (YouTube / Twitch / TikTok) linked in the media panel, their stats, live status and the
-- videos that can earn a reward. Applied by the Worker (server/autoMigrate.ts) — safe to run twice.
CREATE TABLE IF NOT EXISTS media_channels (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users (id),
  platform TEXT NOT NULL CHECK (platform IN ('youtube', 'twitch', 'tiktok')),
  handle TEXT NOT NULL,
  url TEXT NOT NULL,
  external_id TEXT,
  code TEXT NOT NULL,
  -- pending: the code is not found yet; review: an admin decides (no API key, or TikTok); verified; rejected.
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'review', 'verified', 'rejected')),
  title TEXT,
  avatar TEXT,
  subscribers BIGINT,
  views BIGINT,
  videos INT,
  live BOOLEAN NOT NULL DEFAULT false,
  live_url TEXT,
  live_title TEXT,
  checked_at TIMESTAMPTZ,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS media_channels_platform_handle ON media_channels (platform, lower(handle)) WHERE status <> 'rejected';
CREATE INDEX IF NOT EXISTS media_channels_user ON media_channels (user_id);

CREATE TABLE IF NOT EXISTS media_videos (
  id BIGSERIAL PRIMARY KEY,
  channel_id BIGINT REFERENCES media_channels (id) ON DELETE SET NULL,
  user_id BIGINT NOT NULL REFERENCES users (id),
  platform TEXT NOT NULL,
  video_id TEXT NOT NULL,
  url TEXT NOT NULL,
  title TEXT,
  views BIGINT,
  published_at TIMESTAMPTZ,
  -- none: no link to us (stats only); pending: waits for an admin; approved / rejected.
  status TEXT NOT NULL DEFAULT 'none' CHECK (status IN ('none', 'pending', 'approved', 'rejected')),
  reward_tickets INT NOT NULL DEFAULT 0,
  reward_coins NUMERIC(16, 2) NOT NULL DEFAULT 0,
  decided_by BIGINT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS media_videos_platform_video ON media_videos (platform, video_id);
CREATE INDEX IF NOT EXISTS media_videos_user ON media_videos (user_id, created_at);
