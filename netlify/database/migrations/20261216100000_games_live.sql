-- «Сундуки Сэмми» open for everybody on production (2026-11-14, the owner: «все делай прод»).
INSERT INTO settings (key, value) VALUES ('games_live', '["chests"]'::jsonb) ON CONFLICT (key) DO NOTHING;
