/**
 * «Почта» (2026-11-12, the owner: «почта… сообщение от админа или предмет… уведомление в боте… от имени Sammyni
 * Fatini… всем, одному, мульти»). Rules and texts in shared/mail.ts.
 *
 * An admin writes a letter (title, text, up to 6 gifts, an optional deadline) to one player, a list or everyone. Each
 * recipient gets a `mail` row; a gift is taken once — under that row's lock, in one transaction with the credits.
 * Credits follow «Выдача» exactly: real coins and brainrots are wagered ×bonus (owners may send «без отыгрыша»), demo
 * stays demo, case openings count through their drops. A letter to everyone with gifts is an owner's call.
 * The bot says «в почте подарок» only for letters WITH gifts (a plain message never pings): a list letter through
 * `sendMailNotices` (right after the request, the rest by the tick), a letter to everyone as a broadcast.
 */
import type { Viewer } from './auth';
import { ensureSchema } from './autoMigrate';
import { ms, num, one, q, tx, type Queryable } from './db';
import { addCoins, addWager, giveItems } from './economy';
import { bad, forbidden, notFound } from './errors';
import { afterResponse, touch } from './live';
import { addMediaCoins } from './mediaCoins';
import { kickBroadcast, queueBroadcast, sendNotices, type Outgoing } from './notifications';
import { escapeHtml } from './telegram';
import { int, money, oneOf, str, type Body } from './validate';
import {
  MAIL_BODY_MAX,
  MAIL_EXPIRE_DAYS_MAX,
  MAIL_FROM,
  MAIL_GIFTS_MAX,
  MAIL_GIFT_KINDS,
  MAIL_GIFT_MAX,
  MAIL_LIST_MAX,
  MAIL_TITLE_MAX,
  giftLine,
  type MailGift,
  type MailItem,
} from '../shared/mail';

type LetterRow = {
  id: string;
  title: string;
  body: string;
  gifts: MailGift[];
  expires_at: string | null;
  recalled_at: string | null;
  created_at: string;
};
type MailRow = LetterRow & { author_id: string; mail_id: string; read_at: string | null; claimed_at: string | null };

const MAIL_COLUMNS = `m.id AS mail_id, m.read_at, m.claimed_at, l.id, l.title, l.body, l.gifts, l.expires_at, l.recalled_at, l.created_at, l.author_id`;

function view(r: MailRow, now = Date.now()): MailItem {
  const expiresAt = ms(r.expires_at);
  return {
    id: num(r.mail_id),
    title: r.title,
    body: r.body,
    gifts: r.gifts,
    at: ms(r.created_at)!,
    expiresAt,
    read: r.read_at !== null,
    claimed: r.claimed_at !== null,
    expired: r.recalled_at !== null || (expiresAt !== null && expiresAt <= now),
  };
}

// ---------- The player ----------

/** The newest 60 letters; a recalled one stays only if its gifts were taken (it is history then). */
export async function myMail(v: Viewer) {
  await ensureSchema();
  const rows = await q<MailRow>(
    `SELECT ${MAIL_COLUMNS} FROM mail m JOIN mail_letters l ON l.id = m.letter_id
      WHERE m.user_id = $1 AND m.deleted_at IS NULL AND (l.recalled_at IS NULL OR m.claimed_at IS NOT NULL)
      ORDER BY m.id DESC LIMIT 60`,
    [v.id],
  );
  return { from: MAIL_FROM, list: rows.map((r) => view(r)) };
}

async function lockMine(c: Queryable, v: Viewer, idParam: string): Promise<MailRow> {
  const id = int(idParam, 'письмо');
  const { rows } = await c.query<MailRow>(
    `SELECT ${MAIL_COLUMNS} FROM mail m JOIN mail_letters l ON l.id = m.letter_id
      WHERE m.id = $1 AND m.user_id = $2 AND m.deleted_at IS NULL FOR UPDATE OF m`,
    [id, v.id],
  );
  if (!rows[0]) throw notFound('Письмо не найдено');
  return rows[0];
}

export async function readMail(v: Viewer, idParam: string) {
  await ensureSchema();
  const id = int(idParam, 'письмо');
  await q('UPDATE mail SET read_at = now() WHERE id = $1 AND user_id = $2 AND read_at IS NULL', [id, v.id]);
  touch(v.id, 'me');
  return { ok: true };
}

