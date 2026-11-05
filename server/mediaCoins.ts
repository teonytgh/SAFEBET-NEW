import { assertActive, type Viewer } from './auth';
import { ensureSchema } from './autoMigrate';
import { num, one, q, tx, type Queryable } from './db';
import { addCoins, addItemWager, addWager, giveItems } from './economy';
import { bad, forbidden, notFound } from './errors';
import { setSetting } from './settings';
import { notStaff } from './staff';
import { notify } from './telegram';
import { int, money, str } from './validate';
import { MC_CASHOUT_MIN, MC_LOSS_SHARE, MC_PER_ACTIVE_FRIEND, MC_RATE, isMskSaturday, mskDay, nextMskSaturday, type MerchantItem } from '../shared/mediaCoins';
import { round2 } from '../shared/money';

/**
 * Media coins and the Media Merchant (shared/mediaCoins.ts). Every change goes through `addMediaCoins` and lands in
 * `media_coin_log`; the balance can never go below zero (a CHECK on users.media_coins).
 */
export async function addMediaCoins(c: Queryable, userId: number, amount: number, reason: string, ref: string | null = null, adminId: number | null = null) {
  const a = round2(amount);
  if (a === 0) return;
  const { rowCount } = await c.query('UPDATE users SET media_coins = media_coins + $2 WHERE id = $1 AND media_coins + $2 >= 0', [userId, a]);
  if (!rowCount) throw bad('no_mc', 'Не хватает медиа-койнов');
  await c.query('INSERT INTO media_coin_log (user_id, amount, reason, ref, admin_id) VALUES ($1, $2, $3, $4, $5)', [userId, a, reason, ref, adminId]);
}

/**
 * The referral piggy bank: a friend who came by a media partner's link or code makes a first deposit ≥ REF_DEPOSIT_MIN
 * → +5 MC to that partner, once per friend. Called from `markActiveReferral` inside the deposit's transaction.
 */
export async function piggyFriend(c: Queryable, referrerId: number, friendId: number) {
  const { rows } = await c.query<{ media: boolean }>(`SELECT media_platform IS NOT NULL AS media FROM users WHERE id = $1`, [referrerId]);
  if (!rows[0]?.media) return;
  const ins = await c.query(
    `INSERT INTO media_coin_log (user_id, amount, reason, ref) VALUES ($1, $2, 'friend', $3)
     ON CONFLICT (user_id, ref) WHERE reason = 'friend' DO NOTHING`,
    [referrerId, MC_PER_ACTIVE_FRIEND, String(friendId)],
  );
  if (ins.rowCount) await c.query('UPDATE users SET media_coins = media_coins + $2 WHERE id = $1', [referrerId, MC_PER_ACTIVE_FRIEND]);
}

async function mediaRow(userId: number) {
  await ensureSchema();
  const u = await one<{ media_platform: string | null; media_coins: string }>('SELECT media_platform, media_coins FROM users WHERE id = $1', [userId]);
  if (!u?.media_platform) throw forbidden('Это доступно только медиа-партнёрам');
  return { platform: u.media_platform, coins: num(u.media_coins) };
}

export const mediaChatLink = async () => {
  const row = await one<{ value: unknown }>(`SELECT value FROM settings WHERE key = 'media_chat'`).catch(() => undefined);
  return typeof row?.value === 'string' && row.value ? row.value : null;
};

