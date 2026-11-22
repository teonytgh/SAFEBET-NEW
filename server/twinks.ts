// Twinks (2026-11-22, the owner): accounts of one person that pump coins to each other through own promo codes. The tick
// links pairs of accounts by independent signals — a referral between them, a shared network address (hashed, rare to
// the pair), the same uncommon Telegram name, a player promo code of one activated by the other — and two signals make a
// link. In a linked pair the account with fewer deposits (then the newer one) is the twink: it can't create promo codes
// and nobody in the pair can activate the other's codes. The main account keeps everything. Owners can say «не твинк».
import type { Viewer } from './auth';
import { env } from './env';
import { one, q, type Queryable } from './db';
import { HttpError } from './errors';
import { afterResponse } from './live';
import { notStaff } from './staff';

const enc = new TextEncoder();
let keyP: Promise<CryptoKey> | null = null;
async function ipHash(ip: string) {
  keyP ??= crypto.subtle.importKey('raw', enc.encode(`ip:${env('BOT_TOKEN') ?? 'dev'}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const b = new Uint8Array(await crypto.subtle.sign('HMAC', await keyP, enc.encode(ip)));
  return Array.from(b.slice(0, 12), (x) => x.toString(16).padStart(2, '0')).join('');
}

/** On every app open (GET /api/me): remember which network the account came from — a hash, after the answer. */
export function rememberIp(userId: number, ip: string) {
  if (!ip) return;
  afterResponse(async () => {
    await q(
      `INSERT INTO user_ips (user_id, ip_hash) VALUES ($1, $2)
       ON CONFLICT (user_id, ip_hash) DO UPDATE SET last_seen = now() WHERE user_ips.last_seen < now() - interval '1 hour'`,
      [userId, await ipHash(ip)],
    );
  });
}

/** A network shared by more accounts than this is a carrier / Wi-Fi of many people, not a signal. */
const IP_GROUP_MAX = 4;
/** A Telegram name worn by more accounts than this is common («Саша»), not a signal. */
const NAME_GROUP_MAX = 5;

const DETECT_SQL = `
WITH nm AS (
  SELECT id, lower(regexp_replace(trim(first_name || ' ' || coalesce(last_name, '')), '\\s+', ' ', 'g')) AS n FROM users
),
names AS (
  SELECT n FROM nm WHERE length(n) >= 4 GROUP BY n HAVING count(*) BETWEEN 2 AND ${NAME_GROUP_MAX}
),
ips AS (
  SELECT ip_hash FROM user_ips WHERE last_seen > now() - interval '30 days' GROUP BY ip_hash HAVING count(*) BETWEEN 2 AND ${IP_GROUP_MAX}
),
pairs AS (
  SELECT least(id, referred_by) a, greatest(id, referred_by) b, 'ref' s FROM users WHERE referred_by IS NOT NULL AND referred_by <> id
  UNION
  SELECT least(x.user_id, y.user_id), greatest(x.user_id, y.user_id), 'ip' FROM user_ips x
    JOIN user_ips y ON y.ip_hash = x.ip_hash AND y.user_id > x.user_id JOIN ips ON ips.ip_hash = x.ip_hash
  UNION
  SELECT least(x.id, y.id), greatest(x.id, y.id), 'name' FROM nm x JOIN nm y ON y.n = x.n AND y.id > x.id JOIN names ON names.n = x.n
  UNION
  SELECT least(a.user_id, p.owner_id), greatest(a.user_id, p.owner_id), 'promo' FROM promo_activations a
    JOIN promo_codes p ON p.id = a.promo_id WHERE p.owner_id IS NOT NULL AND p.owner_id <> a.user_id
),
linked AS (
  SELECT a, b, array_agg(DISTINCT s ORDER BY s) reasons FROM pairs GROUP BY a, b
    -- an own code's activation binds the referral by itself, so ref + promo is one «social» signal, not two
    HAVING count(DISTINCT CASE WHEN s IN ('ref', 'promo') THEN 'social' ELSE s END) >= 2
),
dep AS (
  SELECT u.id, u.created_at,
    coalesce((SELECT sum(credited) FROM star_payments p WHERE p.user_id = u.id), 0)
      + coalesce((SELECT sum(coalesce(credited, value)) FROM item_deposits d WHERE d.user_id = u.id AND d.status = 'credited'), 0) AS total
  FROM users u WHERE u.id IN (SELECT a FROM linked UNION SELECT b FROM linked)
),
judged AS (
  SELECT CASE WHEN (da.total, db.created_at) > (db.total, da.created_at) THEN l.b ELSE l.a END AS twink,
         CASE WHEN (da.total, db.created_at) > (db.total, da.created_at) THEN l.a ELSE l.b END AS main,
         l.reasons
  FROM linked l JOIN dep da ON da.id = l.a JOIN dep db ON db.id = l.b
),
pick AS (
  SELECT DISTINCT ON (twink) twink, main, reasons FROM judged ORDER BY twink, cardinality(reasons) DESC, main
)
UPDATE users u SET twink_of = pick.main, twink_reasons = pick.reasons, twink_at = now()
FROM pick
WHERE u.id = pick.twink AND u.twink_of IS NULL AND NOT u.twink_cleared AND u.media_platform IS NULL AND ${notStaff('u.id')}
RETURNING u.id`;

/** The tick (every 10 minutes): mark new twinks. Marks stay until an owner clears them. */
export async function detectTwinks() {
  const rows = await q<{ id: string }>(DETECT_SQL);
  return { marked: rows.length };
}

export const TWINK_MESSAGE =
  'Твой аккаунт связан с другими аккаунтами, между которыми промокодами перекачивались монеты. Это запрещено пунктами 2.1 и 3.1 Правил, поэтому создание промокодов ограничено (п. 2.3 и 6.2).';

export async function isTwink(userId: number, c?: Queryable) {
  const sql = `SELECT twink_of IS NOT NULL AND NOT twink_cleared AS t FROM users WHERE id = $1`;
  const r = c ? (await c.query<{ t: boolean }>(sql, [userId])).rows[0] : await one<{ t: boolean }>(sql, [userId]);
  return !!r?.t;
}

/** Own promo codes: refused to a twink. */
export async function assertNotTwink(v: Viewer, c?: Queryable) {
  if (await isTwink(v.id, c)) throw new HttpError(403, 'twink', TWINK_MESSAGE);
}

/** Linked accounts (either way, also through a common main) may not activate each other's codes. */
export async function linkedTo(a: number, b: number, c: Queryable) {
  const { rows } = await c.query<{ l: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM users x, users y WHERE x.id = $1 AND y.id = $2
         AND NOT x.twink_cleared AND NOT y.twink_cleared
         AND (x.twink_of = y.id OR y.twink_of = x.id OR (x.twink_of IS NOT NULL AND x.twink_of = y.twink_of))
     ) AS l`,
    [a, b],
  );
  return !!rows[0]?.l;
}

/** Owners: the admin player card's «Твинк» block and «Не твинк». */
export async function twinkInfo(userId: number) {
  return one<{ twink_of: string | null; twink_reasons: string[] | null; twink_at: string | null; twink_cleared: boolean; twinks: string }>(
    `SELECT twink_of, twink_reasons, twink_at, twink_cleared,
       (SELECT count(*) FROM users t WHERE t.twink_of = u.id AND NOT t.twink_cleared)::text AS twinks
     FROM users u WHERE id = $1`,
    [userId],
  );
}

export async function clearTwink(admin: Viewer, userId: number, cleared: boolean) {
  if (!admin.isOwner) throw new HttpError(403, 'forbidden', 'Снять метку твинка может только владелец');
  await q(
    cleared
      ? `UPDATE users SET twink_cleared = true, twink_of = NULL, twink_reasons = NULL WHERE id = $1`
      : `UPDATE users SET twink_cleared = false WHERE id = $1`,
    [userId],
  );
  await q(`INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, $3, '{}')`, [
    admin.id,
    cleared ? 'twink_clear' : 'twink_watch',
    userId,
  ]).catch(() => null);
  return { ok: true };
}