/** Takes the gifts of one letter (and marks it read). Returns what was credited. */
export async function claimMail(v: Viewer, idParam: string) {
  await ensureSchema();
  const given = await tx(async (c) => {
    const r = await lockMine(c, v, idParam);
    return claimRow(c, v.id, r);
  });
  touch(v.id, 'me');
  return { given, mail: await myMail(v) };
}

/** «Забрать всё»: every letter with gifts still waiting, in one transaction. */
export async function claimAllMail(v: Viewer) {
  await ensureSchema();
  const given = await tx(async (c) => {
    const { rows } = await c.query<MailRow>(
      `SELECT ${MAIL_COLUMNS} FROM mail m JOIN mail_letters l ON l.id = m.letter_id
        WHERE m.user_id = $1 AND m.deleted_at IS NULL AND m.claimed_at IS NULL AND l.recalled_at IS NULL
          AND (l.expires_at IS NULL OR l.expires_at > now()) AND jsonb_array_length(l.gifts) > 0
        ORDER BY m.id LIMIT 30 FOR UPDATE OF m`,
      [v.id],
    );
    if (!rows.length) throw bad('nothing', 'Подарков в почте нет');
    const out: MailGift[] = [];
    for (const r of rows) out.push(...(await claimRow(c, v.id, r)));
    return out;
  });
  touch(v.id, 'me');
  return { given, mail: await myMail(v) };
}

/** A letter without gifts left to take can be removed from the list. */
export async function deleteMail(v: Viewer, idParam: string) {
  await ensureSchema();
  await tx(async (c) => {
    const r = await lockMine(c, v, idParam);
    const item = view(r);
    if (item.gifts.length && !item.claimed && !item.expired) throw bad('has_gifts', 'Сначала забери подарки');
    await c.query('UPDATE mail SET deleted_at = now(), read_at = coalesce(read_at, now()) WHERE id = $1', [r.mail_id]);
  });
  touch(v.id, 'me');
  return myMail(v);
}

async function claimRow(c: Queryable, userId: number, r: MailRow): Promise<MailGift[]> {
  const item = view(r);
  if (!item.gifts.length) throw bad('no_gifts', 'В этом письме нет подарков');
  if (item.claimed) throw bad('claimed', 'Подарки из этого письма уже забраны');
  if (item.expired) throw bad('expired', 'Срок подарков вышел');
  // Wagering is decided at sending time (owners may send «без отыгрыша»): stored on the letter as `noWager` per gift.
  for (const g of item.gifts) await credit(c, userId, g, r.id, num(r.author_id));
  await c.query('UPDATE mail SET claimed_at = now(), read_at = coalesce(read_at, now()) WHERE id = $1', [r.mail_id]);
  return item.gifts;
}

async function credit(c: Queryable, userId: number, g: MailGift & { noWager?: boolean }, letterId: string, authorId: number) {
  const demo = g.demo === true;
  const wager = !demo && g.noWager !== true;
  switch (g.kind) {
    case 'coins': {
      await addCoins(c, userId, g.amount, demo);
      if (demo) await c.query(`UPDATE users SET wallet_mode = 'demo' WHERE id = $1 AND balance - demo_balance <= 0`, [userId]);
      if (wager) await addWager(c, userId, g.amount, 'bonus');
      return;
    }
    case 'brainrot': {
      const b = (await c.query<{ id: string; price: string }>(`SELECT id, price FROM brainrots WHERE id = $1 AND status <> 'deleted' AND kind = 'brainrot'`, [g.ref])).rows[0];
      if (b) {
        await giveItems(c, userId, b.id, 'mail', g.amount, demo);
        if (wager) await addWager(c, userId, num(b.price) * g.amount, 'bonus');
      } else {
        // Deleted since the letter went out: its price then, in coins.
        const coins = Math.round((g.price ?? 0) * g.amount * 100) / 100;
        await addCoins(c, userId, coins, demo);
        if (wager) await addWager(c, userId, coins, 'bonus');
      }
      return;
    }
    case 'case': {
      const k = (await c.query<{ id: string }>('SELECT id FROM cases WHERE id = $1', [g.ref])).rows[0];
      if (k) {
        await c.query(
          `INSERT INTO case_keys (user_id, case_id, count, demo_count) VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id, case_id) DO UPDATE SET count = case_keys.count + EXCLUDED.count, demo_count = case_keys.demo_count + EXCLUDED.demo_count`,
          [userId, k.id, g.amount, demo ? g.amount : 0],
        );
      } else if (g.price) {
        const coins = Math.round(g.price * g.amount * 100) / 100;
        await addCoins(c, userId, coins, demo);
        if (wager) await addWager(c, userId, coins, 'bonus');
      }
      return;
    }
    case 'tickets':
      await c.query('UPDATE users SET tickets = tickets + $2 WHERE id = $1', [userId, Math.floor(g.amount)]);
      return;
    case 'mc':
      await addMediaCoins(c, userId, g.amount, 'mail', `mail:${letterId}`);
      return;
    case 'title':
      await c.query('INSERT INTO user_titles (user_id, title_id, granted_by) SELECT $1, id, $3 FROM titles WHERE id = $2 ON CONFLICT DO NOTHING', [userId, Number(g.ref), authorId]);
      return;
  }
}

