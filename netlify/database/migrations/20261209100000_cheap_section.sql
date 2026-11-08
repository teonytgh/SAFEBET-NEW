-- 2026-11-08 (the owner: «новую тему после тематического — "Дешёвые", туда дешёвые кейсы, но только из "Кейсы"»):
-- a theme right after «Тематические»; the paid cases of «Кейсы» priced 0 < price ≤ 50 B move into it. Cases of other
-- themes (Тематические, Алл-Ин, Ивентовые, Тикет, Партнёры) stay. Once: guarded by the theme's title.
DO $$
DECLARE
  after_sort INT;
  new_id BIGINT;
BEGIN
  IF EXISTS (SELECT 1 FROM case_sections WHERE title = 'Дешёвые') THEN
    RETURN;
  END IF;
  SELECT sort INTO after_sort FROM case_sections WHERE title = 'Тематические' ORDER BY id LIMIT 1;
  IF after_sort IS NULL THEN
    SELECT coalesce(min(sort), 0) INTO after_sort FROM case_sections WHERE title = 'Кейсы';
  END IF;
  UPDATE case_sections SET sort = sort + 1 WHERE sort > after_sort;
  INSERT INTO case_sections (title, sort) VALUES ('Дешёвые', after_sort + 1) RETURNING id INTO new_id;
  UPDATE cases SET section_id = new_id
  WHERE section_id = (SELECT id FROM case_sections WHERE title = 'Кейсы' ORDER BY id LIMIT 1)
    AND kind = 'paid' AND price > 0 AND price <= 50;
  INSERT INTO settings (key, value) VALUES ('catalog_version', to_jsonb(extract(epoch FROM now())::text))
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
END $$;
