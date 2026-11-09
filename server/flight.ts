/**
 * Brainrot Flight (2026-11-09, rules and honesty notes in shared/flight.ts). A press of «Лететь» is ONE transaction:
 * the bet is taken, the whole flight is drawn from the player's «Честная игра» pair (`fairStream`), the payout is
 * credited and the round is stored — all before the app shows a single frame. A lost answer or a closed app never loses
 * money: the flight is already settled, `GET /api/flight/round/:requestId` gives it back, and a repeated press with the
 * same requestId returns the stored flight instead of charging again.
 */
import { FLIGHT_MAX_MULT, FLIGHT_MIN_BET, FLIGHT_SPEEDS, landChance, playFlight, type FlightScript, type FlightSpeed } from '../shared/flight';
import { round2 } from '../shared/money';
import type { Viewer } from './auth';
import { assertActive } from './auth';
import { ensureSchema } from './autoMigrate';
import { num, one, q, tx, type Queryable } from './db';
import { addCoins, recordDrop, spendCoins } from './economy';
import { bad, forbidden, notFound } from './errors';
import { fairStream } from './fair';
import { setSetting } from './settings';
import { notStaff } from './staff';
import { displayName } from './users';
import { bool, money, oneOf, str, type Body } from './validate';

export interface FlightConfig {
  enabled: boolean;
  /** Return to player, 0.80…0.97 (owners only). */
  rtp: number;
  minBet: number;
  maxBet: number;
  /** The most one flight may pay, in coins. */
  maxWin: number;
}

export const DEFAULT_FLIGHT: FlightConfig = { enabled: true, rtp: 0.94, minBet: FLIGHT_MIN_BET, maxBet: 5000, maxWin: 250_000 };
export const FLIGHT_RTP_MIN = 0.8;
export const FLIGHT_RTP_MAX = 0.97;

export async function flightConfig(c?: Queryable): Promise<FlightConfig> {
  const row = c
    ? (await c.query<{ value: Partial<FlightConfig> }>(`SELECT value FROM settings WHERE key = 'flight'`)).rows[0]
    : await one<{ value: Partial<FlightConfig> }>(`SELECT value FROM settings WHERE key = 'flight'`);
  const v = { ...DEFAULT_FLIGHT, ...(row?.value ?? {}) };
  return {
    enabled: v.enabled !== false,
    rtp: Math.min(FLIGHT_RTP_MAX, Math.max(FLIGHT_RTP_MIN, Number(v.rtp) || DEFAULT_FLIGHT.rtp)),
    // The floor is the owner's rule: never under 15 coins, whatever is stored.
    minBet: Math.max(FLIGHT_MIN_BET, Number(v.minBet) || FLIGHT_MIN_BET),
    maxBet: Math.max(FLIGHT_MIN_BET, Number(v.maxBet) || DEFAULT_FLIGHT.maxBet),
    maxWin: Math.max(FLIGHT_MIN_BET, Number(v.maxWin) || DEFAULT_FLIGHT.maxWin),
  };
}

/** Brainrots sorted by price (mutated copies too), cached per isolate for a minute: a pickup shows a real catalog
 * brainrot whose price is what it adds. The price is fixed in the stored script, so a stale cache never moves money. */
let shelf: { at: number; items: { id: string; price: number }[] } | null = null;
async function brainrotShelf(c: Queryable) {
  if (shelf && Date.now() - shelf.at < 60_000) return shelf.items;
  const { rows } = await c.query<{ id: string; price: string }>(
    `SELECT id, price FROM brainrots WHERE status = 'active' AND kind = 'brainrot' AND price > 0 ORDER BY price`,
  );
  shelf = { at: Date.now(), items: rows.map((r) => ({ id: r.id, price: num(r.price) })) };
  return shelf.items;
}

/**
 * A brainrot worth about `target`: one of those within ±15 % (picked with the round's own next number), else none —
 * then the pickup is plain coins of exactly the target. Never a far-off price, which would move the RTP.
 */
export function brainrotNear(items: { id: string; price: number }[], target: number, r: number) {
  let lo = 0;
  let hi = items.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (items[mid]!.price < target * 0.85) lo = mid + 1;
    else hi = mid;
  }
  let end = lo;
  while (end < items.length && items[end]!.price <= target * 1.15) end++;
  if (end === lo) return null;
  return items[lo + Math.min(end - lo - 1, Math.floor(r * (end - lo)))]!;
}

