// PIN for admins, owners and media partners (2026-11-20, the owner). First the PIN is set (typed twice), then every
// app start asks for it; the app keeps the unlock token in memory only and drops it when minimised. Admin routes and
// /api/media* refuse without a valid token. 3 wrong tries in a row: an admin loses the admin role and a media partner
// the media role (logged, owners told in the bot); owners can't be stripped — they are paused for 15 minutes.
import type { Viewer } from './auth';
import { botApi } from './telegram';
import { env, OWNER_IDS } from './env';
import { ms, one, q, tx } from './db';
import { HttpError, bad } from './errors';
import { PIN_MAX_FAILS, PIN_OWNER_LOCK_MS, PIN_TOKEN_TTL_MS, isPin } from '../shared/pin';

const enc = new TextEncoder();
let keyP: Promise<CryptoKey> | null = null;
function key() {
  keyP ??= crypto.subtle.importKey('raw', enc.encode(`pin:${env('BOT_TOKEN') ?? 'dev'}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return keyP;
}
async function hmac(s: string) {
  const b = new Uint8Array(await crypto.subtle.sign('HMAC', await key(), enc.encode(s)));
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}
const hashPin = (id: number, pin: string) => hmac(`hash:${id}:${pin}`);
const sign = (id: number, iat: number, setAt: number) => hmac(`tok:${id}:${iat}:${setAt}`);

interface PinRow { pin_hash: string | null; pin_set_at: string | null; pin_fails: number; pin_locked_until: string | null; is_admin: boolean; media: string | null }
const ROW_SQL = `SELECT u.pin_hash, u.pin_set_at, u.pin_fails, u.pin_locked_until, u.media_platform AS media,
  EXISTS (SELECT 1 FROM admins a WHERE a.user_id = u.id) AS is_admin FROM users u WHERE u.id = $1`;

const needsPin = (v: Viewer, r?: PinRow | null) => v.isOwner || !!r?.is_admin || !!r?.media;

export async function pinStatus(v: Viewer) {
  const r = await one<PinRow>(ROW_SQL, [v.id]);
  const locked = ms(r?.pin_locked_until);
  return { required: needsPin(v, r), set: !!r?.pin_hash, lockedUntil: locked && locked > Date.now() ? locked : null };
}

async function token(id: number, setAt: number) {
  const iat = Date.now();
  return `${iat}.${setAt}.${await sign(id, iat, setAt)}`;
}

export async function setPin(v: Viewer, body: Record<string, unknown>) {
  const r = await one<PinRow>(ROW_SQL, [v.id]);
  if (!needsPin(v, r)) throw bad('pin_not_needed', 'PIN нужен только админам и медиа');
  if (r?.pin_hash) throw bad('pin_exists', 'PIN уже задан — введи его');
  if (!isPin(body.pin) || !isPin(body.confirm)) throw bad('pin_format', 'PIN — 4 цифры');
  if (body.pin !== body.confirm) throw bad('pin_mismatch', 'PIN-коды не совпадают');
  const row = await one<{ at: string }>(
    `UPDATE users SET pin_hash = $2, pin_set_at = now(), pin_fails = 0, pin_locked_until = NULL WHERE id = $1 RETURNING pin_set_at AS at`,
    [v.id, await hashPin(v.id, body.pin)],
  );
  return { token: await token(v.id, ms(row!.at)!) };
}

export async function verifyPin(v: Viewer, body: Record<string, unknown>) {
  if (!isPin(body.pin)) throw bad('pin_format', 'PIN — 4 цифры');
  const h = await hashPin(v.id, body.pin);
  return tx(async (c) => {
    const { rows } = await c.query<PinRow>(`${ROW_SQL} FOR UPDATE OF u`, [v.id]);
    const r = rows[0];
    if (!needsPin(v, r ?? null)) throw bad('pin_not_needed', 'PIN нужен только админам и медиа');
    if (!r?.pin_hash) throw bad('pin_setup', 'Сначала задай PIN');
    const locked = ms(r.pin_locked_until);
    if (locked && locked > Date.now()) throw new HttpError(429, 'pin_locked', `Слишком много попыток — подожди ${Math.ceil((locked - Date.now()) / 60_000)} мин.`, { until: locked });
    if (h === r.pin_hash) {
      await c.query(`UPDATE users SET pin_fails = 0, pin_locked_until = NULL WHERE id = $1`, [v.id]);
      return { token: await token(v.id, ms(r.pin_set_at)!) };
    }
    const fails = r.pin_fails + 1;
    if (fails < PIN_MAX_FAILS) {
      await c.query(`UPDATE users SET pin_fails = $2 WHERE id = $1`, [v.id, fails]);
      return { wrong: PIN_MAX_FAILS - fails };
    }
    if (v.isOwner) {
      await c.query(`UPDATE users SET pin_fails = 0, pin_locked_until = now() + $2 * interval '1 millisecond' WHERE id = $1`, [v.id, PIN_OWNER_LOCK_MS]);
      return { ownerLocked: Date.now() + PIN_OWNER_LOCK_MS };
    }
    // 3 wrong tries: the roles go, the PIN with them (a new role means a new PIN).
    await c.query(`DELETE FROM admins WHERE user_id = $1`, [v.id]);
    await c.query(`UPDATE users SET media_platform = NULL, pin_hash = NULL, pin_set_at = NULL, pin_fails = 0 WHERE id = $1`, [v.id]);
    await c.query(`INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, 'pin_strip', $1, $2)`, [
      v.id,
      JSON.stringify({ wasAdmin: r.is_admin, wasMedia: r.media }),
    ]).catch(() => null);
    return { stripped: { admin: r.is_admin, media: r.media } };
  }).then(async (res) => {
    if ('wrong' in res && res.wrong !== undefined)
      throw new HttpError(403, 'pin_wrong', `Неверный PIN — осталось попыток: ${res.wrong}`, { left: res.wrong });
    if ('ownerLocked' in res && res.ownerLocked !== undefined)
      throw new HttpError(429, 'pin_locked', 'Неверный PIN 3 раза — вход закрыт на 15 минут', { until: res.ownerLocked });
    if ('stripped' in res && res.stripped) {
      const who = await one<{ name: string | null; username: string | null }>(`SELECT first_name AS name, username FROM users WHERE id = $1`, [v.id]);
      const roles = [res.stripped.admin && 'админку', res.stripped.media && 'медиа'].filter(Boolean).join(' и ');
      const text = `🔒 ${who?.name ?? v.id}${who?.username ? ` (@${who.username})` : ''} (ID ${v.id}) ввёл неверный PIN 3 раза — снято: ${roles}.`;
      await Promise.all(OWNER_IDS.map((id) => botApi('sendMessage', { chat_id: id, text }).catch(() => null)));
      throw new HttpError(403, 'pin_stripped', `Неверный PIN 3 раза — ${roles} сняты. Обратись к владельцу.`);
    }
    return res;
  });
}

/** Admin routes and /api/media*: a valid unlock token for this PIN (header x-pin). */
export async function assertPin(v: Viewer, header: string | null) {
  if (env('PIN_CHECK') === 'off') return; // the test suite (its own test switches it on)
  const r = await one<PinRow>(ROW_SQL, [v.id]);
  if (!needsPin(v, r)) return;
  if (!r?.pin_hash) throw new HttpError(403, 'pin_setup', 'Задай PIN, чтобы открыть панель');
  const [iat, setAt, sig] = (header ?? '').split('.');
  const ok =
    !!sig && Number(setAt) === ms(r.pin_set_at) && Date.now() - Number(iat) < PIN_TOKEN_TTL_MS && sig === (await sign(v.id, Number(iat), Number(setAt)));
  if (!ok) throw new HttpError(403, 'pin_required', 'Введи PIN');
}

/** Owners: clear someone's PIN (forgotten) — they set a new one on the next start. */
export async function resetPin(admin: Viewer, id: number) {
  if (!admin.isOwner) throw new HttpError(403, 'forbidden', 'Сбросить PIN может только владелец');
  await q(`UPDATE users SET pin_hash = NULL, pin_set_at = NULL, pin_fails = 0, pin_locked_until = NULL WHERE id = $1`, [id]);
  return { ok: true };
}
