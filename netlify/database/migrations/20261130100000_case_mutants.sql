-- 2026-11-05 (the owner: «на всех кейсах пару брейнротов заменить на мутационный, самый близкий по цене, шансы не
-- менять»): in every case, two regular brainrots become the mutated copy of ANOTHER brainrot whose price is closest
-- (within ±3 %, copies with their own art first). The row keeps its hand-set chance (fixed_chance) as it was; automatic
-- chances come from prices, which barely move. A brainrot with no copy that close stays. Runs once: the setting
-- `case_mutants_swap` marks it done (local dev applies the file twice).
WITH cand AS (
  SELECT ci.case_id, ci.brainrot_id AS old_id, m.id AS new_id,
         abs(ln(m.price / b.price)) AS diff,
         (m.image LIKE '/brainrots/mutations/%') AS art
  FROM case_items ci
  JOIN brainrots b ON b.id = ci.brainrot_id AND b.base_id IS NULL AND b.kind = 'brainrot' AND b.status = 'active'
  JOIN brainrots m ON m.base_id IS NOT NULL AND m.base_id <> b.id AND m.status = 'active'
                  AND m.price BETWEEN b.price * 0.97 AND b.price * 1.03
  WHERE NOT EXISTS (SELECT 1 FROM case_items x WHERE x.case_id = ci.case_id AND x.brainrot_id = m.id)
    AND NOT EXISTS (SELECT 1 FROM settings WHERE key = 'case_mutants_swap')
),
best AS (
  SELECT *, row_number() OVER (PARTITION BY case_id, old_id ORDER BY art DESC, diff, new_id) AS rk FROM cand
),
uniq AS (
  SELECT *, row_number() OVER (PARTITION BY case_id, new_id ORDER BY art DESC, diff, old_id) AS rk2 FROM best WHERE rk = 1
),
pick AS (
  SELECT *, row_number() OVER (PARTITION BY case_id ORDER BY art DESC, diff, old_id) AS n FROM uniq WHERE rk2 = 1
)
UPDATE case_items ci SET brainrot_id = p.new_id
FROM pick p
WHERE p.n <= 2 AND ci.case_id = p.case_id AND ci.brainrot_id = p.old_id;

INSERT INTO settings (key, value) VALUES ('case_mutants_swap', to_jsonb(now()::text)) ON CONFLICT (key) DO NOTHING;

-- Every open app refreshes its catalog.
INSERT INTO settings (key, value) VALUES ('catalog_version', to_jsonb(extract(epoch FROM now())::text))
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
