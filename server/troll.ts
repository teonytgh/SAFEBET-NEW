import { num, q, tx } from './db';
import { bad, notFound } from './errors';
import { touch } from './live';
import { publicName } from './catalog';
import { notStaff } from './staff';
import type { Viewer } from './auth';
import { TROLL_COOLDOWN_MS, TROLL_KINDS, TROLL_TEXT_MAX, TROLL_TTL_MS, type TrollEvent, type TrollKind } from '../shared/troll';

/** Настройки → «Разрешить троллинг». */
export async function setTrollConsent(v: Viewer, body: { allow?: unknown }) {
  if (typeof body.allow !== 'boolean') throw bad('invalid', 'allow: true или false');
  await q('UPDATE users SET troll_ok = $2 WHERE id = $1', [v.id, body.allow]);
  // Switching it off drops whatever was still waiting.
  if (!body.allow) await q('UPDATE troll_events SET seen_at = now() WHERE user_id = $1 AND seen_at IS NULL', [v.id]);
  return { trollOk: body.allow };
}

/** The player's app: pranks waiting for it (marked seen at once, so each plays once). */
export async function pendingTrolls(v: Viewer): Promise<{ events: TrollEvent[] }> {
  const rows = await q<{ id: string; kind: TrollKind; text: string | null; first_name: string; last_name: string | null }>(
    `UPDATE troll_events t SET seen_at = now()
       FROM users u
      WHERE t.user_id = $1 AND t.seen_at IS NULL AND t.created_at > now() - make_interval(secs => $2)
        AND u.id = t.admin_id
        AND (SELECT troll_ok FROM users WHERE id = $1)
      RETURNING t.id, t.kind, t.text, u.first_name, u.last_name`,
    [v.id, TROLL_TTL_MS / 1000],
  );
  return {
    events: rows
      .map((r) => ({ id: num(r.id), kind: r.kind, text: r.text, from: publicName({ first_name: r.first_name, last_name: r.last_name }) }))
      .sort((a, b) => a.id - b.id),
  };
}

/** Admin «Троллинг»: players who allowed it (newest activity first). */
export async function trollTargets(query: string | null) {
  const s = (query ?? '').trim();
  const rows = await q<{ id: string; public_id: string; first_name: string; last_name: string | null; username: string | null; photo_url: string | null }>(
    `SELECT u.id, u.public_id, u.first_name, u.last_name, u.username, u.photo_url FROM users u
      WHERE u.troll_ok AND ${notStaff('u.id')}
        AND ($1 = '' OR u.public_id = $1 OR lower(u.username) = lower(ltrim($1, '@')) OR (u.first_name || ' ' || coalesce(u.last_name, '')) ILIKE '%' || $1 || '%')
      ORDER BY u.last_seen_at DESC NULLS LAST LIMIT 50`,
    [s],
  );
  return {
    players: rows.map((r) => ({
      id: num(r.id),
      publicId: r.public_id,
      name: [r.first_name, r.last_name].filter(Boolean).join(' '),
      username: r.username,
      photo: r.photo_url,
    })),
  };
}

/** Admin: send one prank to one player who allowed it. Logged. */
export async function sendTroll(admin: Viewer, body: { userId?: unknown; kind?: unknown; text?: unknown }) {
  const userId = Number(body.userId);
  if (!Number.isSafeInteger(userId) || userId <= 0) throw bad('invalid', 'Кого троллим?');
  const kind = body.kind as TrollKind;
  if (!TROLL_KINDS.includes(kind)) throw bad('invalid', 'Нет такого розыгрыша');
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, TROLL_TEXT_MAX) : '';
  if (kind === 'text' && !text) throw bad('invalid', 'Напиши текст');
  return tx(async (c) => {
    const u = (await c.query<{ troll_ok: boolean }>('SELECT troll_ok FROM users WHERE id = $1 FOR UPDATE', [userId])).rows[0];
    if (!u) throw notFound('Игрок не найден');
    if (!u.troll_ok) throw bad('troll_off', 'Игрок не разрешил троллинг');
    const last = (
      await c.query<{ age: string | null }>('SELECT EXTRACT(EPOCH FROM now() - max(created_at)) * 1000 AS age FROM troll_events WHERE user_id = $1', [userId])
    ).rows[0];
    if (last?.age != null && Number(last.age) < TROLL_COOLDOWN_MS) throw bad('troll_cooldown', 'Подожди пару секунд — дай человеку поиграть');
    await c.query('INSERT INTO troll_events (user_id, admin_id, kind, text) VALUES ($1, $2, $3, $4)', [userId, admin.id, kind, text || null]);
    await c.query('INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, $3, $4::jsonb)', [
      admin.id,
      'troll',
      userId,
      JSON.stringify({ kind, text: text || undefined }),
    ]);
    touch(userId, 'troll');
    return { sent: true };
  });
}