type RoundRow = { id: string; bet: string; speed: FlightSpeed; script: FlightScript; payout: string; demo: boolean; created_at: string };

const view = (r: RoundRow, balance?: number) => ({
  id: num(r.id),
  bet: num(r.bet),
  speed: r.speed,
  script: r.script,
  payout: num(r.payout),
  demo: r.demo,
  balance,
});

function requestIdOf(raw: unknown) {
  const id = str(raw, 'запрос', 8, 64);
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw bad('invalid', 'Неверный запрос');
  return id;
}

const stored = (userId: number, requestId: string) =>
  one<RoundRow>('SELECT * FROM flight_rounds WHERE user_id = $1 AND request_id = $2', [userId, requestId]);

async function balanceOf(userId: number) {
  return num((await one<{ balance: string }>('SELECT balance FROM users WHERE id = $1', [userId]))?.balance);
}

/** POST /api/flight/play {bet, speed, requestId}. */
export async function playFlightRound(v: Viewer, body: Body) {
  assertActive(v);
  await ensureSchema();
  const requestId = requestIdOf(body.requestId);
  const speed = oneOf<FlightSpeed>(body.speed, 'скорость', FLIGHT_SPEEDS);
  const bet = money(body.bet, 'ставка', 0.01, 10_000_000);
  try {
    const row = await tx(async (c) => {
      const cfg = await flightConfig(c);
      if (!cfg.enabled) throw bad('flight_off', 'Brainrot Flight сейчас на техобслуживании');
      if (bet < cfg.minBet) throw bad('min_bet', `Минимальная ставка — ${cfg.minBet} B`);
      if (bet > cfg.maxBet) throw bad('max_bet', `Максимальная ставка — ${cfg.maxBet.toLocaleString('ru-RU')} B`);
      // Charged first: no coins, no flight (the balance can't go below zero — spendCoins checks it under a row lock).
      const { demo } = await spendCoins(c, v.id, bet);
      const items = await brainrotShelf(c);
      const { rng, fair } = await fairStream(c, v.id);
      const script = playFlight(speed, bet, cfg.rtp, rng, (target) => brainrotNear(items, target, rng()), cfg.maxWin);
      if (script.payout > 0) await addCoins(c, v.id, script.payout, demo);
      await recordDrop(c, {
        userId: v.id,
        game: 'flight',
        win: script.payout > bet,
        stakeValue: bet,
        coins: script.payout,
        payoutValue: script.payout,
        meta: { speed, landed: script.landed, fair: fair ? { ...fair, stream: true } : undefined },
        demo,
      });
      const { rows } = await c.query<RoundRow>(
        `INSERT INTO flight_rounds (user_id, request_id, bet, speed, rtp, script, payout, demo)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8) RETURNING *`,
        [v.id, requestId, bet, speed, cfg.rtp, JSON.stringify(script), script.payout, demo],
      );
      return rows[0]!;
    });
    return view(row, await balanceOf(v.id));
  } catch (e) {
    // The same press again (a retry after a lost answer, or two copies at once): the unique key rolled the second
    // transaction back whole — nothing charged — and the first flight is returned.
    const done = await stored(v.id, requestId);
    if (done) return view(done, await balanceOf(v.id));
    throw e;
  }
}

/** GET /api/flight/round/:requestId — a flight whose answer was lost on the way (404: it never happened, nothing taken). */
export async function flightRound(v: Viewer, requestIdParam: string) {
  await ensureSchema();
  const row = await stored(v.id, requestIdOf(requestIdParam));
  if (!row) throw notFound('Полёта не было — монеты не списаны');
  return view(row);
}

/** GET /api/flight — the rules the page needs and the player's last flights. */
export async function flightState(v: Viewer) {
  await ensureSchema();
  const cfg = await flightConfig();
  const rows = await q<RoundRow>('SELECT * FROM flight_rounds WHERE user_id = $1 ORDER BY id DESC LIMIT 15', [v.id]);
  return {
    enabled: cfg.enabled,
    rtp: cfg.rtp,
    minBet: cfg.minBet,
    maxBet: cfg.maxBet,
    maxWin: cfg.maxWin,
    maxMult: FLIGHT_MAX_MULT,
    landChance: Object.fromEntries(FLIGHT_SPEEDS.map((s) => [s, round2(landChance(s, cfg.rtp) * 100)])),
    history: rows.map((r) => ({ id: num(r.id), bet: num(r.bet), speed: r.speed, payout: num(r.payout), landed: r.script.landed, demo: r.demo, at: Date.parse(r.created_at) })),
  };
}

