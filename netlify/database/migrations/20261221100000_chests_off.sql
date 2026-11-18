-- «Сундуки Сэмми» closed on production again (2026-11-18, the owner: «убери на проде сэмми сундуки»): out of `games_live`,
-- so the menu hides it and new rounds get `game_closed`; a round already running can still be finished. Admins and the
-- test server keep it (EARLY_GAMES). Safe to run twice.
UPDATE settings SET value = coalesce((SELECT jsonb_agg(g) FROM jsonb_array_elements(value) g WHERE g <> '"chests"'::jsonb), '[]'::jsonb)
WHERE key = 'games_live' AND jsonb_typeof(value) = 'array';
