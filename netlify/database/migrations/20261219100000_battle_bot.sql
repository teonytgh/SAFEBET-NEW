-- 2026-11-17 (the owner: «баттлы — с ботом или с человеком»): a creator nobody joined can play the house's bot.
ALTER TABLE battles ADD COLUMN IF NOT EXISTS vs_bot BOOLEAN NOT NULL DEFAULT false;
