-- 2026-11-05 (the owner): gears («Гирсы»: slaps, the hammer, wings, sleigh, wave rider, broom) are not brainrots — they
-- get no mutated copies; and «Невозможно» (a hand-set chance of exactly 0) becomes 0.00001, a chance players see.
-- Applied by the Worker — safe to run twice.
ALTER TABLE brainrots ADD COLUMN IF NOT EXISTS no_mutations BOOLEAN NOT NULL DEFAULT false;

UPDATE brainrots SET no_mutations = true
WHERE base_id IS NULL AND NOT no_mutations
  AND (id IN ('alien-slap', 'bloodmoon-slap', 'boldmoon-hammer', 'candy-slap', 'lava-slap', 'radioactive-slap', 'yin-yang-slap',
              'cupid-wings', 'santas-sleigh', 'wave-rider', 'witch-broom')
       OR name ILIKE '% slap' OR id IN (SELECT brainrot_id FROM deposit_items WHERE section = 'gears'));

-- A case item that is a gear's copy becomes the closest-priced mutated copy of a real brainrot (or, if none is
-- left, the closest regular one) not already in that case; its hand-set chance stays on the row.
WITH gear_items AS (
  SELECT ci.case_id, ci.brainrot_id AS old_id, g.price
  FROM case_items ci JOIN brainrots g ON g.id = ci.brainrot_id
  JOIN brainrots base ON base.id = g.base_id AND base.no_mutations
),
cand AS (
  SELECT gi.case_id, gi.old_id, r.id AS new_id,
         row_number() OVER (PARTITION BY gi.case_id, gi.old_id ORDER BY (r.base_id IS NULL), abs(ln(r.price / gi.price)), r.id) AS rk
  FROM gear_items gi
  JOIN brainrots r ON r.status = 'active' AND r.kind = 'brainrot'
   AND NOT EXISTS (SELECT 1 FROM brainrots rb WHERE rb.id = coalesce(r.base_id, r.id) AND rb.no_mutations)
   AND NOT EXISTS (SELECT 1 FROM case_items x WHERE x.case_id = gi.case_id AND x.brainrot_id = r.id)
   AND r.price BETWEEN gi.price * 0.9 AND gi.price * 1.1
),
pick AS (
  SELECT *, row_number() OVER (PARTITION BY case_id, new_id ORDER BY old_id) AS u FROM cand WHERE rk = 1
)
UPDATE case_items ci SET brainrot_id = p.new_id FROM pick p
WHERE p.u = 1 AND ci.case_id = p.case_id AND ci.brainrot_id = p.old_id;

-- The gears' copies go (players who own one keep it; whatever is still in a case leaves it).
DELETE FROM case_items WHERE brainrot_id IN (
  SELECT m.id FROM brainrots m JOIN brainrots b ON b.id = m.base_id WHERE b.no_mutations
);
UPDATE brainrots m SET status = 'deleted', updated_at = now()
FROM brainrots b WHERE m.base_id = b.id AND b.no_mutations AND m.status <> 'deleted';

-- «Невозможно» → 0.00001: seen by players, practically never drops.
UPDATE case_items SET fixed_chance = 0.00001 WHERE fixed_chance = 0;

INSERT INTO settings (key, value) VALUES ('catalog_version', to_jsonb(extract(epoch FROM now())::text))
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
