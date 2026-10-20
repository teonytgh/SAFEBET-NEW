import { randomInt } from 'node:crypto';
import { HOUSE_GAMES, REF_CODE_COOLDOWN_MS, REF_DEPOSIT_MIN, REF_LEVELS, lastPayoutMoment, nextPayoutMoment, refLevel } from '../shared/bonuses';
import { round2 } from '../shared/money';
import { assertActive, type Viewer } from './auth';
import { db, ms, num, one, q, tx, type Queryable } from './db';
import { spendCoins } from './economy';
import { bad, notFound } from './errors';
import { touch } from './live';
import { setSetting } from './settings';
import { botApi, escapeHtml } from './telegram';
import { displayName } from './users';
import { int, str, type Body } from './validate';

/**
 * Referral programme: personal codes and links, binding new players, weekly RevShare, the first-deposit bonus
 * and players' own promo codes.
 */

export const BOT_LINK = 'https://t.me/brainzonebot';
export const refLink = (code: string) => `${BOT_LINK}?start=r-${code}`;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const REFERRAL_CASE = 'referral';

const newCode = (n: number) => Array.from({ length: n }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');

/** Every player gets a code the first time they need one. */
export async function ensureRefCode(c: Queryable, userId: number): Promise<string> {
  const { rows } = await c.query<{ ref_code: string | null }>('SELECT ref_code FROM users WHERE id = $1', [userId]);
  if (rows[0]?.ref_code) return rows[0].ref_code;
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = newCode(8);
    if (await codeTaken(c, code)) continue;
    try {
      const r = await c.query<{ ref_code: string }>('UPDATE users SET ref_code = COALESCE(ref_code, $2) WHERE id = $1 RETURNING ref_code', [userId, code]);
      if (r.rows[0]) return r.rows[0].ref_code;
    } catch (e) {
      if ((e as { code?: string }).code !== '23505') throw e;
    }
  }
  throw new Error('could not allocate a referral code');
}

/** Promo codes, partner codes and every partner code used before share one namespace. */
export async function codeTaken(c: Queryable, code: string, exceptUser?: number) {
  const { rows } = await c.query(
    `SELECT 1 FROM promo_codes WHERE code_key = $1
     UNION ALL SELECT 1 FROM users WHERE lower(ref_code) = $1 AND id IS DISTINCT FROM $2
     UNION ALL SELECT 1 FROM ref_code_history WHERE code_lc = $1 AND user_id IS DISTINCT FROM $2
     LIMIT 1`,
    [code.trim().toLowerCase(), exceptUser ?? null],
  );
  return rows.length > 0;
}

/** The owner of a partner code — a former code of theirs too, so links shared before a change keep working. */
export async function referrerByCode(c: Queryable, code: string): Promise<number | null> {
  const { rows } = await c.query<{ id: string }>(
    `SELECT id FROM users WHERE lower(ref_code) = $1
     UNION ALL SELECT user_id FROM ref_code_history WHERE code_lc = $1
     LIMIT 1`,
    [code.trim().toLowerCase()],
  );
  return rows[0] ? num(rows[0].id) : null;
}

