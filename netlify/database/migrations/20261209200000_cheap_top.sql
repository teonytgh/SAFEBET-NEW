-- 2026-11-08 (the owner: «перемести в самый верх дешёвый раздел»): «Дешёвые» first on the home page.
UPDATE case_sections SET sort = (SELECT min(sort) FROM case_sections) - 1
WHERE title = 'Дешёвые' AND sort >= (SELECT min(sort) FROM case_sections WHERE title <> 'Дешёвые');
INSERT INTO settings (key, value) VALUES ('catalog_version', to_jsonb(extract(epoch FROM now())::text))
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
