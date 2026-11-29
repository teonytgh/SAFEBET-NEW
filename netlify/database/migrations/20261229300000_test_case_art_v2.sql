-- TEST SERVER ONLY (not in autoMigrate's MIGRATIONS): the owner's new case pictures (2026-11-29), by case name.
UPDATE cases c SET image = v.img FROM (VALUES
  ('бесплатн%', '/cases/v2/free.webp'), ('бомж%', '/cases/v2/bomzh.webp'), ('гирс%', '/cases/v2/gears.webp'),
  ('чил%', '/cases/v2/chill.webp'), ('драгон%', '/cases/v2/dragon.webp'), ('колоред%', '/cases/v2/colored.webp'),
  ('старт%колор%', '/cases/v2/start-color.webp'), ('кристал%', '/cases/v2/crystal.webp'), ('мутант%', '/cases/v2/mutant.webp'),
  ('л_гк%', '/cases/v2/easy.webp'), ('рандом%', '/cases/v2/random.webp'), ('пацан%', '/cases/v2/pacan.webp'),
  ('краш%', '/cases/v2/crash.webp'), ('мажор%', '/cases/v2/major.webp')
) AS v(pat, img) WHERE lower(c.name) LIKE v.pat;
INSERT INTO settings (key, value) VALUES ('catalog_version', to_jsonb(floor(extract(epoch FROM now()) * 1000)::bigint::text))
ON CONFLICT (key) DO UPDATE SET value = excluded.value;