export async function recordClick(referrerId: number, visitorId: number) {
  if (referrerId === visitorId) return;
  await q('INSERT INTO ref_clicks (referrer_id, visitor_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [referrerId, visitorId]);
}

async function giveReferralCase(c: Queryable, userId: number) {
  touch(userId, 'me', 'bonuses');
  await c.query(
    `INSERT INTO case_keys (user_id, case_id, count) SELECT $1, id, 1 FROM cases WHERE id = $2 AND status = 'active'
     ON CONFLICT (user_id, case_id) DO UPDATE SET count = case_keys.count + 1`,
    [userId, REFERRAL_CASE],
  );
}

export type BindResult = 'bound' | 'self' | 'already' | 'cycle' | 'missing';

/**
 * Makes `userId` a referral of `referrerId` if they aren't anyone's yet; both get a referral case opening
 * right away (the owner's call). Runs inside the caller's transaction; the referrer is told in the bot
 * afterwards (see notifyBound).
 */
export async function bindReferral(c: Queryable, userId: number, referrerId: number): Promise<BindResult> {
  if (userId === referrerId) return 'self';
  // Both rows locked in id order: two players binding to each other at once can't deadlock or both succeed.
  const { rows } = await c.query<{ id: string; referred_by: string | null }>('SELECT id, referred_by FROM users WHERE id = ANY($1::bigint[]) ORDER BY id FOR UPDATE', [[userId, referrerId]]);
  const me = rows.find((r) => num(r.id) === userId);
  if (!rows.some((r) => num(r.id) === referrerId)) return 'missing';
  if (!me) return 'missing';
  if (me.referred_by) return 'already';
  // No loops: the new referral must not be somewhere up the referrer's own chain.
  const { rows: loop } = await c.query(
    `WITH RECURSIVE up (id, depth) AS (
       SELECT referred_by, 1 FROM users WHERE id = $1 AND referred_by IS NOT NULL
       UNION ALL
       SELECT u.referred_by, up.depth + 1 FROM users u JOIN up ON u.id = up.id WHERE u.referred_by IS NOT NULL AND up.depth < 64
     )
     SELECT 1 FROM up WHERE id = $2 LIMIT 1`,
    [referrerId, userId],
  );
  if (loop.length) return 'cycle';
  await c.query('UPDATE users SET referred_by = $2, referred_at = now() WHERE id = $1', [userId, referrerId]);
  await giveReferralCase(c, userId);
  await giveReferralCase(c, referrerId);
  return 'bound';
}

export async function notifyBound(referrerId: number, userId: number) {
  const u = await one<{ id: string; username: string | null; first_name: string; last_name: string | null }>('SELECT id, username, first_name, last_name FROM users WHERE id = $1', [userId]);
  await botApi('sendMessage', {
    chat_id: referrerId,
    parse_mode: 'HTML',
    text: `🎉 По твоей ссылке пришёл ${escapeHtml(u ? displayName(u) : 'новый друг')}!\nТебе и другу — по реферальному кейсу. С его игры в кейсах и батлах тебе капает RevShare — каждую субботу.`,
  });
}

/**
 * The friend's first real deposit of at least REF_DEPOSIT_MIN makes them active: they start counting towards
 * the referrer's RevShare level (no coins for the deposit itself). Returns the referrer to notify after the
 * transaction (see notifyActiveFriend).
 */
export async function markActiveReferral(c: Queryable, userId: number, amount: number): Promise<number | null> {
  if (amount < REF_DEPOSIT_MIN) return null;
  const { rows } = await c.query<{ referred_by: string }>(
    'UPDATE users SET ref_bonus_paid = true WHERE id = $1 AND referred_by IS NOT NULL AND NOT ref_bonus_paid RETURNING referred_by',
    [userId],
  );
  return rows[0] ? num(rows[0].referred_by) : null;
}

export async function notifyActiveFriend(referrerId: number) {
  const r = await one<{ active: string }>('SELECT count(*) AS active FROM users WHERE referred_by = $1 AND ref_bonus_paid', [referrerId]);
  const level = refLevel(num(r?.active));
  await botApi('sendMessage', {
    chat_id: referrerId,
    parse_mode: 'HTML',
    text: `💸 Твой друг сделал первое пополнение — он теперь активный. Твой RevShare: <b>${level.percent}%</b> от проигрыша друзей в кейсах и батлах, начисляется по субботам.`,
  });
}

// ---------- RevShare ----------

/** The level percent for an active-friends count, as SQL. */
const levelPercentSql = (active: string) => `CASE ${[...REF_LEVELS].reverse().map((l) => `WHEN ${active} >= ${l.from} THEN ${l.percent}`).join(' ')} END`;

/**
 * House result per referral on paid cases and battles in (from, to], counting only bets made after they were
 * bound (positive = the house won). $1 from, $2 to, $3 one referrer or NULL for all.
 */
const GGR_CTE = `g AS (
    SELECT u.referred_by AS referrer, d.user_id AS referral, sum(d.stake_value - d.payout_value) AS ggr
    FROM drops d JOIN users u ON u.id = d.user_id
    WHERE u.referred_by IS NOT NULL AND ($3::bigint IS NULL OR u.referred_by = $3)
      AND d.game = ANY('{${HOUSE_GAMES.join(',')}}'::text[]) AND d.payout_value IS NOT NULL AND d.stake_value > 0
      AND d.created_at > $1 AND d.created_at <= $2 AND d.created_at > u.referred_at
    GROUP BY 1, 2
  ),
  t AS (
    SELECT g.referrer, r.ref_carry + sum(g.ggr) AS total, sum(g.ggr) FILTER (WHERE g.ggr > 0) AS positive,
      ${levelPercentSql('(SELECT count(*) FROM users f WHERE f.referred_by = g.referrer AND f.ref_bonus_paid)')} AS percent
    FROM g JOIN users r ON r.id = g.referrer
    GROUP BY g.referrer, r.ref_carry
  )`;

async function settledUntil(c?: Queryable): Promise<number | null> {
  const sql = `SELECT value FROM settings WHERE key = 'ref_settled_until'`;
  const row = c ? (await c.query<{ value: { at?: number } }>(sql)).rows[0] : await one<{ value: { at?: number } }>(sql);
  return typeof row?.value?.at === 'number' ? row.value.at : null;
}

/**
 * Saturday 15:00 MSK: the week's net house result on each referrer's friends (plus a losing streak carried
 * from earlier weeks) turns into RevShare on the referral balance; a negative result is carried forward, so
 * over time a referrer never gets more than their share of what the house actually won. One statement for
 * everybody — it stays fast however many referrers there are. Returns how many referrers were settled.
 */
export async function settleRevShare(now = Date.now()): Promise<number> {
  const boundary = lastPayoutMoment(now);
  return tx(async (c) => {
    const { rows: lock } = await c.query<{ ok: boolean }>('SELECT pg_try_advisory_xact_lock(4207012) AS ok');
    if (!lock[0]?.ok) return 0;
    const from = await settledUntil(c);
    if (from === null) {
      // First run: start counting from the current week, nothing to pay retroactively.
      await setSetting(c, 'ref_settled_until', { at: boundary });
      return 0;
    }
    if (from >= boundary) return 0;
    // The payout is split between the friends who lost, in proportion, so «Принёс» per friend adds up.
    const r = await c.query(
      `WITH ${GGR_CTE},
       ins AS (
         INSERT INTO ref_payouts (referrer_id, referral_id, kind, amount, period_end)
         SELECT g.referrer, g.referral, 'revshare', a.amount, $2
         FROM g JOIN t ON t.referrer = g.referrer
         CROSS JOIN LATERAL (SELECT round(t.total * t.percent / 100 * g.ggr / t.positive, 2) AS amount) a
         WHERE t.total > 0 AND g.ggr > 0 AND a.amount > 0
         RETURNING referrer_id, amount
       )
       UPDATE users u SET ref_balance = u.ref_balance + coalesce(s.paid, 0), ref_carry = least(0, t.total)
       FROM t LEFT JOIN (SELECT referrer_id, sum(amount) AS paid FROM ins GROUP BY 1) s ON s.referrer_id = t.referrer
       WHERE u.id = t.referrer`,
      [new Date(from), new Date(boundary), null],
    );
    await setSetting(c, 'ref_settled_until', { at: boundary });
    return r.rowCount ?? 0;
  });
}

// ---------- Player API ----------

export async function referralSummary(v: Viewer) {
  const code = await ensureRefCode(db, v.id);
  const [invited, clicks, money, me, from] = await Promise.all([
    one<{ n: string; active: string }>('SELECT count(*) AS n, count(*) FILTER (WHERE ref_bonus_paid) AS active FROM users WHERE referred_by = $1', [v.id]),
    one<{ n: string }>('SELECT count(*) AS n FROM ref_clicks WHERE referrer_id = $1', [v.id]),
    one<{ deposits: string; withdrawals: string; bets: string; earned: string }>(
      `SELECT
         (SELECT coalesce(sum(p.credited), 0) FROM star_payments p JOIN users u ON u.id = p.user_id WHERE u.referred_by = $1)
           + (SELECT coalesce(sum(d.credited), 0) FROM item_deposits d JOIN users u ON u.id = d.user_id WHERE u.referred_by = $1 AND d.status = 'credited') AS deposits,
         (SELECT coalesce(sum(w.value), 0) FROM withdrawals w JOIN users u ON u.id = w.user_id WHERE u.referred_by = $1 AND w.status = 'done') AS withdrawals,
         (SELECT coalesce(sum(dr.stake_value), 0) FROM drops dr JOIN users u ON u.id = dr.user_id WHERE u.referred_by = $1 AND dr.stake_value > 0) AS bets,
         (SELECT coalesce(sum(amount), 0) FROM ref_payouts WHERE referrer_id = $1) AS earned`,
      [v.id],
    ),
    one<{ ref_balance: string; referred_by: string | null }>('SELECT ref_balance, referred_by FROM users WHERE id = $1', [v.id]),
    settledUntil(),
  ]);
  const active = num(invited?.active);
  const level = refLevel(active);
  const now = Date.now();
  // This week's estimate: the same sum the Saturday payout will make (if nothing changes until then).
  const since = from ?? lastPayoutMoment(now);
  const est = await one<{ total: string; percent: number }>(`WITH ${GGR_CTE} SELECT total, percent FROM t`, [new Date(since), new Date(now), v.id]);
  const pending = est ? round2((Math.max(0, num(est.total)) * est.percent) / 100) : 0;
  return {
    code,
    link: refLink(code),
    level: level.level,
    percent: level.percent,
    next: level.next ? { level: level.next.level, percent: level.next.percent, from: level.next.from } : null,
    invited: num(invited?.n),
    active,
    clicks: num(clicks?.n),
    deposits: num(money?.deposits),
    withdrawals: num(money?.withdrawals),
    bets: num(money?.bets),
    earned: num(money?.earned),
    balance: num(me?.ref_balance),
    pending,
    nextPayoutAt: nextPayoutMoment(now),
    hasReferrer: !!me?.referred_by,
  };
}

export async function referralFriends(v: Viewer) {
  const rows = await q<{ id: string; username: string | null; first_name: string; last_name: string | null; photo_url: string | null; referred_at: string; deposits: string; bets: string; brought: string }>(
    `SELECT u.id, u.username, u.first_name, u.last_name, u.photo_url, u.referred_at,
       (SELECT coalesce(sum(p.credited), 0) FROM star_payments p WHERE p.user_id = u.id)
         + (SELECT coalesce(sum(d.credited), 0) FROM item_deposits d WHERE d.user_id = u.id AND d.status = 'credited') AS deposits,
       (SELECT coalesce(sum(dr.stake_value), 0) FROM drops dr WHERE dr.user_id = u.id AND dr.stake_value > 0) AS bets,
       (SELECT coalesce(sum(rp.amount), 0) FROM ref_payouts rp WHERE rp.referrer_id = $1 AND rp.referral_id = u.id) AS brought
     FROM users u WHERE u.referred_by = $1 ORDER BY u.referred_at DESC LIMIT 200`,
    [v.id],
  );
  // Friends see each other's names in Telegram anyway; no IDs or balances here.
  return rows.map((r) => ({
    name: displayName({ ...r, id: '' }) || 'Игрок',
    photo: r.photo_url,
    since: ms(r.referred_at),
    deposits: num(r.deposits),
    bets: num(r.bets),
    brought: num(r.brought),
  }));
}

export async function transferRefBalance(v: Viewer) {
  assertActive(v);
  return tx(async (c) => {
    const { rows } = await c.query<{ ref_balance: string }>('SELECT ref_balance FROM users WHERE id = $1 FOR UPDATE', [v.id]);
    const moved = num(rows[0]?.ref_balance);
    if (moved <= 0) throw bad('empty', 'На реферальном балансе пока пусто');
    await c.query('UPDATE users SET balance = balance + ref_balance, ref_balance = 0 WHERE id = $1', [v.id]);
    return { moved };
  });
}

const CODE_RE = /^[A-Za-z0-9_]{4,16}$/;

/** A personal code, once a day; the old one is kept in the history and still brings friends to you. */
export async function setRefCode(v: Viewer, body: Body) {
  assertActive(v);
  const code = str(body.code, 'код', 4, 16).trim();
  if (!CODE_RE.test(code)) throw bad('invalid', 'Код: 4–16 символов, латиница, цифры и _');
  await ensureRefCode(db, v.id);
  return tx(async (c) => {
    const { rows } = await c.query<{ ref_code: string; ref_code_changed_at: string | null }>('SELECT ref_code, ref_code_changed_at FROM users WHERE id = $1 FOR UPDATE', [v.id]);
    const old = rows[0]!.ref_code;
    if (old === code) return { code, link: refLink(code) };
    const changed = ms(rows[0]!.ref_code_changed_at);
    if (changed && Date.now() - changed < REF_CODE_COOLDOWN_MS) throw bad('cooldown', 'Код можно менять раз в сутки', { nextAt: changed + REF_CODE_COOLDOWN_MS });
    if (await codeTaken(c, code, v.id)) throw bad('taken', 'Такой код уже занят');
    try {
      await c.query('INSERT INTO ref_code_history (code_lc, user_id) VALUES ($1, $2) ON CONFLICT (code_lc) DO NOTHING', [old.toLowerCase(), v.id]);
      // Taking back one of your own old codes moves it out of the history.
      await c.query('DELETE FROM ref_code_history WHERE code_lc = $1 AND user_id = $2', [code.toLowerCase(), v.id]);
      await c.query('UPDATE users SET ref_code = $2, ref_code_changed_at = now() WHERE id = $1', [v.id, code]);
    } catch (e) {
      if ((e as { code?: string }).code === '23505') throw bad('taken', 'Такой код уже занят');
      throw e;
    }
    return { code, link: refLink(code) };
  });
}

// ---------- Players' own promo codes ----------

const MAX_USES = 500;

/** Coins from real deposits only: free coins (cases, cashback, gifts) can't be turned into promo codes for alts. */
async function hasDeposited(c: Queryable, userId: number) {
  const { rows } = await c.query(
    `SELECT 1 FROM star_payments WHERE user_id = $1
     UNION ALL SELECT 1 FROM item_deposits WHERE user_id = $1 AND status = 'credited'
     LIMIT 1`,
    [userId],
  );
  return rows.length > 0;
}

export async function createUserPromo(v: Viewer, body: Body) {
  assertActive(v);
  const type = body.type === 'case' ? 'case' : 'coins';
  const uses = int(body.uses, 'активаций', 1, MAX_USES);
  const custom = typeof body.code === 'string' && body.code.trim() ? body.code.trim() : null;
  if (custom && !/^[A-Za-z0-9_]{4,24}$/.test(custom)) throw bad('invalid', 'Код: 4–24 символа, латиница, цифры и _');
  return tx(async (c) => {
    if (!(await hasDeposited(c, v.id))) throw bad('need_deposit', 'Свои промокоды открываются после первого пополнения');
    let unit: number;
    let caseId: string | null = null;
    if (type === 'coins') {
      unit = int(body.amount, 'монет за активацию', 1, 10_000);
    } else {
      caseId = str(body.caseId, 'кейс', 1, 80);
      const { rows } = await c.query<{ price: string }>(`SELECT price FROM cases WHERE id = $1 AND kind = 'paid' AND status = 'active'`, [caseId]);
      if (!rows[0]) throw notFound('Кейс недоступен');
      unit = num(rows[0].price);
    }
    const cost = round2(unit * uses);
    let code = custom;
    for (let i = 0; !code && i < 6; i++) {
      const candidate = `GG${newCode(6)}`;
      if (!(await codeTaken(c, candidate))) code = candidate;
    }
    if (!code) throw new Error('could not allocate a promo code');
    if (await codeTaken(c, code)) throw bad('taken', 'Такой код уже занят');
    await spendCoins(c, v.id, cost);
    const { rows } = await c
      .query<{ id: string }>(
        `INSERT INTO promo_codes (code, code_key, max_uses, reward_type, reward_amount, reward_case_id, created_by, owner_id, unit_cost)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8) RETURNING id`,
        [code, code.toLowerCase(), uses, type, type === 'coins' ? unit : 1, caseId, v.id, unit],
      )
      .catch((e: { code?: string }) => {
        // Someone took the same code a moment earlier (the whole transaction, payment included, rolls back).
        if (e.code === '23505') throw bad('taken', 'Такой код уже занят');
        throw e;
      });
    return { id: num(rows[0]!.id), code, cost };
  });
}

export async function userPromos(v: Viewer) {
  const rows = await q<{ id: string; code: string; reward_type: string; reward_amount: string; reward_case_id: string | null; uses: number; max_uses: number; created_at: string }>(
    'SELECT * FROM promo_codes WHERE owner_id = $1 ORDER BY id DESC LIMIT 50',
    [v.id],
  );
  return rows.map((r) => ({
    id: num(r.id),
    code: r.code,
    type: r.reward_type as 'coins' | 'case',
    amount: num(r.reward_amount),
    caseId: r.reward_case_id,
    uses: r.uses,
    maxUses: r.max_uses,
    createdAt: ms(r.created_at),
  }));
}

/** Deleting returns what the unused activations cost. */
export async function deleteUserPromo(v: Viewer, idParam: string) {
  assertActive(v);
  const id = int(idParam, 'промокод');
  return tx(async (c) => {
    const { rows } = await c.query<{ uses: number; max_uses: number; unit_cost: string }>('DELETE FROM promo_codes WHERE id = $1 AND owner_id = $2 RETURNING uses, max_uses, unit_cost', [id, v.id]);
    const r = rows[0];
    if (!r) throw notFound('Промокод не найден');
    const refund = round2(Math.max(0, r.max_uses - r.uses) * num(r.unit_cost));
    if (refund > 0) await c.query('UPDATE users SET balance = balance + $2 WHERE id = $1', [v.id, refund]);
    return { refund };
  });
}

