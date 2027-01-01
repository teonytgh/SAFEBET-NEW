-- «Goo Park» (2027-01). Limited cases: limit_left of limit_total openings remain for everybody (both NULL = no limit);
-- limit_told / limit_told_at = the last number the open apps were told (server/limits.ts throttles the live pushes).
ALTER TABLE cases ADD COLUMN IF NOT EXISTS limit_total INT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS limit_left INT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS limit_told INT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS limit_told_at TIMESTAMPTZ;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'cases_limit_ck') THEN
    ALTER TABLE cases ADD CONSTRAINT cases_limit_ck CHECK (
      (limit_total IS NULL AND limit_left IS NULL)
      OR (limit_total IS NOT NULL AND limit_left IS NOT NULL AND limit_total > 0 AND limit_left BETWEEN 0 AND limit_total)
    );
  END IF;
END $$;

-- The day streak (MSK dates) and the avatar frame it opens (shared/frames.ts): cosmetic only.
ALTER TABLE users ADD COLUMN IF NOT EXISTS streak_days INT NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS streak_best INT NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS streak_last DATE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS frame TEXT;