/** The MC part of the media panel. */
export async function mediaCoinsInfo(userId: number) {
  const [u, log, cashed, piggy, hidden] = await Promise.all([
    one<{ media_coins: string }>('SELECT media_coins FROM users WHERE id = $1', [userId]),
    q<{ amount: string; reason: string; ref: string | null; created_at: string }>(
      'SELECT amount, reason, ref, created_at FROM media_coin_log WHERE user_id = $1 ORDER BY id DESC LIMIT 30',
      [userId],
    ),
    one<{ n: string }>(`SELECT count(*) AS n FROM media_coin_log WHERE user_id = $1 AND reason = 'cashout' AND ref = $2`, [userId, mskDay()]),
    // The piggy bank: friends' first deposits (+5 MC each) and the share of what they lost (MC_LOSS_SHARE).
    one<{ n: string; mc: string; loss: string }>(
      `SELECT count(*) FILTER (WHERE reason = 'friend') AS n, coalesce(sum(amount) FILTER (WHERE reason = 'friend'), 0) AS mc,
              coalesce(sum(amount) FILTER (WHERE reason = 'loss'), 0) AS loss
       FROM media_coin_log WHERE user_id = $1 AND reason IN ('friend', 'loss')`,
      [userId],
    ),
    merchantHidden(),
  ]);
  return {
    balance: num(u?.media_coins),
    rate: MC_RATE,
    cashoutMin: MC_CASHOUT_MIN,
    saturday: isMskSaturday(),
    cashedToday: num(cashed?.n) > 0,
    nextSaturday: nextMskSaturday(),
    perFriend: MC_PER_ACTIVE_FRIEND,
    piggy: { friends: num(piggy?.n), mc: round2(num(piggy?.mc) + num(piggy?.loss)), fromLosses: num(piggy?.loss), lossShare: MC_LOSS_SHARE },
    merchantHidden: hidden,
    log: log.map((l) => ({ amount: num(l.amount), reason: l.reason, at: Date.parse(l.created_at) })),
    chat: await mediaChatLink(),
  };
}

/** Saturday (MSK): all MC → coins at MC_RATE, once per Saturday; a free credit, so wagered like every bonus. */
export async function cashoutMediaCoins(v: Viewer) {
  assertActive(v);
  await mediaRow(v.id);
  if (!isMskSaturday()) throw bad('not_saturday', 'Медиа-койны выводятся по субботам (МСК)');
  return tx(async (c) => {
    const { rows } = await c.query<{ media_coins: string }>('SELECT media_coins FROM users WHERE id = $1 FOR UPDATE', [v.id]);
    const mc = num(rows[0]?.media_coins);
    if (mc < MC_CASHOUT_MIN) throw bad('too_little', `Вывод от ${MC_CASHOUT_MIN} медиа-койнов`);
    const done = await c.query(`SELECT 1 FROM media_coin_log WHERE user_id = $1 AND reason = 'cashout' AND ref = $2`, [v.id, mskDay()]);
    if (done.rowCount) throw bad('already', 'В эту субботу вывод уже был');
    await addMediaCoins(c, v.id, -mc, 'cashout', mskDay());
    const coins = round2(mc * MC_RATE);
    await addCoins(c, v.id, coins);
    await addWager(c, v.id, coins, 'bonus');
    return { mc, coins };
  });
}

// ---------- Media Merchant ----------

const ITEMS_SQL = `SELECT m.id, m.brainrot_id, m.price, m.stock, m.sold, m.active, m.sort, b.name, b.image, b.price AS value
  FROM media_merchant m JOIN brainrots b ON b.id = m.brainrot_id`;
type ItemRow = { id: string; brainrot_id: string; price: string; stock: number | null; sold: number; active: boolean; sort: number; name: string; image: string; value: string };
const itemView = (r: ItemRow): MerchantItem & { active: boolean } => ({
  id: num(r.id),
  brainrotId: r.brainrot_id,
  name: r.name,
  image: r.image,
  price: num(r.price),
  value: num(r.value),
  stock: r.stock,
  sold: r.sold,
  active: r.active,
});

export async function merchantHidden(): Promise<boolean> {
  const row = await one<{ value: unknown }>(`SELECT value FROM settings WHERE key = 'merchant_hidden'`).catch(() => undefined);
  return row?.value === true;
}

export async function merchantItems(v: Viewer) {
  await mediaRow(v.id);
  if ((await merchantHidden()) && !v.isOwner) return [];
  return (await q<ItemRow>(`${ITEMS_SQL} WHERE m.active ORDER BY m.sort, m.id`)).map(itemView);
}

