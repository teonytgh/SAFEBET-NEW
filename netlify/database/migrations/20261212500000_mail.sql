-- «Почта» (2026-11-12, the owner): letters from Sammyni Fatini that an admin sends to one player, several or everyone,
-- with or without gifts (coins, demo coins, brainrots, case openings, tickets, media coins, a title). One letter row,
-- one mail row per recipient; a gift is claimed once per row (claimed_at under the row lock).
CREATE TABLE IF NOT EXISTS mail_letters (
  id BIGSERIAL PRIMARY KEY,
  author_id BIGINT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  -- [{ kind, amount, id?, demo?, noWager? }] — validated by server/mail.ts when the letter is made.
  gifts JSONB NOT NULL DEFAULT '[]'::jsonb,
  target TEXT NOT NULL,
  recipients INT NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  recalled_at TIMESTAMPTZ,
  -- A letter to everyone with gifts: its bot broadcast (stopped when the letter is recalled).
  broadcast_id BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mail (
  id BIGSERIAL PRIMARY KEY,
  letter_id BIGINT NOT NULL REFERENCES mail_letters (id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ,
  claimed_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  -- The bot's «подарок в почте» for letters sent to a list (letters to everyone go out as a broadcast).
  notify_pending BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (letter_id, user_id)
);

CREATE INDEX IF NOT EXISTS mail_user ON mail (user_id, id DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS mail_notify ON mail (id) WHERE notify_pending;
