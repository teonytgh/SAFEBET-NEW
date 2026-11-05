-- 2026-11-05: 36 more mutated copies get their own picture (a second, slower search of the Steal a Brainrot wiki:
-- every «<Mutation>_…» file matched to our names, and «<Name> - <Mutation>»). Only a copy still showing its base's picture
-- changes. Applied by the Worker — safe to run twice.
UPDATE brainrots m SET image = '/brainrots/mutations/' || m.id || '.webp', updated_at = now()
FROM brainrots b, (VALUES
  ('bunny-and-eggy--eclipse'),
  ('burguro-and-fryuro--bloodrot'),
  ('burguro-and-fryuro--candy'),
  ('burguro-and-fryuro--cursed'),
  ('burguro-and-fryuro--cyber'),
  ('burguro-and-fryuro--diamond'),
  ('burguro-and-fryuro--divine'),
  ('burguro-and-fryuro--galaxy'),
  ('burguro-and-fryuro--gold'),
  ('burguro-and-fryuro--lava'),
  ('burguro-and-fryuro--phantom'),
  ('burguro-and-fryuro--radioactive'),
  ('burguro-and-fryuro--rainbow'),
  ('burguro-and-fryuro--yinyang'),
  ('dug-dug-dug--bloodrot'),
  ('dug-dug-dug--candy'),
  ('dug-dug-dug--crystal'),
  ('dug-dug-dug--cursed'),
  ('dug-dug-dug--cyber'),
  ('dug-dug-dug--diamond'),
  ('dug-dug-dug--divine'),
  ('dug-dug-dug--eclipse'),
  ('dug-dug-dug--galaxy'),
  ('dug-dug-dug--gold'),
  ('dug-dug-dug--lava'),
  ('dug-dug-dug--phantom'),
  ('dug-dug-dug--radioactive'),
  ('dug-dug-dug--rainbow'),
  ('dug-dug-dug--yinyang'),
  ('la-jolly-grande--bloodrot'),
  ('la-jolly-grande--candy'),
  ('la-jolly-grande--diamond'),
  ('la-jolly-grande--galaxy'),
  ('la-jolly-grande--gold'),
  ('la-jolly-grande--radioactive'),
  ('la-jolly-grande--yinyang')
) AS x (id)
WHERE m.id = x.id AND b.id = m.base_id AND m.image = b.image;
