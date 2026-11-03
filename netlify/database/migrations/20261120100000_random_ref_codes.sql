-- 2026-11-03, the owner: «кастом название ставить нельзя — только рандом, кастом ставит только админ партнёрам; у кого
-- кастом — ресетни на рандом». Every player whose code is not one of ours (8 characters of the code alphabet) and who
-- is not a partner (ref_percent set by an owner) gets a fresh random code. The old one goes to ref_code_history, so
-- links already shared still bring friends to the same player. Idempotent: a second run finds nothing to change.
DO $$
DECLARE
  r record;
  fresh text;
BEGIN
  FOR r IN
    SELECT id, ref_code FROM users
    WHERE ref_code IS NOT NULL AND ref_percent IS NULL AND ref_code !~ '^[A-HJ-NP-Z2-9]{8}$'
  LOOP
    INSERT INTO ref_code_history (code_lc, user_id) VALUES (lower(r.ref_code), r.id) ON CONFLICT (code_lc) DO NOTHING;
    LOOP
      fresh := (SELECT string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
                FROM generate_series(1, 8));
      EXIT WHEN NOT EXISTS (SELECT 1 FROM users WHERE lower(ref_code) = lower(fresh))
        AND NOT EXISTS (SELECT 1 FROM ref_code_history WHERE code_lc = lower(fresh))
        AND NOT EXISTS (SELECT 1 FROM promo_codes WHERE code_key = lower(fresh));
    END LOOP;
    UPDATE users SET ref_code = fresh WHERE id = r.id;
  END LOOP;
END $$;