// ---------- The admin ----------

type StoredGift = MailGift & { noWager?: boolean };

/** Checks the gifts the admin built and snapshots their names, pictures and prices. */
async function parseGifts(raw: unknown, noWager: boolean): Promise<StoredGift[]> {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw) || raw.length > MAIL_GIFTS_MAX) throw bad('invalid', `Подарков — до ${MAIL_GIFTS_MAX}`);
  const out: StoredGift[] = [];
  for (const item of raw) {
    const b = (item ?? {}) as Body;
    const kind = oneOf(b.kind, 'подарок', MAIL_GIFT_KINDS);
    const max = MAIL_GIFT_MAX[kind];
    const demo = b.demo === true && (kind === 'coins' || kind === 'brainrot' || kind === 'case');
    const extra = { ...(demo ? { demo } : {}), ...(noWager && !demo ? { noWager } : {}) };
    if (kind === 'coins') {
      const amount = money(b.amount, 'монеты', 0.01, max);
      out.push({ kind, amount, name: 'Монеты', ...extra });
    } else if (kind === 'tickets' || kind === 'mc') {
      const amount = kind === 'tickets' ? int(b.amount, 'тикеты', 1, max) : money(b.amount, 'медиа-койны', 0.01, max);
      out.push({ kind, amount, name: kind === 'tickets' ? 'Тикеты' : 'Медиа-койны' });
    } else if (kind === 'brainrot') {
      const amount = int(b.amount, 'количество', 1, max);
      const r = await one<{ id: string; name: string; image: string; price: string }>(
        `SELECT id, name, image, price FROM brainrots WHERE id = $1 AND status <> 'deleted' AND kind = 'brainrot'`,
        [str(b.ref, 'брейнрот', 1, 120)],
      );
      if (!r) throw notFound('Брейнрот не найден');
      out.push({ kind, amount, ref: r.id, name: r.name, image: r.image, price: num(r.price), ...extra });
    } else if (kind === 'case') {
      const amount = int(b.amount, 'количество', 1, max);
      const r = await one<{ id: string; name: string; image: string; price: string }>('SELECT id, name, image, price FROM cases WHERE id = $1', [str(b.ref, 'кейс', 1, 80)]);
      if (!r) throw notFound('Кейс не найден');
      out.push({ kind, amount, ref: r.id, name: r.name, image: r.image, price: num(r.price), ...extra });
    } else {
      const r = await one<{ id: string; name: string; icon: string }>('SELECT id, name, icon FROM titles WHERE id = $1', [int(b.ref, 'титул')]);
      if (!r) throw notFound('Титул не найден');
      if (out.some((g) => g.kind === 'title' && g.ref === String(r.id))) throw bad('invalid', 'Этот титул уже в письме');
      out.push({ kind, amount: 1, ref: String(r.id), name: r.name, image: r.icon });
    }
  }
  return out;
}

