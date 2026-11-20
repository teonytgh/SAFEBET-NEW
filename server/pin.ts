// PIN for admins, owners and media partners (2026-11-20, the owner). Asked when the admin / media panel opens: set once
// (typed twice, optionally with a recovery keyword + hint), then typed on every entry. The session unlock lives in the
// app's memory and dies when it is minimised; «Не спрашивать 30 дней» keeps a device unlock in the device's storage;
// trusted IPs skip the PIN. Admin routes and /api/media* refuse without one of those. 3 wrong tries in a row (PIN or
// keyword): an admin loses the admin role and a media partner the media role (logged, owners told in the bot); owners
// can't be stripped — they are paused for 15 minutes. «Забыл PIN» shows the hint; the right keyword clears the PIN.
import type { Viewer } from './auth';
import { botApi } from './telegram';
import { env, OWNER_IDS } from './env';
import { ms, one, q, tx } from './db';
import { HttpError, bad } from './errors';
import {
  PIN_DEVICE_TTL_MS, PIN_HINT_MAX, PIN_MAX_FAILS, PIN_MAX_IPS, PIN_OWNER_LOCK_MS, PIN_TOKEN_TTL_MS, PIN_WORD_MAX, PIN_WORD_MIN,
  isIp, isPin, normWord,
} from '../shared/pin';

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
const hashWord = (id: number, word: string) => hmac(`word:${id}:${normWord(word)}`);
const sign = (kind: 's' | 'd', id: number, iat: number, setAt: number) => hmac(`tok:${kind}:${id}:${iat}:${setAt}`);

interface PinRow {
  pin_hash: string | null; pin_set_at: string | null; pin_fails: number; pin_locked_until: string | null;
  pin_ips: string[] | null; pin_word_hash: string | null; pin_hint: string | null; is_admin: boolean; media: string | null;
}
const ROW_SQL = `SELECT u.pin_hash, u.pin_set_at, u.pin_fails, u.pin_locked_until, u.pin_ips, u.pin_word_hash, u.pin_hint,
  u.media_platform AS media, EXISTS (SELECT 1 FROM admins a WHERE a.user_id = u.id) AS is_admin FROM users u WHERE u.id = $1`;

const needsPin = (v: Viewer, r?: PinRow | null) => v.isOwner || !!r?.is_admin || !!r?.media;
/** The caller's address as Cloudflare saw it (never a client-supplied header). */
export const clientIp = (req: Request) => req.headers.get('cf-connecting-ip') ?? '';

async function makeToken(kind: 's' | 'd', id: number, setAt: number) {
  const iat = Date.now();
  return `${kind}.${iat}.${setAt}.${await sign(kind, id, iat, setAt)}`;
}
async function tokenOk(id: number, r: PinRow, header: string | null) {
  const [kind, iat, setAt, sig] = (header ?? '').split('.');
  if ((kind !== 's' && kind !== 'd') || !sig || Number(setAt) !== ms(r.pin_set_at)) return false;
  if (Date.now() - Number(iat) >= (kind === 'd' ? PIN_DEVICE_TTL_MS : PIN_TOKEN_TTL_MS)) return false;
  return sig === (await sign(kind, id, Number(iat), Number(setAt)));
}
const ipOk = (r: PinRow, ip: string) => !!ip && (r.pin_ips ?? []).includes(ip);

/** Is the panel open for this request (no PIN needed, a valid unlock, or a trusted IP)? */
async function unlocked(v: Viewer, r: PinRow | undefined, header: string | null, ip: string) {
  if (!needsPin(v, r)) return true;
  if (!r?.pin_hash) return false;
  return ipOk(r, ip) || (await tokenOk(v.id, r, header));
}

export async function pinStatus(v: Viewer, header: string | null, ip: string) {
  const r = await one<PinRow>(ROW_SQL, [v.id]);
  const locked = ms(r?.pin_locked_until);
  return {
    required: needsPin(v, r),
    set: !!r?.pin_hash,
    unlocked: await unlocked(v, r, header, ip),
    hasWord: !!r?.pin_word_hash,
    hint: r?.pin_hint ?? null,
    lockedUntil: locked && locked > Date.now() ? locked : null,
  };
}

async function tokens(id: number, setAt: number, remember: unknown) {
  return { token: await makeToken('s', id, setAt), device: remember === true ? await makeToken('d', id, setAt) : null };
}

