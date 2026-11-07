-- 2026-11-07 (the owner): achievements → titles (shared/achievements.ts) and the media league's cooling reminders.
-- Applied by the Worker — safe to run twice.
CREATE TABLE IF NOT EXISTS user_achievements (
  user_id BIGINT NOT NULL REFERENCES users (id),
  ach TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- The bot told the player (NULL = not yet; the tick sends them in batches).
  notified_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, ach)
);
CREATE INDEX IF NOT EXISTS user_achievements_ach ON user_achievements (ach);
CREATE INDEX IF NOT EXISTS user_achievements_unsent ON user_achievements (created_at) WHERE notified_at IS NULL;

-- The achievement title a player wears next to the name (NULL = none).
ALTER TABLE users ADD COLUMN IF NOT EXISTS ach_title TEXT;

-- Media league: the last cooling stage the bot told a partner about (0 = none; 3 / 7 / 14 days without content).
ALTER TABLE users ADD COLUMN IF NOT EXISTS media_cool_stage INT NOT NULL DEFAULT 0;

-- Where the tick's achievement pass stopped (drops.id); counting starts with players active from now on, and with
-- anyone who opens the page.
INSERT INTO settings (key, value) VALUES ('ach_cursor', to_jsonb((SELECT coalesce(max(id), 0) FROM drops)))
ON CONFLICT (key) DO NOTHING;
