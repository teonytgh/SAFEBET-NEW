import { ARENA_ITEMS, ARENA_ROOM, type ArenaRole } from '../shared/arena';
import { ensureSchema } from './autoMigrate';
import { assertActive, type Viewer } from './auth';
import { publicName } from './catalog';
import { one, q, tx, type Queryable } from './db';
import { bad, forbidden, HttpError } from './errors';
import { roomCall, roomTicket } from './rooms/bridge';
import type { ArenaEntry } from './rooms/arena';
import { setSetting } from './settings';
import { isTestStage } from './stage';

/** «Admin Abuse» island: who may come in, who hosts, and what happened there — the room itself is server/rooms/arena.ts. */

export interface ArenaSettings { open: boolean; hosts: Record<ArenaRole, number | null> }

/** Hosts until the admin names others (worker/test.ts sets them; production starts with none). */
let firstHosts: ArenaSettings['hosts'] = { owner: null, mouse: null };
export function useArenaHosts(h: ArenaSettings['hosts']) {
  firstHosts = h;
}

export async function arenaSettings(db?: Queryable): Promise<ArenaSettings> {
  const sql = `SELECT value FROM settings WHERE key = 'arena'`;
  const row = db ? (await db.query<{ value: unknown }>(sql)).rows[0] : await one<{ value: unknown }>(sql);
  const v = (row?.value ?? {}) as { open?: unknown; hosts?: Partial<Record<ArenaRole, unknown>> };
  const id = (x: unknown) => (Number.isSafeInteger(Number(x)) && Number(x) > 0 ? Number(x) : null);
  // The test server starts with the island open; production opens it by the admin's switch.
  return { open: typeof v.open === 'boolean' ? v.open : isTestStage(), hosts: v.hosts ? { owner: id(v.hosts.owner), mouse: id(v.hosts.mouse) } : { ...firstHosts } };
}
export const roleOf = (s: ArenaSettings, userId: number): ArenaRole | undefined =>
  s.hosts.owner === userId ? 'owner' : s.hosts.mouse === userId ? 'mouse' : undefined;

/** A pass for one connection. The app asks for a new one every time it connects, so a ban or new rights count at once. */
export async function arenaTicket(v: Viewer) {
  assertActive(v);
  await ensureSchema();
  const s = await arenaSettings();
  const role = roleOf(s, v.id);
  if (!s.open && !role && !v.isAdmin) throw new HttpError(403, 'arena_closed', 'Остров сейчас закрыт — загляни к началу шоу');
  // What was given a moment ago is stored before the collection is read.
  await settleArena();
  const u = await one<{ first_name: string; last_name: string | null; photo_url: string | null; hide_stats: boolean | null; banned: boolean; bag: number[] }>(
    `SELECT u.first_name, u.last_name, u.photo_url, u.hide_stats,
            EXISTS (SELECT 1 FROM arena_bans b WHERE b.user_id = u.id) AS banned,
            ARRAY(SELECT item::int FROM arena_items i WHERE i.user_id = u.id ORDER BY got_at) AS bag
     FROM users u WHERE u.id = $1`,
    [v.id],
  );
  if (!u) throw bad('no_user', 'Открой приложение из Telegram');
  if (u.banned && !role) throw new HttpError(403, 'arena_banned', 'Ведущий закрыл тебе вход на остров');
  const name = publicName(u).slice(0, 32);
  const photo = !u.hide_stats && u.photo_url && /^https:\/\//i.test(u.photo_url) && u.photo_url.length < 300 ? u.photo_url : undefined;
  return { ticket: roomTicket({ userId: v.id, name, room: ARENA_ROOM, arena: { role, photo, bag: u.bag } }) };
}