function checkWord(word: unknown, hint: unknown) {
  if (word === undefined || word === null || word === '') return null;
  if (typeof word !== 'string' || normWord(word).length < PIN_WORD_MIN || normWord(word).length > PIN_WORD_MAX)
    throw bad('word_format', `Ключевое слово — от ${PIN_WORD_MIN} до ${PIN_WORD_MAX} символов`);
  const h = typeof hint === 'string' ? hint.trim().slice(0, PIN_HINT_MAX) : '';
  if (h && normWord(h).includes(normWord(word))) throw bad('hint_has_word', 'Подсказка не должна содержать само слово');
  return { word, hint: h || null };
}

export async function setPin(v: Viewer, body: Record<string, unknown>) {
  const r = await one<PinRow>(ROW_SQL, [v.id]);
  if (!needsPin(v, r)) throw bad('pin_not_needed', 'PIN нужен только админам и медиа');
  if (r?.pin_hash) throw bad('pin_exists', 'PIN уже задан — введи его');
  if (!isPin(body.pin) || !isPin(body.confirm)) throw bad('pin_format', 'PIN — 4 цифры');
  if (body.pin !== body.confirm) throw bad('pin_mismatch', 'PIN-коды не совпадают');
  const w = checkWord(body.word, body.hint);
  const row = await one<{ at: string }>(
    `UPDATE users SET pin_hash = $2, pin_set_at = now(), pin_fails = 0, pin_locked_until = NULL,
       pin_word_hash = COALESCE($3, pin_word_hash), pin_hint = CASE WHEN $3 IS NULL THEN pin_hint ELSE $4 END
     WHERE id = $1 RETURNING pin_set_at AS at`,
    [v.id, await hashPin(v.id, body.pin), w ? await hashWord(v.id, w.word) : null, w?.hint ?? null],
  );
  return tokens(v.id, ms(row!.at)!, body.remember);
}

type Attempt = { ok: true; setAt: number } | { wrong: number } | { ownerLocked: number } | { stripped: { admin: boolean; media: string | null } };

