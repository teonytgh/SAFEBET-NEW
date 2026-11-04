import { createPromo } from './admin';
import { assertActive, type Viewer } from './auth';
import { ensureSchema } from './autoMigrate';
import { num, one, q, tx } from './db';
import { OWNER_IDS, isOwnerId } from './env';
import { bad, forbidden, notFound } from './errors';
import { botApi, escapeHtml, notify } from './telegram';
import { int, oneOf, str } from './validate';

/**
 * A media partner asks for a promo code paid by the project (2026-11-04, the owner: «в медийке заявка о создании
 * промокода: название, сколько активаций, на что — монеты/брейнрот; я чекаю в боте, одобряю или отклоняю»).
 * The request goes to the owners in the bot with ✅/❌ buttons (`mp:<id>:a|r`) and to the admin panel; an approved one
 * becomes an ordinary promo code (createPromo), and the media gets a message either way.
 */

interface CallbackQuery {
  id: string;
  from: { id: number };
  data?: string;
  message?: { message_id: number; chat: { id: number } };
}

interface RequestRow {
  id: string;
  user_id: string;
  code: string;
  max_uses: number;
  reward_type: 'coins' | 'brainrot';
  reward_amount: number;
  brainrot_id: string | null;
  note: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

const rewardText = async (r: Pick<RequestRow, 'reward_type' | 'reward_amount' | 'brainrot_id'>) => {
  if (r.reward_type === 'coins') return `${r.reward_amount} B`;
  const b = r.brainrot_id ? await one<{ name: string; price: string }>('SELECT name, price FROM brainrots WHERE id = $1', [r.brainrot_id]) : undefined;
  return `${b?.name ?? r.brainrot_id}${r.reward_amount > 1 ? ` ×${r.reward_amount}` : ''}${b ? ` (≈${num(b.price) * r.reward_amount} B)` : ''}`;
};

export async function requestMediaPromo(v: Viewer, body: Record<string, unknown>) {
  assertActive(v);
  await ensureSchema();
  const u = await one<{ media_platform: string | null; first_name: string; last_name: string | null; username: string | null }>(
    'SELECT media_platform, first_name, last_name, username FROM users WHERE id = $1',
    [v.id],
  );
  if (!u?.media_platform) throw forbidden('Это доступно только медиа-партнёрам');
  const code = str(body.code, 'название', 2, 40).trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}\p{N} _\-!.]+$/u.test(code)) throw bad('invalid', 'Название: буквы, цифры, пробел, - _ ! .');
  const maxUses = int(body.maxUses, 'активации', 1, 10_000);
  const type = oneOf(body.rewardType, 'награда', ['coins', 'brainrot'] as const);
  const amount = int(body.amount, 'количество', 1, type === 'coins' ? 100_000 : 100);
  let brainrotId: string | null = null;
  if (type === 'brainrot') {
    const b = await one<{ id: string }>(`SELECT id FROM brainrots WHERE id = $1 AND kind = 'brainrot' AND status <> 'deleted'`, [str(body.brainrotId, 'брейнрот', 1, 80)]);
    if (!b) throw notFound('Брейнрот не найден');
    brainrotId = b.id;
  }
  const note = typeof body.note === 'string' ? body.note.trim().slice(0, 300) || null : null;
  const open = await one<{ n: string }>(`SELECT count(*) AS n FROM media_promo_requests WHERE user_id = $1 AND status = 'pending'`, [v.id]);
  if (num(open?.n) >= 3) throw bad('too_many', 'Не больше 3 заявок на проверке одновременно');
  const row = await one<RequestRow>(
    `INSERT INTO media_promo_requests (user_id, code, max_uses, reward_type, reward_amount, brainrot_id, note) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [v.id, code, maxUses, type, amount, brainrotId, note],
  );
  const reward = await rewardText(row!);
  const who = [u.first_name, u.last_name].filter(Boolean).join(' ') + (u.username ? ` (@${u.username})` : '');
  const text =
    `🎟 <b>Заявка на промокод #${row!.id}</b> от медиа ${escapeHtml(who)}\n` +
    `Код: <code>${escapeHtml(code)}</code>\nАктиваций: ${maxUses}\nНаграда за активацию: ${escapeHtml(reward)}\n` +
    (note ? `Комментарий: ${escapeHtml(note)}\n` : '') +
    `Всего проект отдаст до: ${type === 'coins' ? `${amount * maxUses} B` : `${maxUses} × награда`}`;
  await Promise.all(
    OWNER_IDS.map((id) =>
      botApi('sendMessage', {
        chat_id: id,
        text,
        parse_mode: 'HTML',
        reply_markup: { inline_keyboard: [[{ text: '✅ Одобрить', callback_data: `mp:${row!.id}:a` }, { text: '❌ Отклонить', callback_data: `mp:${row!.id}:r` }]] },
      }).catch(() => null),
    ),
  );
  return { id: num(row!.id) };
}

