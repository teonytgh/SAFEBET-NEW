-- «Новогодний сезон» (2026-11-28): ❄ снежинки, 7-day streak, advent/countdown calendar, «Зимняя лавка», the 31 December
-- raffle and Black Friday every Friday (shared/winter.ts, server/winter.ts). Idempotent: the Worker applies it itself.

ALTER TABLE users ADD COLUMN IF NOT EXISTS snow NUMERIC(12, 2) NOT NULL DEFAULT 0;
DO $$ BEGIN
  ALTER TABLE users ADD CONSTRAINT users_snow_nonneg CHECK (snow >= 0);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Every credit or spend that must happen once: (player, kind, ref) is the key.
-- kinds: day (streak claim, ref = MSK day), freeze, cell (calendar day), deposit (ref = payment), withdraw,
-- friend (ref = friend id), shop (ref = request id), raffle (ref = ticket no), bf_dep (ref = window start).
CREATE TABLE IF NOT EXISTS winter_log (
  user_id BIGINT NOT NULL REFERENCES users (id),
  kind TEXT NOT NULL,
  ref TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  meta JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, kind, ref)
);
CREATE INDEX IF NOT EXISTS winter_log_kind ON winter_log (kind, created_at);

CREATE TABLE IF NOT EXISTS winter_winners (
  draw TEXT NOT NULL,
  place INT NOT NULL,
  user_id BIGINT NOT NULL REFERENCES users (id),
  brainrot_id TEXT NOT NULL,
  item_id BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (draw, place)
);

-- Default season (production: 1 December → 1 January MSK). The test server moves its start in server/winter.ts.
INSERT INTO settings (key, value) VALUES ('winter', jsonb_build_object(
  'start', 1796072400000, 'end', 1798750800000,
  'bf', jsonb_build_object('enabled', true, 'depositPercent', 25, 'depositCap', 250, 'snowMult', 3,
    'skip', '[]'::jsonb, 'moves', '{}'::jsonb, 'extra', '[]'::jsonb, 'racePrizes', '[]'::jsonb),
  'bfw', '[]'::jsonb, 'rafflePrizes', '[]'::jsonb, 'adventPrize', NULL))
ON CONFLICT (key) DO NOTHING;

-- ❄ from real stakes: 1 per 10 B in the games keeping 12 %+, 1 per 20 B in the others, × snowMult on a Black Friday.
CREATE OR REPLACE FUNCTION drops_snow() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  cfg JSONB;
  t BIGINT;
  mult NUMERIC := 1;
  per NUMERIC;
BEGIN
  IF NEW.demo OR coalesce(NEW.stake_value, 0) <= 0 THEN
    RETURN NULL;
  END IF;
  SELECT value INTO cfg FROM settings WHERE key = 'winter';
  IF cfg IS NULL THEN
    RETURN NULL;
  END IF;
  t := floor(extract(epoch FROM NEW.created_at) * 1000);
  IF t < (cfg->>'start')::BIGINT OR t >= (cfg->>'end')::BIGINT THEN
    RETURN NULL;
  END IF;
  per := CASE WHEN NEW.game IN ('case', 'battle', 'upgrade', 'fuse', 'dice') THEN 10 ELSE 20 END;
  IF coalesce((cfg->'bf'->>'enabled')::BOOLEAN, true) AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(coalesce(cfg->'bfw', '[]'::jsonb)) w
    WHERE t >= (w->>0)::BIGINT AND t < (w->>1)::BIGINT
  ) THEN
    mult := coalesce((cfg->'bf'->>'snowMult')::NUMERIC, 3);
  END IF;
  UPDATE users SET snow = snow + round(NEW.stake_value::NUMERIC / per * mult, 2) WHERE id = NEW.user_id;
  RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS drops_snow ON drops;
CREATE TRIGGER drops_snow AFTER INSERT ON drops FOR EACH ROW EXECUTE FUNCTION drops_snow();

-- Winter cases (opened with keys from the shop / calendar / streak) and the Black Friday case (paid, Fridays only).
ALTER TABLE cases DROP CONSTRAINT IF EXISTS cases_bonus_check;
ALTER TABLE cases ADD CONSTRAINT cases_bonus_check CHECK (bonus IN ('referral', 'nick', 'winter', 'black'));