/** The room's journal into the database: each line once (by its key), the gift with it, then the room forgets the line. */
export async function settleArena(): Promise<number> {
  const list = await roomCall<ArenaEntry[]>(ARENA_ROOM, 'journal');
  if (!list?.length) return 0;
  await ensureSchema();
  const done: string[] = [];
  for (let i = 0; i < list.length; i += 100) {
    const part = list.slice(i, i + 100);
    await tx(async (c) => {
      const { rows } = await c.query<{ key: string; user_id: string; kind: string; item: number | null; by_id: string | null }>(
        `INSERT INTO arena_journal (key, user_id, kind, item, by_id, at)
         SELECT x.key, x."user", x.kind, x.item, x.by, to_timestamp(x.at / 1000.0)
         FROM jsonb_to_recordset($1::jsonb) AS x(key uuid, "user" bigint, kind text, item smallint, by bigint, at float8)
         WHERE EXISTS (SELECT 1 FROM users u WHERE u.id = x."user")
         ON CONFLICT (key) DO NOTHING RETURNING key, user_id, kind, item, by_id`,
        [JSON.stringify(part)],
      );
      for (const r of rows) {
        if (r.kind === 'ban') await c.query('INSERT INTO arena_bans (user_id, by_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [r.user_id, r.by_id]);
        if (r.item === null || !ARENA_ITEMS[r.item]) continue;
        await c.query('INSERT INTO arena_items (user_id, item, key) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [r.user_id, r.item, r.key]);
        const title = ARENA_ITEMS[r.item]!.title;
        if (title) {
          await c.query(
            `INSERT INTO user_titles (user_id, title_id, granted_by) SELECT $1, id, $3 FROM titles WHERE name = $2 ORDER BY id LIMIT 1 ON CONFLICT DO NOTHING`,
            [r.user_id, title, r.by_id ?? 0],
          );
        }
      }
    });
    done.push(...part.map((e) => e.key));
  }
  await roomCall(ARENA_ROOM, 'ack', done);
  return done.length;
}

/** Punished on the site → off the island at once (the next pass is refused by the usual gates). */
export const leaveArena = (userId: number) => roomCall(ARENA_ROOM, 'remove', userId);

// ---------- Admin ----------

export async function adminArena(v: Viewer) {
  await ensureSchema();
  await settleArena();
  const s = await arenaSettings();
  const ids = [s.hosts.owner, s.hosts.mouse].filter((x): x is number => x !== null);
  const [hosts, bans, journal, room] = await Promise.all([
    q<{ id: string; username: string | null; first_name: string }>('SELECT id, username, first_name FROM users WHERE id = ANY($1)', [ids]),
    q<{ user_id: string; username: string | null; first_name: string; at: string }>(
      'SELECT b.user_id, b.at, u.username, u.first_name FROM arena_bans b JOIN users u ON u.id = b.user_id ORDER BY b.at DESC LIMIT 50',
    ),
    q<{ key: string; kind: string; item: number | null; at: string; who: string; by: string | null }>(
      `SELECT j.key, j.kind, j.item, j.at, coalesce('@' || u.username, u.first_name) AS who,
              (SELECT coalesce('@' || a.username, a.first_name) FROM users a WHERE a.id = j.by_id) AS by
       FROM arena_journal j JOIN users u ON u.id = j.user_id ORDER BY j.at DESC LIMIT 40`,
    ),
    roomCall<{ online: number; phase: string }>(ARENA_ROOM, 'info'),
  ]);
  const host = (id: number | null) => {
    const u = hosts.find((h) => Number(h.id) === id);
    return id === null ? null : { id, name: u?.username ? `@${u.username}` : (u?.first_name ?? String(id)) };
  };
  return {
    open: s.open,
    canSetHosts: v.isOwner,
    hosts: { owner: host(s.hosts.owner), mouse: host(s.hosts.mouse) },
    online: room?.online ?? 0,
    phase: room?.phase ?? 'open',
    bans: bans.map((b) => ({ id: Number(b.user_id), name: b.username ? `@${b.username}` : b.first_name, at: new Date(b.at).getTime() })),
    journal: journal.map((j) => ({ key: j.key, kind: j.kind, item: j.item, who: j.who, by: j.by, at: new Date(j.at).getTime() })),
  };
}

/** Writes the setting under a lock, so two admins' changes don't undo each other. */
async function change(v: Viewer, action: string, details: Record<string, unknown>, edit: (s: ArenaSettings) => void, target: number | null = null) {
  await ensureSchema();
  return tx(async (c) => {
    await c.query(`SELECT pg_advisory_xact_lock(hashtext('arena-setting'))`);
    const s = await arenaSettings(c);
    edit(s);
    await setSetting(c, 'arena', s);
    await c.query('INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, $3, $4::jsonb)', [v.id, action, target, JSON.stringify(details)]);
    return s;
  });
}

export async function adminArenaOpen(v: Viewer, body: Record<string, unknown>) {
  const open = body.open === true;
  await change(v, 'arena_open', { open }, (s) => { s.open = open; });
  await roomCall(ARENA_ROOM, open ? 'reopen' : 'drop');
  await settleArena();
  return { open };
}

/** The two hosts: an owner names each by ID or @username (the account must have opened the app once). */
export async function adminArenaHost(v: Viewer, body: Record<string, unknown>) {
  if (!v.isOwner) throw forbidden('Ведущих назначает владелец');
  const role = body.role === 'owner' || body.role === 'mouse' ? body.role : null;
  if (!role) throw bad('bad_role', 'Неизвестная роль');
  const raw = String(body.user ?? '').trim().replace(/^@/, '');
  let id: number | null = null;
  if (raw) {
    const u = /^\d{1,16}$/.test(raw)
      ? await one<{ id: string }>('SELECT id FROM users WHERE id = $1', [raw])
      : await one<{ id: string }>('SELECT id FROM users WHERE lower(username) = lower($1) LIMIT 1', [raw.slice(0, 64)]);
    if (!u) throw bad('no_user', 'Такого игрока нет — пусть сначала откроет приложение');
    id = Number(u.id);
  }
  const s = await change(v, 'arena_host', { role }, (x) => {
    const other = role === 'owner' ? 'mouse' : 'owner';
    if (id !== null && x.hosts[other] === id) throw bad('same_host', 'Этот аккаунт уже второй ведущий');
    x.hosts[role] = id;
  }, id);
  // Rights count at once: whoever gained or lost them is reconnected with a new pass.
  await roomCall(ARENA_ROOM, 'hosts', s.hosts);
  return { hosts: s.hosts };
}

export async function adminArenaUnban(v: Viewer, idParam: string) {
  const id = Number(idParam);
  if (!Number.isSafeInteger(id) || id <= 0) throw bad('bad_id', 'Неверный ID');
  await settleArena();
  await tx(async (c) => {
    const { rows } = await c.query('DELETE FROM arena_bans WHERE user_id = $1 RETURNING 1', [id]);
    if (rows.length) await c.query(`INSERT INTO arena_journal (key, user_id, kind, by_id) VALUES (gen_random_uuid(), $1, 'unban', $2)`, [id, v.id]);
  });
  await roomCall(ARENA_ROOM, 'unban', id);
  return { ok: true };
}