export async function myPromoRequests(userId: number) {
  const rows = await q<RequestRow>('SELECT * FROM media_promo_requests WHERE user_id = $1 ORDER BY id DESC LIMIT 20', [userId]).catch(() => [] as RequestRow[]);
  return rows.map((r) => ({ id: num(r.id), code: r.code, maxUses: r.max_uses, rewardType: r.reward_type, amount: r.reward_amount, brainrotId: r.brainrot_id, status: r.status, at: Date.parse(r.created_at) }));
}

/** Approve (create the promo code) or reject; one decision per request. */
export async function decideMediaPromo(adminId: number, id: number, approve: boolean): Promise<string> {
  const r = await one<RequestRow>('SELECT * FROM media_promo_requests WHERE id = $1', [id]);
  if (!r) throw notFound('Заявка не найдена');
  if (r.status !== 'pending') throw bad('decided', r.status === 'approved' ? 'Уже одобрена' : 'Уже отклонена');
  const uid = num(r.user_id);
  if (approve) {
    const admin: Viewer = { id: adminId, isOwner: true, isAdmin: true, frozen: null, maintenance: { enabled: false, message: '' }, termsOk: true };
    const promo = await createPromo(admin, { code: r.code, maxUses: r.max_uses, rewardType: r.reward_type, amount: r.reward_amount, brainrotId: r.brainrot_id ?? undefined });
    const done = await q(`UPDATE media_promo_requests SET status = 'approved', promo_id = $2, decided_by = $3, decided_at = now() WHERE id = $1 AND status = 'pending' RETURNING id`, [id, promo.id, adminId]);
    if (!done.length) throw bad('decided', 'Уже рассмотрена');
    await notify(uid, `✅ Промокод <code>${escapeHtml(r.code)}</code> одобрен и уже работает: ${r.max_uses} активаций, награда — ${escapeHtml(await rewardText(r))}. Публикуй!`);
    return `Промокод ${r.code} создан`;
  }
  await tx((c) => c.query(`UPDATE media_promo_requests SET status = 'rejected', decided_by = $2, decided_at = now() WHERE id = $1 AND status = 'pending'`, [id, adminId]));
  await notify(uid, `❌ Заявка на промокод <code>${escapeHtml(r.code)}</code> отклонена. Напиши в чат персонала, если нужно обсудить.`);
  return 'Заявка отклонена';
}

/** The bot's ✅/❌ under a request (owners only). */
export async function handleMediaPromoCallback(cq: CallbackQuery) {
  const answer = (text: string, alert = false) => ({ method: 'answerCallbackQuery', callback_query_id: cq.id, text, show_alert: alert });
  const m = /^mp:(\d{1,18}):([ar])$/.exec(cq.data ?? '');
  if (!m) return answer('Кнопка устарела');
  if (!isOwnerId(cq.from.id)) return answer('Только владелец', true);
  try {
    const text = await decideMediaPromo(cq.from.id, Number(m[1]), m[2] === 'a');
    if (cq.message) await botApi('editMessageReplyMarkup', { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: [] } }).catch(() => null);
    return answer(text, true);
  } catch (e) {
    return answer(e instanceof Error ? e.message : 'Ошибка', true);
  }
}

// ---------- Admin panel ----------

export async function adminPromoRequests(v: Viewer) {
  if (!v.isOwner) throw forbidden('Только владелец');
  await ensureSchema();
  const rows = await q<RequestRow & { first_name: string; last_name: string | null; username: string | null }>(
    `SELECT r.*, u.first_name, u.last_name, u.username FROM media_promo_requests r JOIN users u ON u.id = r.user_id ORDER BY (r.status = 'pending') DESC, r.id DESC LIMIT 60`,
  );
  return rows.map((r) => ({
    id: num(r.id),
    who: [r.first_name, r.last_name].filter(Boolean).join(' ') + (r.username ? ` (@${r.username})` : ''),
    code: r.code,
    maxUses: r.max_uses,
    rewardType: r.reward_type,
    amount: r.reward_amount,
    brainrotId: r.brainrot_id,
    note: r.note,
    status: r.status,
    at: Date.parse(r.created_at),
  }));
}

export async function adminPromoRequestAction(v: Viewer, idParam: string, body: Record<string, unknown>) {
  if (!v.isOwner) throw forbidden('Только владелец');
  const action = oneOf(body.action, 'действие', ['approve', 'reject'] as const);
  return { message: await decideMediaPromo(v.id, int(idParam, 'заявка'), action === 'approve') };
}
