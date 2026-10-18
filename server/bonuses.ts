import { pickWeighted } from '../shared/cases';
import {
  CASHBACK_PERCENT,
  CONSOLATION_COOLDOWN_MS,
  CONSOLATION_MIN_STAKE,
  CONSOLATION_PRIZES,
  HOUSE_GAMES,
  NICK_CASE_COOLDOWN_MS,
  NICK_TAG,
  hasNickTag,
  weekIndex,
  weekStart,
} from '../shared/bonuses';
import { round2 } from '../shared/money';
import { FREE_CASE_COOLDOWN_MS } from '../shared/types';
import { assertActive, type Viewer } from './auth';
import { ms, num, one, q, tx, type Queryable } from './db';
import { addCoins } from './economy';
import { bad, notFound } from './errors';
import { BotRefusal, botCall } from './telegram';
import { int } from './validate';

/** The «Бонусы» section: nick case, weekly cashback, consolation spins and a summary for the page. */

// ---------- Кейс за ник ----------

/**
 * The name as Telegram shows it right now (getChat works for anyone who started the bot); the name from the
 * last app launch is the fallback.
 */
export async function nickTagOk(userId: number): Promise<boolean> {
  const chat = await botCall<{ first_name?: string; last_name?: string }>('getChat', { chat_id: userId });
  if (chat && !(chat instanceof BotRefusal) && typeof chat === 'object' && chat.first_name !== undefined) return hasNickTag(chat.first_name, chat.last_name);
  const u = await one<{ first_name: string; last_name: string | null }>('SELECT first_name, last_name FROM users WHERE id = $1', [userId]);
  return !!u && hasNickTag(u.first_name, u.last_name);
}

export const needNickTag = () => bad('need_nick', `Добавь «${NICK_TAG}» в конец своего имени в Telegram — и кейс откроется`, { tag: NICK_TAG });

/**
 * Inside the opening transaction: the 12-hour cooldown of the nick case, then the tag (checked with Telegram
 * before the transaction, on every attempt).
 */
export async function takeNickCase(c: Queryable, userId: number, tagged: boolean) {
  const { rows } = await c.query<{ nick_case_at: string | null }>('SELECT nick_case_at FROM users WHERE id = $1 FOR UPDATE', [userId]);
  const last = ms(rows[0]?.nick_case_at);
  if (last && Date.now() - last < NICK_CASE_COOLDOWN_MS) throw bad('cooldown', 'Кейс за ник ещё перезаряжается', { nextAt: last + NICK_CASE_COOLDOWN_MS });
  if (!tagged) throw needNickTag();
  await c.query('UPDATE users SET nick_case_at = now() WHERE id = $1', [userId]);
}

// ---------- Cashback ----------

/** Net loss on paid cases and battles in a week (positive = the player lost). */
async function weekLoss(userId: number, week: number): Promise<number> {
  const r = await one<{ loss: string }>(
    `SELECT coalesce(sum(stake_value - payout_value), 0) AS loss FROM drops
     WHERE user_id = $1 AND game = ANY($4::text[]) AND payout_value IS NOT NULL AND stake_value > 0 AND created_at >= $2 AND created_at < $3`,
    [userId, new Date(weekStart(week)), new Date(weekStart(week + 1)), HOUSE_GAMES],
  );
  return Math.max(0, num(r?.loss));
}

const cashbackOf = (loss: number) => round2((loss * CASHBACK_PERCENT) / 100);

/** Last week's cashback can be claimed during this week; this week's keeps growing until Monday. */
export async function cashbackState(userId: number) {
  const now = Date.now();
  const week = weekIndex(now);
  const [lastLoss, thisLoss, claimed] = await Promise.all([
    weekLoss(userId, week - 1),
    weekLoss(userId, week),
    one('SELECT 1 FROM cashback_claims WHERE user_id = $1 AND week = $2', [userId, week - 1]),
  ]);
  return {
    percent: CASHBACK_PERCENT,
    available: claimed ? 0 : cashbackOf(lastLoss),
    claimed: !!claimed,
    accruing: cashbackOf(thisLoss),
    weekEndsAt: weekStart(week + 1),
  };
}

