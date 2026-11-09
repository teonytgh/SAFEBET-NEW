-- The owner (2026-11-09): «отключи пока не включу» — Brainrot Flight off until an admin switches it on in «Flight».
UPDATE settings SET value = jsonb_set(value, '{enabled}', 'false') WHERE key = 'flight';
