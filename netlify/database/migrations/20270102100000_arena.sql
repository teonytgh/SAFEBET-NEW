-- «Admin Abuse» island (2027-01-02): the collection, its journal and the bans. Everything given on the island comes here from
-- the room's own journal: `key` is made by the room once per event, so a repeat of the same line changes nothing.
CREATE TABLE IF NOT EXISTS arena_journal (
  key UUID PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('gift', 'win', 'mute', 'kick', 'ban', 'unban')),
  item SMALLINT,
  by_id BIGINT,
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS arena_journal_at ON arena_journal (at DESC);
CREATE INDEX IF NOT EXISTS arena_journal_user ON arena_journal (user_id);
CREATE TABLE IF NOT EXISTS arena_items (
  user_id BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  item SMALLINT NOT NULL,
  key UUID NOT NULL,
  got_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item)
);
CREATE TABLE IF NOT EXISTS arena_bans (
  user_id BIGINT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  by_id BIGINT,
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE arena_journal ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_bans ENABLE ROW LEVEL SECURITY;
INSERT INTO titles (name, description, icon, color, created_by)
SELECT 'Легенда острова', 'Получил из рук ведущего на острове Admin Abuse', '/arena/title-legend.webp', '#ffcf19', 0
WHERE NOT EXISTS (SELECT 1 FROM titles WHERE name = 'Легенда острова');
INSERT INTO titles (name, description, icon, color, created_by)
SELECT 'Участник Admin Abuse', 'Победил в испытании на острове Admin Abuse', '/arena/title-member.webp', '#7ad8ff', 0
WHERE NOT EXISTS (SELECT 1 FROM titles WHERE name = 'Участник Admin Abuse');
