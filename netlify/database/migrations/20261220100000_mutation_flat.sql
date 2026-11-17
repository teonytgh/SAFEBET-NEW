-- 2026-11-17 (the owner: «по такому умножителю, Gold ×1.11 … Eclipse ×3.9, каждые брейны»): one flat multiplier per
-- mutation for every brainrot, whatever its price (replaces the market curve). Every mutated copy is re-priced, own
-- prices too (price_manual cleared): base × multiplier × the admin's correction. Applied by the Worker — safe twice.
CREATE OR REPLACE FUNCTION mutation_mult(mut TEXT, price NUMERIC) RETURNS NUMERIC LANGUAGE sql IMMUTABLE AS $$
  SELECT c.m FROM (VALUES
      ('candy', 2.33),
      ('gold', 1.11),
      ('diamond', 1.3),
      ('rainbow', 2.44),
      ('bloodrot', 2.63),
      ('lava', 2.19),
      ('galaxy', 2.78),
      ('yinyang', 2.88),
      ('radioactive', 2.88),
      ('cursed', 2.79),
      ('divine', 3),
      ('cyber', 3.11),
      ('phantom', 3.24),
      ('crystal', 3.49),
      ('eclipse', 3.9)
    ) AS c (id, m)
  WHERE c.id = mut
$$;

CREATE OR REPLACE FUNCTION reprice_mutants() RETURNS INTEGER LANGUAGE sql AS $$
  WITH p AS (
    SELECT m2.id, CASE WHEN raw >= 100 THEN round(raw) ELSE greatest(0.01, round(raw, 2)) END AS v
    FROM (
      SELECT m.id, b.price * mutation_mult(m.mutation, b.price)
               * coalesce((SELECT (value ->> m.mutation)::numeric FROM settings WHERE key = 'mutation_power'), 1) AS raw
      FROM brainrots m JOIN brainrots b ON b.id = m.base_id
      WHERE m.status <> 'deleted' AND (NOT m.price_manual OR NOT EXISTS (SELECT 1 FROM settings WHERE key = 'mutation_flat'))
    ) m2
  ), u AS (
    UPDATE brainrots m SET price = p.v, price_manual = false, updated_at = now()
    FROM p WHERE m.id = p.id AND (m.price <> p.v OR m.price_manual)
    RETURNING 1
  )
  SELECT count(*)::int FROM u
$$;

SELECT reprice_mutants();
INSERT INTO settings (key, value) VALUES ('mutation_flat', to_jsonb(now()::text)) ON CONFLICT (key) DO NOTHING;
