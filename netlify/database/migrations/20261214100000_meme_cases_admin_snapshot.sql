-- Мемные кейсы + партнёрский «Гехор» (2026-11-14, the owner's art and names). Hand-set chances in the owner's
-- style: 8–10 brainrots, 2 mutated, ~77 % back on average, ~14 % «окуп», two top brainrots at «Почти 0».
-- Named *_admin_snapshot so the API tests skip it (catalog data). Applied by the test server (all files);
-- production gets it from server/autoMigrate.ts MIGRATIONS (2026-11-14); items of brainrots missing there are skipped.
INSERT INTO case_sections (title, sort) SELECT 'Мемные', 2 WHERE NOT EXISTS (SELECT 1 FROM case_sections WHERE title = 'Мемные');

INSERT INTO cases (id, name, price, image, kind, status, sort, mystery, bonus, section_id, ticket_price, badge, badge_until)
VALUES ('meme-vas', 'Вась', 25, '/cases/meme-vas.webp', 'paid', 'active', 125, FALSE, NULL, (SELECT id FROM case_sections WHERE title = 'Мемные' ORDER BY id LIMIT 1), NULL, 'new', now() + interval '3 days')
ON CONFLICT (id) DO NOTHING;
INSERT INTO case_items (case_id, brainrot_id, weight, fixed_chance)
SELECT v.c, v.b, v.w, v.f FROM (VALUES
  ('meme-vas', 'tang-tang-keletang', 1, 0.252132),
  ('meme-vas', 'yin-yang-slap', 1, 0.252132),
  ('meme-vas', 'ketupat-kepat', 1, 0.104216),
  ('meme-vas', 'ketchuru-and-musturu', 1, 0.07603),
  ('meme-vas', 'los-combinasionas--candy', 1, 0.068),
  ('meme-vas', 'money-money-puggy', 1, 0.053735),
  ('meme-vas', 'lava-slap', 1, 0.053735),
  ('meme-vas', 'chillin-chili', 1, 0.098),
  ('meme-vas', 'la-secret-combinasion--gold', 1, 0.042),
  ('meme-vas', 'candy-sammyni-spookyni', 1, 0.00001),
  ('meme-vas', 'spooketti-tualetti', 1, 0.00001)
) v(c, b, w, f) WHERE EXISTS (SELECT 1 FROM brainrots WHERE id = v.b)
ON CONFLICT DO NOTHING;

INSERT INTO cases (id, name, price, image, kind, status, sort, mystery, bonus, section_id, ticket_price, badge, badge_until)
VALUES ('meme-ptichka', 'Птичка', 55, '/cases/meme-ptichka.webp', 'paid', 'active', 155, FALSE, NULL, (SELECT id FROM case_sections WHERE title = 'Мемные' ORDER BY id LIMIT 1), NULL, 'new', now() + interval '3 days')
ON CONFLICT (id) DO NOTHING;
INSERT INTO case_items (case_id, brainrot_id, weight, fixed_chance)
SELECT v.c, v.b, v.w, v.f FROM (VALUES
  ('meme-ptichka', 'nuclearo-dinossauro', 1, 0.510758),
  ('meme-ptichka', 'lavadorito-spinito', 1, 0.160092),
  ('meme-ptichka', 'la-jolly-grande', 1, 0.055858),
  ('meme-ptichka', 'tictac-sahur--phantom', 1, 0.04766),
  ('meme-ptichka', 'garama-and-madundung', 1, 0.031182),
  ('meme-ptichka', 'swaggy-bros', 1, 0.031182),
  ('meme-ptichka', 'cupid-wings', 1, 0.023248),
  ('meme-ptichka', 'fragrama', 1, 0.098),
  ('meme-ptichka', 'spooky-and-pumpky--candy', 1, 0.042),
  ('meme-ptichka', 'los-secret-combinasionas', 1, 0.00001),
  ('meme-ptichka', 'puppetmaster', 1, 0.00001)
) v(c, b, w, f) WHERE EXISTS (SELECT 1 FROM brainrots WHERE id = v.b)
ON CONFLICT DO NOTHING;

INSERT INTO cases (id, name, price, image, kind, status, sort, mystery, bonus, section_id, ticket_price, badge, badge_until)
VALUES ('meme-veriti', 'Верити', 129, '/cases/meme-veriti.webp', 'paid', 'active', 229, FALSE, NULL, (SELECT id FROM case_sections WHERE title = 'Мемные' ORDER BY id LIMIT 1), NULL, 'new', now() + interval '3 days')
ON CONFLICT (id) DO NOTHING;
INSERT INTO case_items (case_id, brainrot_id, weight, fixed_chance)
SELECT v.c, v.b, v.w, v.f FROM (VALUES
  ('meme-veriti', 'gold-gold-gold', 1, 0.03035),
  ('meme-veriti', 'witch-broom', 1, 0.046889),
  ('meme-veriti', 'santas-sleigh', 1, 0.096026),
  ('meme-veriti', 'pizza-and-ranch', 1, 0.114061),
  ('meme-veriti', 'popuru-and-fizzuru', 1, 0.161996),
  ('meme-veriti', 'eviledon--rainbow', 1, 0.183925),
  ('meme-veriti', 'celestial-pegasus', 1, 0.226734),
  ('meme-veriti', 'gym-bros', 1, 0.098),
  ('meme-veriti', 'cloverat-clapat--crystal', 1, 0.042),
  ('meme-veriti', 'ginger-gerat', 1, 0.00001),
  ('meme-veriti', 'dragon-aquanini', 1, 0.00001)
) v(c, b, w, f) WHERE EXISTS (SELECT 1 FROM brainrots WHERE id = v.b)
ON CONFLICT DO NOTHING;

INSERT INTO cases (id, name, price, image, kind, status, sort, mystery, bonus, section_id, ticket_price, badge, badge_until)
VALUES ('meme-medved', 'Медведь', 239, '/cases/meme-medved.webp', 'paid', 'active', 339, FALSE, NULL, (SELECT id FROM case_sections WHERE title = 'Мемные' ORDER BY id LIMIT 1), NULL, 'new', now() + interval '3 days')
ON CONFLICT (id) DO NOTHING;
INSERT INTO case_items (case_id, brainrot_id, weight, fixed_chance)
SELECT v.c, v.b, v.w, v.f FROM (VALUES
  ('meme-medved', 'w-or-l', 1, 0.061226),
  ('meme-medved', 'money-money-bros', 1, 0.076787),
  ('meme-medved', 'la-fuse-machine', 1, 0.093891),
  ('meme-medved', 'globa-stepa', 1, 0.126353),
  ('meme-medved', 'los-admins', 1, 0.151714),
  ('meme-medved', 'los-chillis', 1, 0.172531),
  ('meme-medved', 'festive-67--cursed', 1, 0.177478),
  ('meme-medved', 'dug-dug-dug', 1, 0.098),
  ('meme-medved', 'los-amigos--eclipse', 1, 0.042),
  ('meme-medved', 'kalika-bros', 1, 0.00001),
  ('meme-medved', 'los-dragons', 1, 0.00001)
) v(c, b, w, f) WHERE EXISTS (SELECT 1 FROM brainrots WHERE id = v.b)
ON CONFLICT DO NOTHING;

INSERT INTO cases (id, name, price, image, kind, status, sort, mystery, bonus, section_id, ticket_price, badge, badge_until)
VALUES ('meme-kotost', 'Котость', 449, '/cases/meme-kotost.webp', 'paid', 'active', 549, FALSE, NULL, (SELECT id FROM case_sections WHERE title = 'Мемные' ORDER BY id LIMIT 1), NULL, 'new', now() + interval '3 days')
ON CONFLICT (id) DO NOTHING;
INSERT INTO case_items (case_id, brainrot_id, weight, fixed_chance)
SELECT v.c, v.b, v.w, v.f FROM (VALUES
  ('meme-kotost', 'cooki-and-milki', 1, 0.150241),
  ('meme-kotost', 'jacko-jackat', 1, 0.139533),
  ('meme-kotost', 'rubrikiko', 1, 0.126908),
  ('meme-kotost', 'los-sekolahs', 1, 0.121167),
  ('meme-kotost', 'rico-dinero', 1, 0.10919),
  ('meme-kotost', 'la-breakfast-combinasion--candy', 1, 0.108877),
  ('meme-kotost', 'los-hackers', 1, 0.104064),
  ('meme-kotost', 'pancake-and-syrup', 1, 0.098),
  ('meme-kotost', 'grabatron--radioactive', 1, 0.042),
  ('meme-kotost', 'love-love-bear', 1, 0.00001),
  ('meme-kotost', 'skibidi-toilet', 1, 0.00001)
) v(c, b, w, f) WHERE EXISTS (SELECT 1 FROM brainrots WHERE id = v.b)
ON CONFLICT DO NOTHING;

INSERT INTO cases (id, name, price, image, kind, status, sort, mystery, bonus, section_id, ticket_price, badge, badge_until)
VALUES ('partner-gehor', 'Гехор', 89, '/cases/partner-gehor.webp', 'paid', 'active', 189, FALSE, NULL, (SELECT id FROM case_sections WHERE title = 'Партнёры' ORDER BY id LIMIT 1), NULL, 'new', now() + interval '3 days')
ON CONFLICT (id) DO NOTHING;
INSERT INTO case_items (case_id, brainrot_id, weight, fixed_chance)
SELECT v.c, v.b, v.w, v.f FROM (VALUES
  ('partner-gehor', 'ventoliero-pavlino', 1, 0.13232),
  ('partner-gehor', 'bloodmoon-slap', 1, 0.125864),
  ('partner-gehor', 'los-tacoritas', 1, 0.124697),
  ('partner-gehor', 'money-money-reindeer', 1, 0.121363),
  ('partner-gehor', 'los-tictacs--bloodrot', 1, 0.120331),
  ('partner-gehor', 'la-food-combinasion', 1, 0.117702),
  ('partner-gehor', 'stekini-fatini', 1, 0.117702),
  ('partner-gehor', 'reinito-sleighito', 1, 0.098),
  ('partner-gehor', 'cerberus--radioactive', 1, 0.042),
  ('partner-gehor', 'jelly-moby', 1, 0.00001),
  ('partner-gehor', 'rainbow-dragon', 1, 0.00001)
) v(c, b, w, f) WHERE EXISTS (SELECT 1 FROM brainrots WHERE id = v.b)
ON CONFLICT DO NOTHING;
