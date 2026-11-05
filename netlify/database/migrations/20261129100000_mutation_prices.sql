-- 2026-11-05: mutated brainrots priced like the market (the owner's screenshots: Lava ×1.45 on a 973 B brainrot, ×2.85
-- on 42 509 B, ×5.25 on 232 000 B — a mutation adds more the dearer the brainrot). `mutation_mult(mutation, price)` is the
-- curve of shared/mutations.ts (straight lines in log-price between the three prices, flat outside); every copy whose
-- price wasn't set by hand is re-priced: base × curve × the admin's correction (setting `mutation_power`, default 1).
-- Applied by the Worker — safe to run twice.
CREATE OR REPLACE FUNCTION mutation_mult(mut TEXT, price NUMERIC) RETURNS NUMERIC LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN x <= x1 THEN m1
    WHEN x <= x2 THEN m1 + (m2 - m1) * (x - x1) / (x2 - x1)
    WHEN x <= x3 THEN m2 + (m3 - m2) * (x - x2) / (x3 - x2)
    ELSE m3 END
  FROM (VALUES
      ('candy', 1.28, 2.11, 3.65),
      ('gold', 1.02, 1.01, 1.01),
      ('diamond', 1.03, 1.02, 1.02),
      ('rainbow', 1.62, 3.0, 5.8),
      ('bloodrot', 2.17, 3.12, 6.08),
      ('lava', 1.45, 2.85, 5.25),
      ('galaxy', 1.61, 3.02, 5.86),
      ('yinyang', 1.62, 2.86, 5.81),
      ('radioactive', 1.57, 2.98, 5.76),
      ('cursed', 1.59, 2.74, 5.17),
      ('divine', 1.59, 2.95, 5.69),
      ('cyber', 1.66, 3.15, 6.16),
      ('phantom', 1.73, 3.4, 6.76),
      ('crystal', 2.08, 3.6, 7.24),
      ('eclipse', 2.15, 3.9, 7.96)
    ) AS c (id, m1, m2, m3),
    (SELECT ln(greatest(price, 0.01)) AS x, ln(973::numeric) AS x1, ln(42509::numeric) AS x2, ln(232000::numeric) AS x3) AS t
  WHERE c.id = mut
$$;

UPDATE brainrots m SET price = p.v, updated_at = now()
FROM (
  SELECT m2.id, CASE WHEN raw >= 100 THEN round(raw) ELSE greatest(0.01, round(raw, 2)) END AS v
  FROM (
    SELECT m.id, b.price * mutation_mult(m.mutation, b.price)
             * coalesce((SELECT (value ->> m.mutation)::numeric FROM settings WHERE key = 'mutation_power'), 1) AS raw
    FROM brainrots m JOIN brainrots b ON b.id = m.base_id
    WHERE NOT m.price_manual AND m.status <> 'deleted'
  ) m2
) p
WHERE m.id = p.id AND m.price <> p.v;