// ---------- admin ----------

/** GET /api/admin/flight: the settings, results per period and speed, the last 50 flights. Staff and demo are left out. */
export async function adminFlight() {
  await ensureSchema();
  const cfg = await flightConfig();
  const stats = await q<{ period: string; speed: string; rounds: string; staked: string; paid: string; landed: string; players: string; best: string }>(
    `WITH r AS (
       SELECT fr.* FROM flight_rounds fr WHERE NOT fr.demo AND ${notStaff('fr.user_id')}
     ), p AS (SELECT * FROM (VALUES ('day', interval '1 day'), ('week', interval '7 days'), ('all', interval '100 years')) AS p(period, span))
     SELECT p.period, coalesce(r.speed, 'all') AS speed, count(r.id) AS rounds, coalesce(sum(r.bet), 0) AS staked,
            coalesce(sum(r.payout), 0) AS paid, count(r.id) FILTER (WHERE (r.script->>'landed')::boolean) AS landed,
            count(DISTINCT r.user_id) AS players, coalesce(max(r.payout), 0) AS best
     FROM p LEFT JOIN r ON r.created_at > now() - p.span
     GROUP BY GROUPING SETS ((p.period), (p.period, r.speed))`,
  );
  const last = await q<RoundRow & { user_id: string; first_name: string | null; last_name: string | null; username: string | null }>(
    `SELECT fr.*, u.first_name, u.last_name, u.username FROM flight_rounds fr JOIN users u ON u.id = fr.user_id
     ORDER BY fr.id DESC LIMIT 50`,
  );
  return {
    config: cfg,
    rtpRange: [FLIGHT_RTP_MIN, FLIGHT_RTP_MAX],
    stats: stats
      .filter((s) => s.speed !== null)
      .map((s) => ({
        period: s.period,
        speed: s.speed,
        rounds: num(s.rounds),
        staked: num(s.staked),
        paid: num(s.paid),
        landed: num(s.landed),
        players: num(s.players),
        best: num(s.best),
      })),
    last: last.map((r) => ({
      id: num(r.id),
      userId: num(r.user_id),
      name: displayName({ first_name: r.first_name, last_name: r.last_name, username: r.username, id: r.user_id } as unknown as Parameters<typeof displayName>[0]),
      bet: num(r.bet),
      speed: r.speed,
      payout: num(r.payout),
      landed: r.script.landed,
      events: r.script.events.length,
      demo: r.demo,
      at: Date.parse(r.created_at),
    })),
  };
}

/** POST /api/admin/flight {enabled, minBet, maxBet, maxWin, rtp}: the RTP only by an owner. Logged. */
export async function setFlightConfig(admin: Viewer, body: Body) {
  await ensureSchema();
  return tx(async (c) => {
    const cur = await flightConfig(c);
    const next: FlightConfig = {
      enabled: body.enabled === undefined ? cur.enabled : bool(body.enabled),
      minBet: body.minBet === undefined ? cur.minBet : money(body.minBet, 'минимальная ставка', FLIGHT_MIN_BET, 1_000_000),
      maxBet: body.maxBet === undefined ? cur.maxBet : money(body.maxBet, 'максимальная ставка', FLIGHT_MIN_BET, 10_000_000),
      maxWin: body.maxWin === undefined ? cur.maxWin : money(body.maxWin, 'максимальный выигрыш', FLIGHT_MIN_BET, 100_000_000),
      rtp: cur.rtp,
    };
    if (body.rtp !== undefined && Number(body.rtp) !== cur.rtp) {
      if (!admin.isOwner) throw forbidden('RTP меняет только владелец');
      const rtp = Number(body.rtp);
      if (!Number.isFinite(rtp) || rtp < FLIGHT_RTP_MIN || rtp > FLIGHT_RTP_MAX) {
        throw bad('invalid', `RTP — от ${FLIGHT_RTP_MIN * 100} до ${FLIGHT_RTP_MAX * 100} %`);
      }
      next.rtp = Math.round(rtp * 10_000) / 10_000;
    }
    if (next.maxBet < next.minBet) throw bad('invalid', 'Максимальная ставка меньше минимальной');
    await setSetting(c, 'flight', next);
    await c.query('INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, NULL, $3::jsonb)', [
      admin.id,
      'flight_config',
      JSON.stringify({ from: cur, to: next }),
    ]);
    return { config: next };
  });
}
