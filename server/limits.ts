import type { Viewer } from './auth';
import { num, q, type Queryable } from './db';
import { bad } from './errors';
import { noteLimit } from './live';
import { int } from './validate';

/**
 * Limited cases (2027-01): `cases.limit_total` openings for everybody, `limit_left` still there (both NULL = no limit).
 *
 * The stock is taken in the opening's own transaction by one conditional UPDATE, so two players can't share the last
 * opening and a refused or repeated request takes nothing. Every kind of opening counts — paid, several at once, gift keys —
 * and battles never use such a case (their rolls would need stock nobody has paid for yet).
 *
 * The number on screen is always the real one: every catalog answer carries the current `limit_left` (catalog.ts overlays it on
 * the cached copy), and open apps are told the new number over the live socket — the number itself, no catalog refetch —
 * at most once per TELL_EVERY_S a case, at once when it runs out, and the tick tells whatever was held back.
 */
const TELL_EVERY_S = 25;
const MAX_LIMIT = 1_000_000;
/** $2 = the openings being taken: this number goes out to the open apps. */
const DUE = `(limit_left - $2 = 0 OR limit_told_at IS NULL OR limit_told_at < now() - interval '${TELL_EVERY_S} seconds')`;

/**
 * What a case keeps when its total changes to `next` (an SQL expression): what was opened stays counted — 100 with 40 left
 * raised to 150 leaves 90 — and a case that had no limit starts full. The same total keeps its `left`, so copies between
 * servers and case configs never refill a run by themselves; refilling is the admin's button.
 */
export const limitLeftSql = (next: string, table = 'cases') =>
  `CASE WHEN ${next} IS NULL THEN NULL WHEN ${table}.limit_total IS NULL THEN ${next}
    ELSE greatest(0, least(${next}, ${table}.limit_left + ${next} - ${table}.limit_total)) END`;

export const soldOut = (left: number) =>
  left > 0 ? bad('sold_out', `Осталось только ${left} — открой меньше кейсов за раз`, { left }) : bad('sold_out', 'Кейс разобрали — всё открыли', { left: 0 });

/**
 * Takes `n` openings of a limited case inside the opening's transaction. Called last: the case's row stays locked until the
 * commit, and every other player opening this case waits on it.
 */
export async function takeLimit(c: Queryable, caseId: string, n: number): Promise<{ left: number; tell: boolean }> {
  const { rows } = await c.query<{ limit_left: number; tell: boolean }>(
    `UPDATE cases SET limit_left = limit_left - $2,
       limit_told = CASE WHEN ${DUE} THEN limit_left - $2 ELSE limit_told END,
       limit_told_at = CASE WHEN ${DUE} THEN now() ELSE limit_told_at END
     WHERE id = $1 AND limit_left >= $2
     RETURNING limit_left, limit_told IS NOT DISTINCT FROM limit_left AS tell`,
    [caseId, n],
  );
  if (rows[0]) return { left: num(rows[0].limit_left), tell: rows[0].tell };
  const { rows: now } = await c.query<{ limit_left: number | null }>('SELECT limit_left FROM cases WHERE id = $1', [caseId]);
  throw soldOut(num(now[0]?.limit_left ?? 0));
}

/** The tick: numbers the throttle held back (the last openings of a burst) reach the open apps within a minute. */
export async function tellLimits(): Promise<number> {
  const rows = await q<{ id: string; limit_left: number }>(
    `UPDATE cases SET limit_told = limit_left, limit_told_at = now()
     WHERE limit_total IS NOT NULL AND limit_told IS DISTINCT FROM limit_left RETURNING id, limit_left`,
  );
  for (const r of rows) noteLimit(r.id, num(r.limit_left));
  return rows.length;
}

/** The editor's «Лимит»: empty = no limit. */
export const limitOf = (v: unknown): number | null => (v === null || v === '' ? null : int(v, 'лимит открытий', 1, MAX_LIMIT));

/** Sets a case's limit (`total` undefined = keep it); `refill` puts the full number back. Logged when something changed. */
export async function setLimit(c: Queryable, admin: Viewer, caseId: string, total: number | null | undefined, refill: boolean) {
  const { rows } = await c.query<{ total: number | null; left: number | null }>('SELECT limit_total AS total, limit_left AS left FROM cases WHERE id = $1 FOR UPDATE', [caseId]);
  const was = rows[0];
  if (!was) return;
  const next = total === undefined ? was.total : total;
  if (refill && next === null) throw bad('invalid', 'У кейса нет лимита — сначала укажи его');
  const { rows: done } = await c.query<{ total: number | null; left: number | null }>(
    `UPDATE cases SET limit_total = $2::int, limit_left = ${refill ? '$2::int' : limitLeftSql('$2::int')}, limit_told = NULL, limit_told_at = NULL
     WHERE id = $1 RETURNING limit_total AS total, limit_left AS left`,
    [caseId, next],
  );
  const now = done[0]!;
  if (now.total === was.total && now.left === was.left) return;
  await c.query('INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, NULL, $3::jsonb)', [
    admin.id,
    'case_limit',
    JSON.stringify({ id: caseId, total: now.total, left: now.left, was: was.total === null ? null : `${was.left} из ${was.total}`, refill: refill || undefined }),
  ]);
}
