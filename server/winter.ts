/**
 * «Новогодний сезон» (2026-11-28; rules and numbers in shared/winter.ts, schema in
 * 20261229100000_winter.sql). ❄ from stakes is added by the `drops_snow` trigger; everything else here: the season
 * state, the 7-day streak, the calendar (advent 1–25 + countdown 26–30), «Зимняя лавка», deposits / withdrawals,
 * friends, the advent super prize and the 31 December raffle, and Black Friday every Friday (owners switch it off, skip
 * or move a Friday, or start one right now — the test server tries everything in advance).
 */
import {
  ADVENT_DAYS,
  CALENDAR,
  DEFAULT_BF,
  FRIEND_SNOW,
  FRIEND_SNOW_TURNOVER,
  MAX_RAFFLE_TICKETS_PER_BUY,
  MISSED_CELL_COST,
  SEASON_END,
  SEASON_START,
  SHOP,
  SNOW_HOUSE_GAMES,
  SNOW_PER_DEPOSIT_B,
  STREAK_FREEZE_COST,
  STREAK_KEY_TURNOVER,
  STREAK_SNOW,
  WINTER_CASES,
  WINTER_TITLE,
  WINTER_TITLE_KING,
  activeWindow,
  bfDepositBonus,
  blackFridayWindows,
  dateOfDay,
  dayOfDate,
  mskDay,
  mskDayStart,
  nextWindow,
  streakStep,
  type BlackFridayConfig,
  type ShopItemId,
  type WinterCellView,
  type WinterConfig,
  type WinterState,
} from '../shared/winter';
import { round2 } from '../shared/money';
import { assertActive, type Viewer } from './auth';
import { ensureSchema } from './autoMigrate';
import { db, num, one, q, tx, type Queryable } from './db';
import { addCoins, addItemWager, addWager, giveItems } from './economy';
import { bad, forbidden, notFound } from './errors';
import { afterResponse, broadcast, touch } from './live';
import { notStaff } from './staff';
import { isTestStage } from './stage';
import { notify } from './telegram';
import { bumpCatalogVersion } from './catalog';
import { int, str, type Body } from './validate';

/** The test server starts its season early, so everything can be tried before 1 December. */
const TEST_START = mskDayStart(dayOfDate('2026-11-28'));
const HOUSE = SNOW_HOUSE_GAMES.map((g) => `'${g}'`).join(', ');

type Stored = Partial<WinterConfig> & { bfw?: [number, number][]; testStart?: boolean };

function normalize(raw: Stored | null | undefined): WinterConfig {
  const bf: BlackFridayConfig = { ...DEFAULT_BF, ...(raw?.bf ?? {}) };
  bf.skip = Array.isArray(bf.skip) ? bf.skip.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) : [];
  bf.moves = bf.moves && typeof bf.moves === 'object' ? bf.moves : {};
  bf.extra = Array.isArray(bf.extra) ? bf.extra.filter((w) => Array.isArray(w) && w.length === 2).map((w) => [num(w[0]), num(w[1])] as [number, number]) : [];
  bf.racePrizes = Array.isArray(bf.racePrizes) ? bf.racePrizes.map(String).slice(0, 10) : [];
  return {
    start: num(raw?.start) || SEASON_START,
    end: num(raw?.end) || SEASON_END,
    bf,
    rafflePrizes: Array.isArray(raw?.rafflePrizes) ? raw!.rafflePrizes!.map(String).slice(0, 10) : [],
    adventPrize: raw?.adventPrize ? String(raw.adventPrize) : null,
  };
}

/** The season's settings; the stored `bfw` (Black Friday windows) is what the trigger reads. */
export async function winterConfig(c: Queryable = db): Promise<WinterConfig & { bfw: [number, number][] }> {
  const { rows } = await c.query<{ value: Stored }>(`SELECT value FROM settings WHERE key = 'winter'`);
  let stored = rows[0]?.value ?? null;
  if (isTestStage() && stored && !stored.testStart) {
    // The test server: the season is on from 28 November (once; an owner can move it afterwards).
    stored = { ...stored, start: TEST_START, testStart: true };
    await saveStored(c, stored);
  }
  const cfg = normalize(stored);
  return { ...cfg, bfw: Array.isArray(stored?.bfw) ? stored!.bfw! : [] };
}