INSERT INTO cases (id, name, price, image, kind, status, sort, bonus) VALUES
  ('winter-snow', 'Снежок', 0, '/winter/case-snow.webp', 'bonus', 'active', 950, 'winter'),
  ('winter-tree', 'Ёлка', 0, '/winter/case-tree.webp', 'bonus', 'active', 951, 'winter'),
  ('winter-santa', 'Подарок Санты', 0, '/winter/case-santa.webp', 'bonus', 'active', 952, 'winter'),
  ('black-friday', 'Чёрный кейс', 199, '/winter/case-black.webp', 'paid', 'active', 960, 'black')
ON CONFLICT (id) DO NOTHING;
-- Its own theme on the home page (the app shows it only while a Black Friday runs).
INSERT INTO case_sections (title, sort) SELECT 'Чёрная пятница', 1000 WHERE NOT EXISTS (SELECT 1 FROM case_sections WHERE title = 'Чёрная пятница');
UPDATE cases SET section_id = (SELECT min(id) FROM case_sections WHERE title = 'Чёрная пятница') WHERE id = 'black-friday' AND section_id IS NULL;

-- Contents: regular active brainrots closest (in log-price) to target values, hand-set chances, once (only an empty case).
CREATE OR REPLACE FUNCTION winter_fill(case_id TEXT, targets NUMERIC[], chances NUMERIC[]) RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  i INT;
  pick TEXT;
  taken TEXT[] := '{}';
BEGIN
  IF EXISTS (SELECT 1 FROM case_items ci WHERE ci.case_id = winter_fill.case_id) THEN
    RETURN;
  END IF;
  FOR i IN 1 .. array_length(targets, 1) LOOP
    SELECT b.id INTO pick FROM brainrots b
    WHERE b.status = 'active' AND b.kind = 'brainrot' AND b.base_id IS NULL AND b.price > 0 AND NOT (b.id = ANY (taken))
    ORDER BY abs(ln(b.price / targets[i])) LIMIT 1;
    IF pick IS NOT NULL THEN
      taken := taken || pick;
      INSERT INTO case_items (case_id, brainrot_id, weight, fixed_chance) VALUES (winter_fill.case_id, pick, 1, chances[i]) ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;
END $$;

-- Average drop ≈ 18 / 48 / 120 B (0.12 B a flake); the black case ≈ 75 % of its 199 B.
SELECT winter_fill('winter-snow', ARRAY[6, 11, 18, 36, 90, 270]::NUMERIC[], ARRAY[0.40, 0.30, 0.17, 0.09, 0.035, 0.005]::NUMERIC[]);
SELECT winter_fill('winter-tree', ARRAY[17, 29, 48, 96, 240, 720]::NUMERIC[], ARRAY[0.40, 0.30, 0.17, 0.09, 0.035, 0.005]::NUMERIC[]);
SELECT winter_fill('winter-santa', ARRAY[42, 72, 120, 240, 600, 1800]::NUMERIC[], ARRAY[0.40, 0.30, 0.17, 0.09, 0.035, 0.005]::NUMERIC[]);
SELECT winter_fill('black-friday', ARRAY[60, 100, 150, 240, 500, 1600]::NUMERIC[], ARRAY[0.30, 0.30, 0.22, 0.12, 0.05, 0.01]::NUMERIC[]);

-- Titles: «Снеговик» (calendar day 25) and «Снежный король» (the shop).
INSERT INTO titles (name, description, icon, color, created_by)
SELECT 'Снеговик', 'Открыл новогодний адвент-календарь до 25 декабря', '/winter/title-snowman.webp', '#8fd3ff', 0
WHERE NOT EXISTS (SELECT 1 FROM titles WHERE name = 'Снеговик');
INSERT INTO titles (name, description, icon, color, created_by)
SELECT 'Снежный король', 'Купил в Зимней лавке за снежинки', '/winter/title-king.webp', '#cfe9ff', 0
WHERE NOT EXISTS (SELECT 1 FROM titles WHERE name = 'Снежный король');
