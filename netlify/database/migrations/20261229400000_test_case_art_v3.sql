-- TEST SERVER ONLY (not in autoMigrate's MIGRATIONS): the owner's second batch of case pictures (2026-11-30), by case id;
-- «Крах» is renamed «Ракетный», «Королевский» → «Посейдон».
UPDATE cases c SET image = v.img FROM (VALUES ('case-oligarh','/cases/v2/case-oligarh.webp'),('case-zhiza','/cases/v2/case-zhiza.webp'),('case-sheikh','/cases/v2/case-sheikh.webp'),('case-baron','/cases/v2/case-baron.webp'),('case-mvl5fe9i','/cases/v2/case-mvl5fe9i.webp'),('case-mvl5gy4u','/cases/v2/case-mvl5gy4u.webp'),('case-mvl5i8ox','/cases/v2/case-mvl5i8ox.webp'),('case-mvl5jpvq','/cases/v2/case-mvl5jpvq.webp'),('case-mvl5ivoq','/cases/v2/case-mvl5ivoq.webp'),('case-mvl5kfxx','/cases/v2/case-mvl5kfxx.webp'),('case-mvl5lnnp','/cases/v2/case-mvl5lnnp.webp'),('case-mvl5mpf2','/cases/v2/case-mvl5mpf2.webp'),('case-mvl5ozts','/cases/v2/case-mvl5ozts.webp'),('case-mvr3bk2f','/cases/v2/case-mvr3bk2f.webp'),('case-mvl5qyni','/cases/v2/case-mvl5qyni.webp')) AS v(id, img) WHERE c.id = v.id;
UPDATE cases SET name = 'Ракетный' WHERE id = 'case-zhiza';
UPDATE cases SET name = 'Посейдон' WHERE id = 'case-mvl5ozts';
INSERT INTO settings (key, value) VALUES ('catalog_version', to_jsonb(floor(extract(epoch FROM now()) * 1000)::bigint::text))
ON CONFLICT (key) DO UPDATE SET value = excluded.value;