/** @usernames and IDs → user ids, in one query; the ones not found are named back. */
async function resolveList(raw: unknown): Promise<number[]> {
  const refs = (Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/[\s,;]+/) : [])
    .map((x) => String(x ?? '').trim().replace(/^@/, ''))
    .filter(Boolean);
  const unique = [...new Set(refs.map((r) => r.toLowerCase()))];
  if (!unique.length) throw bad('invalid', 'Укажи хотя бы одного игрока: @username или ID');
  if (unique.length > MAIL_LIST_MAX) throw bad('invalid', `В списке — до ${MAIL_LIST_MAX} игроков (больше — отправь всем)`);
  const bad_ = unique.filter((r) => !/^\d{3,15}$/.test(r) && !/^[a-z0-9_]{3,32}$/.test(r));
  if (bad_.length) throw bad('invalid', `Не похоже на @username или ID: ${bad_.slice(0, 5).join(', ')}`);
  const idRefs = unique.filter((r) => /^\d+$/.test(r)).map(Number);
  const names = unique.filter((r) => !/^\d+$/.test(r));
  const rows = await q<{ id: string; username_lc: string | null }>(
    'SELECT id, username_lc FROM users WHERE id = ANY($1::bigint[]) OR username_lc = ANY($2::text[])',
    [idRefs, names],
  );
  const foundIds = new Set(rows.map((r) => num(r.id)));
  const foundNames = new Set(rows.map((r) => r.username_lc));
  const missing = [...idRefs.filter((id) => !foundIds.has(id)).map(String), ...names.filter((n) => !foundNames.has(n)).map((n) => `@${n}`)];
  if (missing.length) throw notFound(`Ещё не заходили в приложение: ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? ` и ещё ${missing.length - 8}` : ''}`);
  return [...foundIds];
}

const giftSummary = (gifts: MailGift[]) => gifts.map(giftLine).join(', ');

/** The bot's line about a letter with gifts (never sent for a plain message). */
export function mailNotice(title: string, gifts: MailGift[]): Outgoing {
  return {
    html:
      `📬 <b>Тебе письмо от ${MAIL_FROM.name}!</b>\n«${escapeHtml(title)}»\n\n` +
      `🎁 В почте подарок: <b>${escapeHtml(giftSummary(gifts))}</b>\nЗабери его в приложении — раздел «Почта».`,
    button: { text: '📬 Открыть почту', open: 'mail' },
  };
}

export async function sendMail(admin: Viewer, body: Body) {
  await ensureSchema();
  const target = oneOf(body.target, 'кому', ['one', 'list', 'all'] as const);
  const title = str(body.title, 'заголовок', 1, MAIL_TITLE_MAX);
  const text = typeof body.body === 'string' ? body.body.trim().slice(0, MAIL_BODY_MAX + 1) : '';
  if (text.length > MAIL_BODY_MAX) throw bad('too_long', `Текст — до ${MAIL_BODY_MAX} символов`);
  if (body.noWager === true && !admin.isOwner) throw forbidden('«Без отыгрыша» отправляет только владелец');
  const gifts = await parseGifts(body.gifts, body.noWager === true);
  if (!text && !gifts.length) throw bad('empty', 'Напиши текст или добавь подарок');
  // A gift to every player is the house's money times thousands: owners only (a plain letter to everyone is fine).
  if (target === 'all' && gifts.length && !admin.isOwner) throw forbidden('Подарки всем отправляют только владельцы');
  const days = body.expiresDays === undefined || body.expiresDays === null || body.expiresDays === '' ? null : int(body.expiresDays, 'срок', 1, MAIL_EXPIRE_DAYS_MAX);
  const userIds = target === 'all' ? null : target === 'one' ? await resolveList([body.user]) : await resolveList(body.users);

  const result = await tx(async (c) => {
    const { rows } = await c.query<{ id: string }>(
      `INSERT INTO mail_letters (author_id, title, body, gifts, target, expires_at)
       VALUES ($1, $2, $3, $4::jsonb, $5, CASE WHEN $6::int IS NULL THEN NULL ELSE now() + make_interval(days => $6::int) END) RETURNING id`,
      [admin.id, title, text, JSON.stringify(gifts), target, days],
    );
    const letterId = rows[0]!.id;
    const notify = gifts.length > 0 && target !== 'all';
    const inserted = await c.query(
      userIds === null
        ? `INSERT INTO mail (letter_id, user_id) SELECT $1, id FROM users ON CONFLICT DO NOTHING`
        : `INSERT INTO mail (letter_id, user_id, notify_pending) SELECT $1, unnest($2::bigint[]), $3 ON CONFLICT DO NOTHING`,
      userIds === null ? [letterId] : [letterId, userIds, notify],
    );
    const recipients = inserted.rowCount ?? 0;
    await c.query('UPDATE mail_letters SET recipients = $2 WHERE id = $1', [letterId, recipients]);
    if (target === 'all' && gifts.length) {
      const id = await queueBroadcast(c, admin.id, 'mail', mailNotice(title, gifts), false);
      await c.query('UPDATE mail_letters SET broadcast_id = $2 WHERE id = $1', [letterId, id]);
    }
    await c.query('INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, $3, $4::jsonb)', [
      admin.id,
      'mail_send',
      userIds?.length === 1 ? userIds[0] : null,
      JSON.stringify({ letter: num(letterId), target, recipients, title: title.slice(0, 80), gifts: giftSummary(gifts).slice(0, 300), noWager: body.noWager === true || undefined }),
    ]);
    return { letterId: num(letterId), recipients };
  });
  if (userIds) for (const id of userIds.slice(0, 50)) touch(id, 'me');
  await afterResponse(async () => {
    if (target === 'all' && gifts.length) await kickBroadcast();
    else if (gifts.length) await sendMailNotices(20);
  });
  return { ...result, letters: await adminLetters() };
}

