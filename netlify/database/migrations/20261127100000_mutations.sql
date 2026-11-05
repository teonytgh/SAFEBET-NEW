-- 2026-11-05: mutated brainrots (shared/mutations.ts). Every regular brainrot gets one catalog row per mutation: its
-- own id (<base>--<mutation>), name («Candy Dragon Cannelloni»), price (base × multiplier: whole coins from 100 B,
-- cents below), the base's picture (the mutation icon is drawn over it in the app) and status; not in stock for
-- withdrawals until an admin says so. Nothing that exists changes: no inventory, case, chance or price is touched.
-- Applied by the Worker (server/autoMigrate.ts) — safe to run twice.
ALTER TABLE brainrots ADD COLUMN IF NOT EXISTS base_id TEXT REFERENCES brainrots (id);
ALTER TABLE brainrots ADD COLUMN IF NOT EXISTS mutation TEXT;
ALTER TABLE brainrots ADD COLUMN IF NOT EXISTS price_manual BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX IF NOT EXISTS brainrots_base_mutation ON brainrots (base_id, mutation) WHERE base_id IS NOT NULL;

INSERT INTO brainrots (id, name, price, image, status, withdrawable, kind, base_id, mutation)
SELECT b.id || '--' || m.id, m.label || ' ' || b.name,
       CASE WHEN b.price * m.mult >= 100 THEN round(b.price * m.mult) ELSE greatest(0.01, round(b.price * m.mult, 2)) END,
       b.image, b.status, false, 'brainrot', b.id, m.id
FROM brainrots b
CROSS JOIN (VALUES
    ('candy', 'Candy', 1.28),
    ('gold', 'Gold', 1.02),
    ('diamond', 'Diamond', 1.03),
    ('rainbow', 'Rainbow', 1.5),
    ('bloodrot', 'Bloodrot', 2.17),
    ('lava', 'Lava', 1.45),
    ('galaxy', 'Galaxy', 1.3),
    ('yinyang', 'Yin Yang', 1.62),
    ('radioactive', 'Radioactive', 1.57),
    ('cursed', 'Cursed', 1.59),
    ('divine', 'Divine', 1.59),
    ('cyber', 'Cyber', 1.65),
    ('phantom', 'Phantom', 1.73),
    ('crystal', 'Crystal', 2.08),
    ('eclipse', 'Eclipse', 2.15)
  ) AS m (id, label, mult)
WHERE b.base_id IS NULL AND b.kind = 'brainrot' AND b.status <> 'deleted'
ON CONFLICT DO NOTHING;
