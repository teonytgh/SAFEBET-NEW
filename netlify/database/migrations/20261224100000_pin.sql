-- PIN for staff and media partners (2026-11-20, the owner: «пин-код для медиек и админов… 3 неверных — снять, кроме
-- владельцев»). pin_hash = HMAC of the 4 digits; pin_set_at changes on every new PIN (old unlock tokens die);
-- pin_fails counts wrong tries in a row; pin_locked_until is the owners' 15-minute pause after 3 wrong tries.
ALTER TABLE users ADD COLUMN IF NOT EXISTS pin_hash TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS pin_set_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS pin_fails INT NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS pin_locked_until TIMESTAMPTZ;