export async function claimCashback(v: Viewer) {
  assertActive(v);
  const week = weekIndex(Date.now()) - 1;
  const amount = cashbackOf(await weekLoss(v.id, week));
  if (amount <= 0) throw bad('empty', 'За прошлую неделю кэшбэка нет');
  return tx(async (c) => {
    const { rows } = await c.query('INSERT INTO cashback_claims (user_id, week, amount) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING 1', [v.id, week, amount]);
    if (!rows[0]) throw bad('claimed', 'Кэшбэк за прошлую неделю уже получен');
    await addCoins(c, v.id, amount);
    return { amount };
  });
}

// ---------- Consolation spin ----------

/**
 * Called from the upgrade transaction when a big stake was lost. Once a day: the upgrader has no house edge,
 * so an unlimited spin would be free money.
 */
export async function grantConsolation(c: Queryable, userId: number, stake: number): Promise<number | null> {
  if (stake < CONSOLATION_MIN_STAKE) return null;
  // Two upgrades lost at the same moment still make one spin.
  await c.query('SELECT 1 FROM users WHERE id = $1 FOR UPDATE', [userId]);
  const { rows } = await c.query<{ id: string }>(
    `INSERT INTO consolations (user_id, stake_value)
     SELECT $1, $2 WHERE NOT EXISTS (SELECT 1 FROM consolations WHERE user_id = $1 AND created_at > now() - make_interval(secs => $3))
     RETURNING id`,
    [userId, stake, CONSOLATION_COOLDOWN_MS / 1000],
  );
  return rows[0] ? num(rows[0].id) : null;
}

export async function openConsolation(v: Viewer, idParam: string) {
  assertActive(v);
  const id = int(idParam, 'кейс');
  return tx(async (c) => {
    const prize = pickWeighted(CONSOLATION_PRIZES.map((p) => ({ ...p })));
    const { rows } = await c.query('UPDATE consolations SET opened_at = now(), coins = $3 WHERE id = $1 AND user_id = $2 AND opened_at IS NULL RETURNING id', [id, v.id, prize.coins]);
    if (!rows[0]) throw notFound('Утешительный кейс уже открыт');
    await addCoins(c, v.id, prize.coins);
    return { coins: prize.coins };
  });
}

// ---------- Page summary ----------

export async function bonusSummary(v: Viewer) {
  const [u, keys, consolations, cashback] = await Promise.all([
    one<{ free_case_at: string | null; nick_case_at: string | null; first_name: string; last_name: string | null }>(
      'SELECT free_case_at, nick_case_at, first_name, last_name FROM users WHERE id = $1',
      [v.id],
    ),
    q<{ case_id: string; count: number }>('SELECT case_id, count FROM case_keys WHERE user_id = $1 AND count > 0', [v.id]),
    q<{ id: string; stake_value: string }>('SELECT id, stake_value FROM consolations WHERE user_id = $1 AND opened_at IS NULL ORDER BY id LIMIT 10', [v.id]),
    cashbackState(v.id),
  ]);
  const freeAt = ms(u?.free_case_at);
  const nickAt = ms(u?.nick_case_at);
  return {
    free: { readyAt: freeAt ? freeAt + FREE_CASE_COOLDOWN_MS : null },
    nick: { readyAt: nickAt ? nickAt + NICK_CASE_COOLDOWN_MS : null, tag: NICK_TAG, tagged: !!u && hasNickTag(u.first_name, u.last_name) },
    referralKeys: keys.find((k) => k.case_id === 'referral')?.count ?? 0,
    cashback,
    consolations: consolations.map((c) => ({ id: num(c.id), stake: num(c.stake_value) })),
  };
}