/** One try of a secret (the PIN or the recovery keyword); both share the 3-tries counter. */
async function attempt(v: Viewer, check: (r: PinRow) => Promise<boolean>, onOk?: string): Promise<Attempt> {
  const res = await tx(async (c): Promise<Attempt> => {
    const { rows } = await c.query<PinRow>(`${ROW_SQL} FOR UPDATE OF u`, [v.id]);
    const r = rows[0];
    if (!needsPin(v, r ?? null)) throw bad('pin_not_needed', 'PIN нужен только админам и медиа');
    if (!r) throw bad('pin_setup', 'Сначала задай PIN');
    const locked = ms(r.pin_locked_until);
    if (locked && locked > Date.now())
      throw new HttpError(429, 'pin_locked', `Слишком много попыток — подожди ${Math.ceil((locked - Date.now()) / 60_000)} мин.`, { until: locked });
    if (await check(r)) {
      await c.query(`UPDATE users SET pin_fails = 0, pin_locked_until = NULL ${onOk ?? ''} WHERE id = $1`, [v.id]);
      return { ok: true, setAt: ms(r.pin_set_at) ?? 0 };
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
    await c.query(
      `UPDATE users SET media_platform = NULL, pin_hash = NULL, pin_set_at = NULL, pin_fails = 0, pin_ips = '{}',
         pin_word_hash = NULL, pin_hint = NULL WHERE id = $1`,
      [v.id],
    );
    await c.query(`INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, 'pin_strip', $1, $2)`, [
      v.id,
      JSON.stringify({ wasAdmin: r.is_admin, wasMedia: r.media }),
    ]).catch(() => null);
    return { stripped: { admin: r.is_admin, media: r.media } };
  });
  if ('wrong' in res) throw new HttpError(403, 'pin_wrong', `Неверно — осталось попыток: ${res.wrong}`, { left: res.wrong });
  if ('ownerLocked' in res) throw new HttpError(429, 'pin_locked', 'Неверно 3 раза — вход закрыт на 15 минут', { until: res.ownerLocked });
  if ('stripped' in res) {
    const who = await one<{ name: string | null; username: string | null }>(`SELECT first_name AS name, username FROM users WHERE id = $1`, [v.id]);
    const roles = [res.stripped.admin && 'админку', res.stripped.media && 'медиа'].filter(Boolean).join(' и ');
    const text = `🔒 ${who?.name ?? v.id}${who?.username ? ` (@${who.username})` : ''} (ID ${v.id}) ошибся с PIN 3 раза — снято: ${roles}.`;
    await Promise.all(OWNER_IDS.map((id) => botApi('sendMessage', { chat_id: id, text }).catch(() => null)));
    throw new HttpError(403, 'pin_stripped', `Неверно 3 раза — ${roles} сняты. Обратись к владельцу.`);
  }
  return res;
}

export async function verifyPin(v: Viewer, body: Record<string, unknown>) {
  if (!isPin(body.pin)) throw bad('pin_format', 'PIN — 4 цифры');
  const h = await hashPin(v.id, body.pin);
  const r = await one<PinRow>(ROW_SQL, [v.id]);
  if (needsPin(v, r) && !r?.pin_hash) throw bad('pin_setup', 'Сначала задай PIN');
  const res = (await attempt(v, async (row) => row.pin_hash === h)) as { setAt: number };
  return tokens(v.id, res.setAt, body.remember);
}

/** «Забыл PIN»: the right keyword clears the PIN (and its unlocks); the app then asks for a new one. */
export async function recoverPin(v: Viewer, body: Record<string, unknown>) {
  if (typeof body.word !== 'string' || !body.word.trim()) throw bad('word_format', 'Введи ключевое слово');
  const r = await one<PinRow>(ROW_SQL, [v.id]);
  if (!r?.pin_word_hash) throw bad('no_word', 'Ключевое слово не задано — PIN сбросит владелец');
  const h = await hashWord(v.id, body.word);
  await attempt(v, async (row) => row.pin_word_hash === h, `, pin_hash = NULL, pin_set_at = NULL`);
  return { ok: true };
}

/** Admin routes and /api/media*: a valid unlock (header x-pin) or a trusted IP. */
export async function assertPin(v: Viewer, header: string | null, ip: string) {
  if (env('PIN_CHECK') === 'off') return; // the test suite (its own test switches it on)
  const r = await one<PinRow>(ROW_SQL, [v.id]);
  if (!needsPin(v, r)) return;
  if (!r?.pin_hash) throw new HttpError(403, 'pin_setup', 'Задай PIN, чтобы открыть панель');
  if (!(await unlocked(v, r, header, ip))) throw new HttpError(403, 'pin_required', 'Введи PIN');
}

/** The panel's PIN card: trusted IPs, this request's IP, whether a keyword is set and its hint. */
export async function pinSettings(v: Viewer, header: string | null, ip: string) {
  await assertPin(v, header, ip);
  const r = await one<PinRow>(ROW_SQL, [v.id]);
  return { ips: r?.pin_ips ?? [], myIp: ip || null, hasWord: !!r?.pin_word_hash, hint: r?.pin_hint ?? null };
}

export async function setPinIps(v: Viewer, body: Record<string, unknown>, header: string | null, ip: string) {
  await assertPin(v, header, ip);
  const list = Array.isArray(body.ips) ? [...new Set(body.ips.map((s) => String(s).trim()).filter(Boolean))] : null;
  if (!list) throw bad('ips_format', 'Нужен список IP');
  if (list.length > PIN_MAX_IPS) throw bad('ips_many', `Не больше ${PIN_MAX_IPS} адресов`);
  const badIp = list.find((s) => !isIp(s));
  if (badIp) throw bad('ip_format', `Это не IP-адрес: ${badIp.slice(0, 40)}`);
  await q(`UPDATE users SET pin_ips = $2 WHERE id = $1`, [v.id, list]);
  return { ips: list };
}

export async function setPinWord(v: Viewer, body: Record<string, unknown>, header: string | null, ip: string) {
  await assertPin(v, header, ip);
  if (body.word === null) {
    await q(`UPDATE users SET pin_word_hash = NULL, pin_hint = NULL WHERE id = $1`, [v.id]);
    return { hasWord: false, hint: null };
  }
  const w = checkWord(body.word, body.hint);
  if (!w) throw bad('word_format', 'Введи ключевое слово');
  await q(`UPDATE users SET pin_word_hash = $2, pin_hint = $3 WHERE id = $1`, [v.id, await hashWord(v.id, w.word), w.hint]);
  return { hasWord: true, hint: w.hint };
}

/** «Не спрашивать 30 дней» switched on from the panel's PIN card: a device unlock for an already unlocked panel. */
export async function deviceToken(v: Viewer, header: string | null, ip: string) {
  await assertPin(v, header, ip);
  const r = await one<PinRow>(ROW_SQL, [v.id]);
  if (!r?.pin_set_at) throw new HttpError(403, 'pin_setup', 'Сначала задай PIN');
  return { device: await makeToken('d', v.id, ms(r.pin_set_at)!) };
}

/** Owners: clear someone's PIN (forgotten, no keyword) — they set a new one on the next entry. */
export async function resetPin(admin: Viewer, id: number) {
  if (!admin.isOwner) throw new HttpError(403, 'forbidden', 'Сбросить PIN может только владелец');
  await q(`UPDATE users SET pin_hash = NULL, pin_set_at = NULL, pin_fails = 0, pin_locked_until = NULL WHERE id = $1`, [id]);
  return { ok: true };
}