/** A real brainrot for MC; the stock (if limited) can't be oversold — the item row is locked. */
export async function buyMerchant(v: Viewer, body: Record<string, unknown>) {
  assertActive(v);
  await mediaRow(v.id);
  const id = int(body.itemId, 'товар');
  if (await merchantHidden()) throw bad('merchant_closed', 'Мерчант сейчас закрыт');
  return tx(async (c) => {
    const { rows } = await c.query<ItemRow>(`${ITEMS_SQL} WHERE m.id = $1 FOR UPDATE OF m`, [id]);
    const it = rows[0];
    if (!it || !it.active) throw notFound('Этого товара больше нет');
    if (it.stock !== null && it.sold >= it.stock) throw bad('sold_out', 'Распродано');
    await addMediaCoins(c, v.id, -num(it.price), 'buy', String(id));
    await c.query('UPDATE media_merchant SET sold = sold + 1 WHERE id = $1', [id]);
    await c.query('INSERT INTO media_purchases (user_id, item_id, brainrot_id, price) VALUES ($1, $2, $3, $4)', [v.id, id, it.brainrot_id, it.price]);
    await giveItems(c, v.id, it.brainrot_id, 'media_merchant');
    await addItemWager(c, v.id, it.brainrot_id);
    return { name: it.name, price: num(it.price) };
  });
}

// ---------- Owner tools ----------

const ownerOnly = (v: Viewer) => {
  if (!v.isOwner) throw forbidden('Только владелец');
};
const log = (c: Queryable, admin: Viewer, action: string, target: number | null, details: unknown) =>
  c.query('INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, $3, $4::jsonb)', [admin.id, action, target, JSON.stringify(details)]);

export async function adminMerchant(v: Viewer) {
  await ensureSchema();
  ownerOnly(v);
  return (await q<ItemRow>(`${ITEMS_SQL} ORDER BY m.active DESC, m.sort, m.id`)).map(itemView);
}

export async function adminMerchantSave(v: Viewer, body: Record<string, unknown>) {
  ownerOnly(v);
  await ensureSchema();
  const price = money(body.price, 'цена', 1, 10_000_000);
  const stock = body.stock === null || body.stock === '' || body.stock === undefined ? null : int(body.stock, 'количество', 0, 1_000_000);
  return tx(async (c) => {
    if (body.id !== undefined && body.id !== null) {
      const id = int(body.id, 'товар');
      const active = body.active !== false;
      const r = await c.query('UPDATE media_merchant SET price = $2, stock = $3, active = $4, sort = coalesce($5, sort) WHERE id = $1', [id, price, stock, active, body.sort === undefined ? null : int(body.sort, 'порядок', -1000, 1000)]);
      if (!r.rowCount) throw notFound('Товар не найден');
      await log(c, v, 'merchant_edit', null, { id, price, stock, active });
      return { id };
    }
    const b = await c.query<{ id: string }>(`SELECT id FROM brainrots WHERE id = $1 AND kind = 'brainrot' AND status <> 'deleted'`, [str(body.brainrotId, 'брейнрот', 1, 80)]);
    if (!b.rows[0]) throw notFound('Брейнрот не найден');
    const { rows } = await c.query<{ id: string }>('INSERT INTO media_merchant (brainrot_id, price, stock) VALUES ($1, $2, $3) RETURNING id', [b.rows[0].id, price, stock]);
    await log(c, v, 'merchant_add', null, { id: num(rows[0]!.id), brainrotId: b.rows[0].id, price, stock });
    return { id: num(rows[0]!.id) };
  });
}

export async function adminMerchantRemove(v: Viewer, idParam: string) {
  ownerOnly(v);
  const id = int(idParam, 'товар');
  await tx(async (c) => {
    // Bought items keep their history: the row is switched off, not deleted.
    await c.query('UPDATE media_merchant SET active = false WHERE id = $1', [id]);
    await log(c, v, 'merchant_remove', null, { id });
  });
  return { ok: true };
}

/** Owner: close / open the merchant for every media (the stock stays as it is). */
export async function adminMerchantHide(v: Viewer, body: Record<string, unknown>) {
  ownerOnly(v);
  const hidden = body.hidden === true;
  await tx(async (c) => {
    await setSetting(c, 'merchant_hidden', hidden);
    await log(c, v, 'merchant_hide', null, { hidden });
  });
  return { hidden };
}