/** Sends the pending «подарок в почте» notices of list letters (after the request, then the tick). */
export async function sendMailNotices(budget: number, deadline = Date.now() + 15_000): Promise<number> {
  await ensureSchema();
  return sendNotices<{ id: string; title: string; gifts: MailGift[] }>(
    (limit) =>
      q(
        `WITH x AS (
           SELECT m.id FROM mail m JOIN users u ON u.id = m.user_id
            WHERE m.notify_pending AND u.bot_blocked_at IS NULL ORDER BY m.id LIMIT $1 FOR UPDATE OF m SKIP LOCKED)
         UPDATE mail m SET notify_pending = false FROM x, mail_letters l
          WHERE m.id = x.id AND l.id = m.letter_id
         RETURNING m.user_id AS id, l.title, l.gifts`,
        [limit],
      ),
    (r) => mailNotice(r.title, r.gifts),
    budget,
    deadline,
  );
}

export async function adminLetters() {
  await ensureSchema();
  const rows = await q<LetterRow & { target: string; recipients: number; author_id: string; read: string; claimed: string }>(
    `SELECT l.*, (SELECT count(*) FROM mail m WHERE m.letter_id = l.id AND m.read_at IS NOT NULL) AS read,
            (SELECT count(*) FROM mail m WHERE m.letter_id = l.id AND m.claimed_at IS NOT NULL) AS claimed
       FROM mail_letters l ORDER BY l.id DESC LIMIT 30`,
  );
  return rows.map((r) => ({
    id: num(r.id),
    title: r.title,
    body: r.body,
    gifts: r.gifts,
    target: r.target,
    recipients: r.recipients,
    read: num(r.read),
    claimed: num(r.claimed),
    at: ms(r.created_at),
    expiresAt: ms(r.expires_at),
    recalledAt: ms(r.recalled_at),
    authorId: num(r.author_id),
  }));
}

/** «Отозвать»: gifts not taken yet can no longer be taken; a letter without gifts disappears from every mailbox. */
export async function recallLetter(admin: Viewer, idParam: string) {
  await ensureSchema();
  const id = int(idParam, 'письмо');
  const letter = await one<{ author_id: string }>('SELECT author_id FROM mail_letters WHERE id = $1 AND recalled_at IS NULL', [id]);
  if (!letter) throw notFound('Письмо уже отозвано');
  if (num(letter.author_id) !== admin.id && !admin.isOwner) throw forbidden('Отозвать чужое письмо может только владелец');
  await tx(async (c) => {
    await c.query('UPDATE mail_letters SET recalled_at = now() WHERE id = $1', [id]);
    await c.query('UPDATE mail SET notify_pending = false WHERE letter_id = $1', [id]);
    await c.query(`UPDATE broadcasts SET finished_at = now() WHERE finished_at IS NULL AND id = (SELECT broadcast_id FROM mail_letters WHERE id = $1)`, [id]);
    await c.query('INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, NULL, $3::jsonb)', [admin.id, 'mail_recall', JSON.stringify({ letter: id })]);
  });
  return adminLetters();
}

/** The newest letter to everyone (its id): rides with the catalog, so open apps refetch their mailbox at once. */
export async function latestLetterToAll(): Promise<number | null> {
  try {
    const r = await one<{ id: string | null }>(`SELECT max(id) AS id FROM mail_letters WHERE target = 'all'`);
    return r?.id ? num(r.id) : null;
  } catch {
    return null;
  }
}