async function saveStored(c: Queryable, value: Stored) {
  await c.query(`INSERT INTO settings (key, value) VALUES ('winter', $1::jsonb) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [JSON.stringify(value)]);
}

/** Recomputes the Black Friday windows (8 weeks ahead) into the stored config; true when they changed. */
export async function refreshWindows(c: Queryable = db, now = Date.now()): Promise<boolean> {
  const { rows } = await c.query<{ value: Stored }>(`SELECT value FROM settings WHERE key = 'winter'`);
  const stored = rows[0]?.value;
  if (!stored) return false;
  const cfg = normalize(stored);
  // Old hand-started windows are dropped once they ended.
  cfg.bf.extra = cfg.bf.extra.filter(([, b]) => b > now - 86_400_000);
  const bfw = blackFridayWindows(cfg.bf, now, 8).filter(([, b]) => b > now - 7 * 86_400_000);
  if (JSON.stringify(bfw) === JSON.stringify(stored.bfw ?? []) && JSON.stringify(cfg.bf.extra) === JSON.stringify(stored.bf?.extra ?? [])) return false;
  await saveStored(c, { ...stored, bf: cfg.bf, bfw });
  return true;
}

/** What the app needs with the catalog: the season and the Black Friday windows (the look and the black case follow them). */
export async function winterCatalog() {
  const cfg = await winterConfig();
  return {
    start: cfg.start,
    end: cfg.end,
    bfw: cfg.bf.enabled ? cfg.bfw : [],
    bf: { depositPercent: cfg.bf.depositPercent, depositCap: cfg.bf.depositCap, snowMult: cfg.bf.snowMult },
  };
}

const inSeason = (cfg: WinterConfig, now: number) => now >= cfg.start && now < cfg.end;
const seasonDay = (cfg: WinterConfig, now: number) => (now < cfg.start ? 0 : mskDay(now) - mskDay(cfg.start) + 1);

function assertSeason(cfg: WinterConfig, now: number) {
  if (now < cfg.start) throw bad('winter_soon', 'Новогодний сезон ещё не начался');
  if (now >= cfg.end) throw bad('winter_over', 'Новогодний сезон закончился');
}

/** Real stakes of a player between two moments. */
async function played(c: Queryable, userId: number, from: number, to: number) {
  const { rows } = await c.query<{ s: string }>(
    `SELECT coalesce(sum(stake_value), 0) AS s FROM drops WHERE user_id = $1 AND stake_value > 0 AND NOT demo AND created_at >= $2 AND created_at < $3`,
    [userId, new Date(from), new Date(to)],
  );
  return num(rows[0]?.s);
}

async function everDeposited(c: Queryable, userId: number) {
  const { rows } = await c.query<{ ok: boolean }>(
    `SELECT EXISTS (SELECT 1 FROM star_payments WHERE user_id = $1 AND credited > 0)
         OR EXISTS (SELECT 1 FROM item_deposits WHERE user_id = $1 AND status = 'credited') AS ok`,
    [userId],
  );
  return rows[0]?.ok === true;
}

async function addSnow(c: Queryable, userId: number, amount: number) {
  if (amount <= 0) return;
  await c.query('UPDATE users SET snow = snow + $2 WHERE id = $1', [userId, round2(amount)]);
  touch(userId, 'me');
}

async function spendSnow(c: Queryable, userId: number, amount: number) {
  const { rows } = await c.query<{ snow: string }>('UPDATE users SET snow = snow - $2 WHERE id = $1 AND snow >= $2 RETURNING snow', [userId, amount]);
  if (!rows[0]) {
    const have = num((await c.query<{ snow: string }>('SELECT snow FROM users WHERE id = $1', [userId])).rows[0]?.snow);
    throw bad('no_snow', `Не хватает ${Math.ceil(amount - have)} ❄ — снежинки дают за ставки, вход каждый день и календарь`, { short: Math.ceil(amount - have) });
  }
  touch(userId, 'me');
}

async function giveKey(c: Queryable, userId: number, caseId: string, count = 1) {
  await c.query(
    `INSERT INTO case_keys (user_id, case_id, count) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, case_id) DO UPDATE SET count = case_keys.count + EXCLUDED.count`,
    [userId, caseId, count],
  );
  touch(userId, 'me');
}

async function giveTitle(c: Queryable, userId: number, name: string) {
  await c.query(
    `INSERT INTO user_titles (user_id, title_id, granted_by) SELECT $1, id, 0 FROM titles WHERE name = $2 ORDER BY id LIMIT 1 ON CONFLICT DO NOTHING`,
    [userId, name],
  );
  touch(userId, 'me');
}

// ---------- Streak ----------

/** Days (MSK numbers) with a streak claim or a freeze, newest first. */
async function streakDays(c: Queryable, userId: number) {
  const { rows } = await c.query<{ kind: string; ref: string }>(`SELECT kind, ref FROM winter_log WHERE user_id = $1 AND kind IN ('day', 'freeze')`, [userId]);
  return {
    days: new Set(rows.map((r) => Number(r.ref))),
    freezeUsed: rows.some((r) => r.kind === 'freeze'),
  };
}

/** Consecutive filled days ending at `end` (inclusive). */
function runEnding(days: Set<number>, end: number) {
  let n = 0;
  while (days.has(end - n)) n++;
  return n;
}

function streakView(days: Set<number>, freezeUsed: boolean, today: number) {
  const claimedToday = days.has(today);
  const length = claimedToday ? runEnding(days, today) : runEnding(days, today - 1);
  // One missed day (yesterday empty, the day before filled) can be saved once a season.
  const canFreeze = !claimedToday && !freezeUsed && !days.has(today - 1) && days.has(today - 2);
  const next = claimedToday ? length + 1 : length + 1;
  return { length, claimedToday, canFreeze, freezeUsed, nextReward: STREAK_SNOW[streakStep(next) - 1]! };
}

export async function claimStreak(v: Viewer, body: Body) {
  assertActive(v);
  await ensureSchema();
  const now = Date.now();
  return tx(async (c) => {
    const cfg = await winterConfig(c);
    assertSeason(cfg, now);
    await c.query('SELECT 1 FROM users WHERE id = $1 FOR UPDATE', [v.id]);
    if (!(await everDeposited(c, v.id))) throw bad('need_deposit', 'Снежинки за вход — после первого пополнения');
    const today = mskDay(now);
    const s = await streakDays(c, v.id);
    if (s.days.has(today)) throw bad('claimed', 'Сегодня уже забрано — приходи завтра');
    if (body.freeze === true) {
      const view = streakView(s.days, s.freezeUsed, today);
      if (!view.canFreeze) throw bad('no_freeze', 'Заморозка не нужна или уже использована');
      await spendSnow(c, v.id, STREAK_FREEZE_COST);
      await c.query(`INSERT INTO winter_log (user_id, kind, ref, amount) VALUES ($1, 'freeze', $2, $3)`, [v.id, String(today - 1), -STREAK_FREEZE_COST]);
      s.days.add(today - 1);
      s.freezeUsed = true;
    }
    const length = runEnding(s.days, today - 1) + 1;
    const step = streakStep(length);
    const reward = STREAK_SNOW[step - 1]!;
    let key = false;
    if (step === 7) key = (await played(c, v.id, mskDayStart(today - 6), mskDayStart(today + 1))) >= STREAK_KEY_TURNOVER;
    const ins = await c.query(`INSERT INTO winter_log (user_id, kind, ref, amount, meta) VALUES ($1, 'day', $2, $3, $4::jsonb) ON CONFLICT DO NOTHING RETURNING 1`, [
      v.id,
      String(today),
      reward,
      JSON.stringify({ step, key }),
    ]);
    if (!ins.rows.length) throw bad('claimed', 'Сегодня уже забрано — приходи завтра');
    await addSnow(c, v.id, reward);
    if (key) await giveKey(c, v.id, WINTER_CASES.snow);
    return { reward, step, key, state: await stateOf(c, v, cfg, now) };
  });
}

// ---------- Calendar ----------

export async function openCell(v: Viewer, dayParam: string) {
  assertActive(v);
  await ensureSchema();
  const day = int(Number(dayParam), 'день', 1, CALENDAR.length);
  const cell = CALENDAR[day - 1]!;
  const now = Date.now();
  return tx(async (c) => {
    const cfg = await winterConfig(c);
    assertSeason(cfg, now);
    await c.query('SELECT 1 FROM users WHERE id = $1 FOR UPDATE', [v.id]);
    const today = seasonDay(cfg, now);
    if (day > today) throw bad('locked', `Окошко ${day} откроется ${day - today === 1 ? 'завтра' : `через ${day - today} дн.`}`);
    let cost = 0;
    if (day === today) {
      const from = mskDayStart(mskDay(cfg.start) + day - 1);
      const got = await played(c, v.id, from, from + 86_400_000);
      if (got < cell.play) throw bad('need_play', `Сыграй сегодня на ${Math.ceil(cell.play - got)} B — и окошко откроется`, { short: Math.ceil(cell.play - got) });
    } else {
      // A day that passed: no play condition any more, it opens for flakes.
      if (cell.countdown) throw bad('missed', 'Это задание отсчёта уже прошло');
      cost = MISSED_CELL_COST;
    }
    const ins = await c.query(`INSERT INTO winter_log (user_id, kind, ref, amount, meta) VALUES ($1, 'cell', $2, $3, $4::jsonb) ON CONFLICT DO NOTHING RETURNING 1`, [
      v.id,
      String(day),
      -cost,
      JSON.stringify(cell.reward),
    ]);
    if (!ins.rows.length) throw bad('opened', 'Это окошко уже открыто');
    if (cost) await spendSnow(c, v.id, cost);
    const r = cell.reward;
    if (r.kind === 'snow') await addSnow(c, v.id, r.amount);
    else if (r.kind === 'tickets') await c.query('UPDATE users SET tickets = tickets + $2 WHERE id = $1', [v.id, r.amount]);
    else if (r.kind === 'key') await giveKey(c, v.id, r.caseId);
    else if (r.kind === 'title') {
      await giveTitle(c, v.id, WINTER_TITLE);
      await addSnow(c, v.id, r.amount);
    }
    touch(v.id, 'me');
    return { reward: r, state: await stateOf(c, v, cfg, now) };
  });
}

// ---------- Shop ----------

export async function buy(v: Viewer, body: Body) {
  assertActive(v);
  await ensureSchema();
  const itemId = str(body.item, 'товар', 1, 20) as ShopItemId;
  const item = SHOP.find((i) => i.id === itemId);
  if (!item) throw notFound('Такого товара нет');
  const count = item.id === 'raffle' ? int(body.count ?? 1, 'количество', 1, MAX_RAFFLE_TICKETS_PER_BUY) : 1;
  const now = Date.now();
  return tx(async (c) => {
    const cfg = await winterConfig(c);
    assertSeason(cfg, now);
    await c.query('SELECT 1 FROM users WHERE id = $1 FOR UPDATE', [v.id]);
    if (item.id === 'title-king') {
      const has = await c.query(`SELECT 1 FROM user_titles ut JOIN titles t ON t.id = ut.title_id WHERE ut.user_id = $1 AND t.name = $2`, [v.id, WINTER_TITLE_KING]);
      if (has.rows.length) throw bad('owned', 'Этот титул уже у тебя');
    }
    const price = item.price * count;
    await spendSnow(c, v.id, price);
    if (item.caseId) await giveKey(c, v.id, item.caseId);
    else if (item.id === 'title-king') await giveTitle(c, v.id, WINTER_TITLE_KING);
    if (item.id === 'raffle') {
      const { rows } = await c.query<{ n: string }>(`SELECT count(*) AS n FROM winter_log WHERE user_id = $1 AND kind = 'raffle'`, [v.id]);
      const first = num(rows[0]?.n);
      for (let k = 1; k <= count; k++) {
        await c.query(`INSERT INTO winter_log (user_id, kind, ref, amount) VALUES ($1, 'raffle', $2, $3)`, [v.id, String(first + k), -item.price]);
      }
    } else {
      await c.query(`INSERT INTO winter_log (user_id, kind, ref, amount, meta) VALUES ($1, 'shop', $2, $3, $4::jsonb)`, [
        v.id,
        `${now}-${Math.random().toString(36).slice(2, 8)}`,
        -price,
        JSON.stringify({ item: item.id }),
      ]);
    }
    return { item: item.id, count, state: await stateOf(c, v, cfg, now) };
  });
}

// ---------- Deposits, withdrawals, Black Friday bonus ----------

/**
 * Inside a deposit's own transaction (Stars, crypto, brainrots): ❄ for the season, and on a Black Friday +N % once per
 * Friday on the first deposit (wagered; never staff or twinks). Returns the Friday bonus paid.
 */
export async function winterDeposit(c: Queryable, userId: number, paid: number, ref: string): Promise<number> {
  if (!(paid > 0)) return 0;
  const cfg = await winterConfig(c);
  const now = Date.now();
  if (inSeason(cfg, now)) {
    const snow = round2(paid * SNOW_PER_DEPOSIT_B);
    const ins = await c.query(`INSERT INTO winter_log (user_id, kind, ref, amount) VALUES ($1, 'deposit', $2, $3) ON CONFLICT DO NOTHING RETURNING 1`, [userId, ref, snow]);
    if (ins.rows.length) await addSnow(c, userId, snow);
  }
  const win = cfg.bf.enabled ? activeWindow(cfg.bfw, now) : null;
  if (!win) return 0;
  const bonus = bfDepositBonus(paid, cfg.bf);
  if (bonus <= 0) return 0;
  const { rows } = await c.query<{ ok: boolean }>(
    `SELECT ${notStaff('u.id')} AND NOT (u.twink_of IS NOT NULL AND NOT u.twink_cleared) AS ok FROM users u WHERE u.id = $1`,
    [userId],
  );
  if (!rows[0]?.ok) return 0;
  const ins = await c.query(`INSERT INTO winter_log (user_id, kind, ref, amount, meta) VALUES ($1, 'bf_dep', $2, 0, $3::jsonb) ON CONFLICT DO NOTHING RETURNING 1`, [
    userId,
    String(win[0]),
    JSON.stringify({ bonus, paid, ref }),
  ]);
  if (!ins.rows.length) return 0;
  await addCoins(c, userId, bonus);
  await addWager(c, userId, bonus, 'bonus');
  return bonus;
}

/** A done withdrawal takes back the deposit flakes of its value (never below zero). */
export async function winterWithdraw(c: Queryable, userId: number, value: number, ref: string) {
  const cfg = await winterConfig(c);
  if (!inSeason(cfg, Date.now()) || !(value > 0)) return;
  const take = round2(value * SNOW_PER_DEPOSIT_B);
  const ins = await c.query(`INSERT INTO winter_log (user_id, kind, ref, amount) VALUES ($1, 'withdraw', $2, $3) ON CONFLICT DO NOTHING RETURNING 1`, [userId, ref, -take]);
  if (ins.rows.length) await c.query('UPDATE users SET snow = greatest(snow - $2, 0) WHERE id = $1', [userId, take]);
}

// ---------- State ----------

async function prizeCards(c: Queryable, ids: string[]) {
  if (!ids.length) return [];
  const { rows } = await c.query<{ id: string; name: string; image: string; price: string }>('SELECT id, name, image, price FROM brainrots WHERE id = ANY($1)', [ids]);
  const by = new Map(rows.map((r) => [r.id, { id: r.id, name: r.name, image: r.image, price: num(r.price) }]));
  return ids.map((id) => by.get(id)).filter((x): x is NonNullable<typeof x> => !!x);
}

async function stateOf(c: Queryable, v: Viewer, cfg: WinterConfig & { bfw: [number, number][] }, now: number): Promise<WinterState> {
  const today = mskDay(now);
  const day = seasonDay(cfg, now);
  const dayStart = mskDayStart(today);
  const { rows } = await c.query<{ snow: string; cells: string[] | null; raffle: string; raffle_total: string; friends: string; today_played: string; bf_used: boolean; week: string }>(
    `SELECT u.snow,
       (SELECT array_agg(ref) FROM winter_log WHERE user_id = u.id AND kind = 'cell') AS cells,
       (SELECT count(*) FROM winter_log WHERE user_id = u.id AND kind = 'raffle') AS raffle,
       (SELECT count(*) FROM winter_log WHERE kind = 'raffle') AS raffle_total,
       (SELECT count(*) FROM winter_log WHERE user_id = u.id AND kind = 'friend') AS friends,
       (SELECT coalesce(sum(stake_value), 0) FROM drops WHERE user_id = u.id AND stake_value > 0 AND NOT demo AND created_at >= $2) AS today_played,
       (SELECT coalesce(sum(stake_value), 0) FROM drops WHERE user_id = u.id AND stake_value > 0 AND NOT demo AND created_at >= $3) AS week,
       EXISTS (SELECT 1 FROM winter_log WHERE user_id = u.id AND kind = 'bf_dep' AND ref = $4) AS bf_used
     FROM users u WHERE u.id = $1`,
    [v.id, new Date(dayStart), new Date(mskDayStart(today - 6)), String(activeWindow(cfg.bfw, now)?.[0] ?? -1)],
  );
  const r = rows[0];
  const opened = new Set((r?.cells ?? []).map(Number));
  const calendar: WinterCellView[] = CALENDAR.map((cell) => {
    const state = opened.has(cell.day) ? 'opened' : cell.day === day ? 'today' : cell.day < day ? 'missed' : 'locked';
    return { ...cell, state, ...(state === 'today' ? { played: num(r?.today_played) } : {}) };
  });
  const s = await streakDays(c, v.id);
  const streak = streakView(s.days, s.freezeUsed, today);
  const winners = await c.query<{ draw: string; place: number; first_name: string | null; name: string; image: string }>(
    `SELECT w.draw, w.place, u.first_name, b.name, b.image FROM winter_winners w JOIN users u ON u.id = w.user_id JOIN brainrots b ON b.id = w.brainrot_id ORDER BY w.draw, w.place`,
  );
  const adventPrize = cfg.adventPrize ? (await prizeCards(c, [cfg.adventPrize]))[0] ?? null : null;
  return {
    start: cfg.start,
    end: cfg.end,
    now,
    active: inSeason(cfg, now),
    snow: Math.floor(num(r?.snow)),
    day,
    streak: { ...streak, keyWeek: num(r?.week) },
    calendar,
    advent: { opened: [...opened].filter((d) => d <= ADVENT_DAYS).length, prize: adventPrize },
    shop: SHOP,
    raffle: { mine: num(r?.raffle), total: num(r?.raffle_total), prizes: await prizeCards(c, cfg.rafflePrizes), drawAt: cfg.end },
    friends: { counted: num(r?.friends), perFriend: FRIEND_SNOW, turnover: FRIEND_SNOW_TURNOVER },
    bf: {
      active: cfg.bf.enabled ? activeWindow(cfg.bfw, now) : null,
      next: cfg.bf.enabled ? nextWindow(cfg.bfw, now) : null,
      depositPercent: cfg.bf.depositPercent,
      depositCap: cfg.bf.depositCap,
      snowMult: cfg.bf.snowMult,
      depositUsed: r?.bf_used === true,
    },
    winners: winners.rows.map((w) => ({ draw: w.draw, place: w.place, name: w.first_name ?? 'Игрок', brainrot: w.name, image: w.image })),
  };
}

export async function winterState(v: Viewer) {
  await ensureSchema();
  return tx(async (c) => stateOf(c, v, await winterConfig(c), Date.now()));
}

/** Is a Black Friday running right now (the black case, the look)? */
export async function blackFridayNow(c: Queryable = db, now = Date.now()) {
  const cfg = await winterConfig(c);
  return cfg.bf.enabled && !!activeWindow(cfg.bfw, now);
}

// ---------- Tick ----------

/** Friends who played FRIEND_SNOW_TURNOVER B in the season's 12 % games: their referrer gets the flakes once. */
export async function creditWinterFriends() {
  return creditFriends(await winterConfig());
}

async function creditFriends(cfg: WinterConfig) {
  const rows = await q<{ user_id: string }>(
    `WITH due AS (
       SELECT f.referred_by AS ref_id, f.id AS friend_id FROM users f
       WHERE f.referred_by IS NOT NULL AND ${notStaff('f.id')}
         AND (SELECT coalesce(sum(d.stake_value), 0) FROM drops d WHERE d.user_id = f.id AND d.game IN (${HOUSE})
              AND d.stake_value > 0 AND NOT d.demo AND d.created_at >= $1 AND d.created_at < $2) >= $3
         AND NOT EXISTS (SELECT 1 FROM winter_log l WHERE l.user_id = f.referred_by AND l.kind = 'friend' AND l.ref = f.id::text)
       LIMIT 500
     ), ins AS (
       INSERT INTO winter_log (user_id, kind, ref, amount) SELECT ref_id, 'friend', friend_id::text, $4 FROM due ON CONFLICT DO NOTHING RETURNING user_id
     )
     UPDATE users u SET snow = u.snow + $4 * x.n FROM (SELECT user_id, count(*) AS n FROM ins GROUP BY user_id) x WHERE u.id = x.user_id RETURNING u.id AS user_id`,
    [new Date(cfg.start), new Date(cfg.end), FRIEND_SNOW_TURNOVER, FRIEND_SNOW],
  );
  for (const r of rows) touch(num(r.user_id), 'me');
  return rows.length;
}

/** A Friday race (deposit race over the window) once per window, when prizes are set. */
async function startFridayRace(cfg: WinterConfig & { bfw: [number, number][] }, now: number) {
  const win = cfg.bf.enabled ? activeWindow(cfg.bfw, now) : null;
  if (!win || !cfg.bf.racePrizes.length) return null;
  return tx(async (c) => {
    const flag = `bf_race_${win[0]}`;
    const ins = await c.query(`INSERT INTO settings (key, value) VALUES ($1, 'true'::jsonb) ON CONFLICT DO NOTHING RETURNING 1`, [flag]);
    if (!ins.rows.length) return null;
    const { rows } = await c.query<{ id: string }>(
      `INSERT INTO giveaways (kind, title, description, conditions, starts_at, ends_at, min_deposit, need_channel, created_by)
       VALUES ('deposit_race', '🖤 Пятничная гонка', 'Гонка пополнений Чёрной пятницы: чем больше пополнил за пятницу — тем выше место.',
               'Считаются пополнения за Чёрную пятницу минус выводы', $1, $2, 0, false, 0) RETURNING id`,
      [new Date(win[0]), new Date(win[1])],
    );
    const id = rows[0]!.id;
    let place = 1;
    for (const b of cfg.bf.racePrizes) {
      const ok = await c.query(`SELECT 1 FROM brainrots WHERE id = $1`, [b]);
      if (!ok.rows.length) continue;
      await c.query('INSERT INTO giveaway_prizes (giveaway_id, place, brainrot_id) VALUES ($1, $2, $3)', [id, place++, b]);
    }
    return num(id);
  });
}

/** Weighted draw without repeats: each entry is (user, weight). */
function drawWeighted(entries: { userId: number; weight: number }[], places: number) {
  const pool = entries.filter((e) => e.weight > 0);
  const out: number[] = [];
  while (out.length < places && pool.length) {
    const total = pool.reduce((s, e) => s + e.weight, 0);
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    let x = (buf[0]! / 2 ** 32) * total;
    let i = 0;
    for (; i < pool.length - 1; i++) {
      x -= pool[i]!.weight;
      if (x < 0) break;
    }
    out.push(pool[i]!.userId);
    pool.splice(i, 1);
  }
  return out;
}

async function settleDraw(draw: 'advent' | 'raffle', prizes: string[], entries: { userId: number; weight: number }[]) {
  if (!prizes.length) return [];
  const done = await one<{ n: string }>(`SELECT count(*) AS n FROM winter_winners WHERE draw = $1`, [draw]);
  if (num(done?.n)) return [];
  const winners = drawWeighted(entries, prizes.length);
  const paid = await tx(async (c) => {
    await c.query(`SELECT pg_advisory_xact_lock(hashtext('winter-draw-' || $1))`, [draw]);
    if ((await c.query(`SELECT 1 FROM winter_winners WHERE draw = $1`, [draw])).rows.length) return [];
    const out: { userId: number; brainrotId: string; place: number }[] = [];
    for (let k = 0; k < winners.length; k++) {
      const userId = winners[k]!;
      const brainrotId = prizes[k]!;
      const [itemId] = await giveItems(c, userId, brainrotId, `winter:${draw}`);
      await addItemWager(c, userId, brainrotId);
      await c.query('INSERT INTO winter_winners (draw, place, user_id, brainrot_id, item_id) VALUES ($1, $2, $3, $4, $5)', [draw, k + 1, userId, brainrotId, itemId ?? null]);
      out.push({ userId, brainrotId, place: k + 1 });
    }
    return out;
  });
  if (paid.length) {
    const names = new Map((await q<{ id: string; name: string }>('SELECT id, name FROM brainrots WHERE id = ANY($1)', [paid.map((p) => p.brainrotId)])).map((r) => [r.id, r.name]));
    await afterResponse(async () => {
      for (const p of paid) {
        const what = draw === 'advent' ? 'суперприз адвент-календаря' : `${p.place}-е место в новогоднем розыгрыше`;
        await notify(p.userId, `🎄 Ты выиграл ${what}: <b>${names.get(p.brainrotId) ?? 'брейнрот'}</b> — он уже в инвентаре!`).catch(() => false);
      }
    });
    broadcast('giveaways');
  }
  return paid;
}

export async function winterTick(now = Date.now()) {
  await ensureSchema();
  const out: Record<string, unknown> = {};
  if (await refreshWindows(db, now)) {
    await bumpCatalogVersion();
    broadcast('catalog');
    out.windows = true;
  }
  const cfg = await winterConfig();
  out.race = await startFridayRace(cfg, now);
  if (inSeason(cfg, now) && new Date(now).getUTCMinutes() % 5 === 2) out.friends = await creditFriends(cfg);
  // The advent super prize: after the 25th, among those who opened all 25 cells.
  const adventEnd = mskDayStart(mskDay(cfg.start) + ADVENT_DAYS);
  if (now >= adventEnd && cfg.adventPrize) {
    const rows = await q<{ user_id: string }>(
      `SELECT user_id FROM winter_log WHERE kind = 'cell' AND ref::int <= $1 AND ${notStaff('user_id')} GROUP BY user_id HAVING count(*) >= $1`,
      [ADVENT_DAYS],
    );
    out.advent = await settleDraw('advent', [cfg.adventPrize], rows.map((r) => ({ userId: num(r.user_id), weight: 1 })));
  }
  // The raffle at the season's end: one chance per ticket.
  if (now >= cfg.end && cfg.rafflePrizes.length) {
    const rows = await q<{ user_id: string; n: string }>(`SELECT user_id, count(*) AS n FROM winter_log WHERE kind = 'raffle' AND ${notStaff('user_id')} GROUP BY user_id`);
    out.raffle = await settleDraw('raffle', cfg.rafflePrizes, rows.map((r) => ({ userId: num(r.user_id), weight: num(r.n) })));
  }
  return out;
}

// ---------- Admin (owners) ----------

function assertOwner(v: Viewer) {
  if (!v.isOwner) throw forbidden('Только владельцы');
}

export async function adminWinter(v: Viewer) {
  assertOwner(v);
  await ensureSchema();
  const cfg = await winterConfig();
  const now = Date.now();
  const stats = await one<{ snow: string; holders: string; cells: string; streaks: string; raffle: string; bf_paid: string; bf_count: string }>(
    `SELECT (SELECT coalesce(sum(snow), 0) FROM users) AS snow, (SELECT count(*) FROM users WHERE snow > 0) AS holders,
       (SELECT count(*) FROM winter_log WHERE kind = 'cell') AS cells, (SELECT count(*) FROM winter_log WHERE kind = 'day') AS streaks,
       (SELECT count(*) FROM winter_log WHERE kind = 'raffle') AS raffle,
       (SELECT coalesce(sum((meta->>'bonus')::numeric), 0) FROM winter_log WHERE kind = 'bf_dep') AS bf_paid,
       (SELECT count(*) FROM winter_log WHERE kind = 'bf_dep') AS bf_count`,
  );
  return {
    config: cfg,
    windows: cfg.bfw,
    active: activeWindow(cfg.bfw, now),
    next: nextWindow(cfg.bfw, now),
    stats: {
      snow: Math.floor(num(stats?.snow)),
      holders: num(stats?.holders),
      cells: num(stats?.cells),
      streaks: num(stats?.streaks),
      raffleTickets: num(stats?.raffle),
      bfBonusPaid: num(stats?.bf_paid),
      bfBonuses: num(stats?.bf_count),
    },
    test: isTestStage(),
  };
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Owners: season dates, Black Friday switches, skips / moves, «запустить сейчас» / «остановить», prizes. */
export async function setWinter(v: Viewer, body: Body) {
  assertOwner(v);
  await ensureSchema();
  const now = Date.now();
  await tx(async (c) => {
    const { rows } = await c.query<{ value: Stored }>(`SELECT value FROM settings WHERE key = 'winter' FOR UPDATE`);
    const stored: Stored = rows[0]?.value ?? {};
    const cfg = normalize(stored);
    const action = str(body.action, 'действие', 1, 20);
    const date = (x: unknown) => {
      const d = str(x, 'дата', 10, 10);
      if (!ISO.test(d)) throw bad('invalid', 'Дата в виде 2026-12-04');
      return d;
    };
    const brainrots = async (x: unknown) => {
      const list = Array.isArray(x) ? x.map((s) => String(s)).filter(Boolean).slice(0, 10) : [];
      if (list.length) {
        const { rows: ok } = await c.query<{ id: string }>('SELECT id FROM brainrots WHERE id = ANY($1)', [list]);
        const okSet = new Set(ok.map((r) => r.id));
        const missing = list.filter((id) => !okSet.has(id));
        if (missing.length) throw bad('invalid', `Нет таких брейнротов: ${missing.join(', ')}`);
      }
      return list;
    };
    switch (action) {
      case 'bf_toggle':
        cfg.bf.enabled = body.enabled === true;
        break;
      case 'bf_params':
        cfg.bf.depositPercent = int(body.depositPercent, 'процент', 0, 100);
        cfg.bf.depositCap = int(body.depositCap, 'потолок', 0, 100_000);
        cfg.bf.snowMult = int(body.snowMult, 'множитель снежинок', 1, 10);
        break;
      case 'bf_skip': {
        const d = date(body.date);
        cfg.bf.skip = body.on === false ? cfg.bf.skip.filter((x) => x !== d) : [...new Set([...cfg.bf.skip, d])];
        break;
      }
      case 'bf_move': {
        const from = date(body.from);
        if (body.to === null || body.to === '') delete cfg.bf.moves[from];
        else cfg.bf.moves[from] = date(body.to);
        break;
      }
      case 'bf_now': {
        const hours = int(body.hours ?? 24, 'часы', 1, 72);
        cfg.bf.extra = [...cfg.bf.extra, [now, now + hours * 3_600_000]];
        cfg.bf.enabled = true;
        break;
      }
      case 'bf_stop': {
        // Ends the running window now: a hand-started one is cut, a Friday is skipped.
        const handStarted = cfg.bf.extra.some(([a, b]) => now >= a && now < b);
        cfg.bf.extra = cfg.bf.extra.map(([a, b]): [number, number] => (now >= a && now < b ? [a, now] : [a, b])).filter(([a, b]) => b > a);
        const win = activeWindow(stored.bfw ?? [], now);
        if (win && !handStarted) {
          // A scheduled Friday (maybe moved to another day): skip the Friday it came from.
          const d = dateOfDay(mskDay(win[0]));
          const from = Object.entries(cfg.bf.moves).find(([, to]) => to === d)?.[0];
          cfg.bf.skip = [...new Set([...cfg.bf.skip, from ?? d])];
        }
        break;
      }
      case 'bf_race':
        cfg.bf.racePrizes = await brainrots(body.prizes);
        break;
      case 'raffle':
        cfg.rafflePrizes = await brainrots(body.prizes);
        break;
      case 'advent_prize': {
        const list = await brainrots(body.prize ? [body.prize] : []);
        cfg.adventPrize = list[0] ?? null;
        break;
      }
      case 'dates': {
        const start = date(body.start);
        const end = date(body.end);
        const a = mskDayStart(dayOfDate(start));
        const b = mskDayStart(dayOfDate(end));
        if (b <= a) throw bad('invalid', 'Конец сезона раньше начала');
        cfg.start = a;
        cfg.end = b;
        break;
      }
      default:
        throw bad('invalid', 'Неизвестное действие');
    }
    const bfw = blackFridayWindows(cfg.bf, now, 8).filter(([, b]) => b > now - 7 * 86_400_000);
    await saveStored(c, { ...stored, ...cfg, bfw });
    await c.query('INSERT INTO admin_log (admin_id, action, details) VALUES ($1, $2, $3::jsonb)', [v.id, `winter_${action}`, JSON.stringify(body)]);
  });
  await bumpCatalogVersion();
  broadcast('catalog');
  return adminWinter(v);
}