/** Owner: named snapshots of the merchant's stock (brainrot, price, how many left). */
export async function adminMerchantConfigs(v: Viewer) {
  ownerOnly(v);
  await ensureSchema();
  const rows = await q<{ id: string; name: string; items: unknown[]; created_at: string }>('SELECT id, name, items, created_at FROM media_merchant_configs ORDER BY id DESC LIMIT 50');
  return { hidden: await merchantHidden(), configs: rows.map((r) => ({ id: num(r.id), name: r.name, count: Array.isArray(r.items) ? r.items.length : 0, at: Date.parse(r.created_at) })) };
}

export async function adminMerchantConfigSave(v: Viewer, body: Record<string, unknown>) {
  ownerOnly(v);
  const name = str(body.name, 'название', 1, 60).trim();
  return tx(async (c) => {
    const { rows: items } = await c.query<{ brainrot_id: string; price: string; stock: number | null; sold: number; sort: number }>(
      'SELECT brainrot_id, price, stock, sold, sort FROM media_merchant WHERE active ORDER BY sort, id',
    );
    const saved = items.map((i) => ({ brainrotId: i.brainrot_id, price: num(i.price), left: i.stock === null ? null : Math.max(0, i.stock - i.sold), sort: i.sort }));
    const { rows } = await c.query<{ id: string }>('INSERT INTO media_merchant_configs (name, items, created_by) VALUES ($1, $2::jsonb, $3) RETURNING id', [name, JSON.stringify(saved), v.id]);
    await log(c, v, 'merchant_config_save', null, { name, count: saved.length });
    return { id: num(rows[0]!.id), count: saved.length };
  });
}

/** Loads a config: the current stock is switched off (its sales history stays) and the saved one goes on sale. */
export async function adminMerchantConfigLoad(v: Viewer, idParam: string) {
  ownerOnly(v);
  const id = int(idParam, 'конфиг');
  return tx(async (c) => {
    const { rows } = await c.query<{ name: string; items: { brainrotId: string; price: number; left: number | null; sort?: number }[] }>('SELECT name, items FROM media_merchant_configs WHERE id = $1', [id]);
    if (!rows[0]) throw notFound('Конфиг не найден');
    await c.query('UPDATE media_merchant SET active = false WHERE active');
    let loaded = 0;
    for (const it of rows[0].items) {
      const ok = await c.query(
        `INSERT INTO media_merchant (brainrot_id, price, stock, sort) SELECT id, $2, $3, $4 FROM brainrots WHERE id = $1 AND kind = 'brainrot' AND status <> 'deleted'`,
        [it.brainrotId, it.price, it.left, it.sort ?? 0],
      );
      loaded += ok.rowCount ?? 0;
    }
    await log(c, v, 'merchant_config_load', null, { id, name: rows[0].name, loaded });
    return { loaded, skipped: rows[0].items.length - loaded };
  });
}

export async function adminMerchantConfigDelete(v: Viewer, idParam: string) {
  ownerOnly(v);
  const id = int(idParam, 'конфиг');
  await tx(async (c) => {
    await c.query('DELETE FROM media_merchant_configs WHERE id = $1', [id]);
    await log(c, v, 'merchant_config_delete', null, { id });
  });
  return { ok: true };
}

/** Owner: give (or take, negative) MC, or reset a media's MC to zero. */
export async function adminMediaCoins(v: Viewer, idParam: string, body: Record<string, unknown>) {
  ownerOnly(v);
  await ensureSchema();
  const id = int(idParam, 'игрок');
  const reset = body.reset === true;
  const r = await tx(async (c) => {
    const { rows } = await c.query<{ media_coins: string; media_platform: string | null }>('SELECT media_coins, media_platform FROM users WHERE id = $1 FOR UPDATE', [id]);
    if (!rows[0]) throw notFound('Игрок не найден');
    if (!rows[0].media_platform) throw bad('not_media', 'Это не медиа-партнёр');
    const now = num(rows[0].media_coins);
    const delta = reset ? -now : round2(Number(body.amount));
    if (!Number.isFinite(delta) || (!reset && (delta === 0 || Math.abs(delta) > 1_000_000))) throw bad('invalid', 'Сумма от −1 000 000 до 1 000 000');
    await addMediaCoins(c, id, delta, reset ? 'admin_reset' : 'admin_give', null, v.id);
    await log(c, v, reset ? 'media_coins_reset' : 'media_coins_give', id, { amount: delta });
    return { balance: round2(now + delta), delta };
  });
  if (r.delta > 0) await notify(id, `🎬 Тебе начислено <b>${r.delta} медиа-койнов</b>. Баланс: ${r.balance} MC.`).catch(() => undefined);
  return r;
}

export async function adminSetMediaChat(v: Viewer, body: Record<string, unknown>) {
  ownerOnly(v);
  const url = str(body.url ?? '', 'ссылка', 0, 200).trim();
  if (url && !/^https:\/\/t\.me\/\S+$/.test(url)) throw bad('invalid', 'Нужна ссылка вида https://t.me/…');
  await tx(async (c) => {
    await setSetting(c, 'media_chat', url);
    await log(c, v, 'media_chat', null, { url });
  });
  return { url: url || null };
}

/** Media list for the admin: MC balance, friends with a deposit and what those friends deposited. */
export async function mediaCoinBalances() {
  await ensureSchema();
  const rows = await q<{ id: string; media_coins: string; active: string; deposits: string }>(
    `SELECT u.id, u.media_coins,
       (SELECT count(*) FROM users f WHERE f.referred_by = u.id AND f.ref_bonus_paid) AS active,
       (SELECT coalesce(sum(p.credited), 0) FROM star_payments p JOIN users f ON f.id = p.user_id WHERE f.referred_by = u.id)
         + (SELECT coalesce(sum(d.credited), 0) FROM item_deposits d JOIN users f ON f.id = d.user_id WHERE f.referred_by = u.id AND d.status = 'credited') AS deposits
     FROM users u WHERE u.media_platform IS NOT NULL`,
  );
  return Object.fromEntries(rows.map((r) => [num(r.id), { mc: num(r.media_coins), active: num(r.active), deposits: num(r.deposits) }]));
}


/**
 * The tick, once per MSK day: every media partner gets MC_LOSS_SHARE of the net loss of their friends (players bound to
 * them) in cases and battles the day before — real stakes only, staff excluded. One set-based statement; the unique
 * (user_id, ref) WHERE reason = 'loss' index and the `media_loss_day` setting make it once per day.
 */
export async function payMediaLossShare(now = Date.now()): Promise<number> {
  const day = mskDay(now - 86_400_000);
  const done = await one<{ v: string }>(`SELECT value #>> '{}' AS v FROM settings WHERE key = 'media_loss_day'`);
  if (done?.v === day) return 0;
  return tx(async (c) => {
    const r = await c.query(
      `WITH loss AS (
         SELECT u.referred_by AS partner, sum(d.stake_value - d.payout_value) AS net
         FROM drops d
         JOIN users u ON u.id = d.user_id
         JOIN users p ON p.id = u.referred_by AND p.media_platform IS NOT NULL
         WHERE d.game IN ('case', 'battle') AND NOT d.demo
           AND d.created_at >= ($1::date)::timestamp AT TIME ZONE 'Europe/Moscow'
           AND d.created_at < ($1::date + 1)::timestamp AT TIME ZONE 'Europe/Moscow'
           AND ${notStaff('d.user_id')}
         GROUP BY u.referred_by
       ),
       pay AS (
         INSERT INTO media_coin_log (user_id, amount, reason, ref)
         SELECT partner, round(net * $2, 2), 'loss', $1 FROM loss WHERE round(net * $2, 2) > 0
         ON CONFLICT (user_id, ref) WHERE reason = 'loss' DO NOTHING
         RETURNING user_id, amount
       )
       UPDATE users u SET media_coins = media_coins + pay.amount FROM pay WHERE u.id = pay.user_id`,
      [day, MC_LOSS_SHARE],
    );
    await setSetting(c, 'media_loss_day', day);
    return r.rowCount ?? 0;
  });
}
