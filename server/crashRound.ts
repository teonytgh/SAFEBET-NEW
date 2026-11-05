import { ensureSchema } from './autoMigrate';
import { num, one, q, tx } from './db';
import { notStaff } from './staff';
import { setSetting } from './settings';
import { CRASH_BET_MS, CRASH_PAUSE_MS, generateCrashPoint, msToReach } from '../shared/crash';

/**
 * One shared Crash round for everybody (2026-11-05, the owner: «каждые 10 сек летело, обратный таймер, все видят игры
 * других, на следующий ставил»). A round is a countdown of CRASH_BET_MS (bets), the flight until its crash point, and
 * CRASH_PAUSE_MS showing the result; the next countdown starts right after. The schedule follows from the state alone:
 * round k+1 starts its flight at end(k) + pause + countdown, so a bet on the next round knows its start and crash point
 * at once. The crash points are drawn when a round is created and never leave the server before the round ends — each
 * bet stores its round's start and crash point in its own crash_rounds row, so a bet is settled by its row alone.
 */
export interface CrashState {
  k: number;
  flightStart: number;
  cp: number;
  nextCp: number;
  history: number[];
}

const endOf = (s: Pick<CrashState, 'flightStart' | 'cp'>) => s.flightStart + msToReach(s.cp);
/** After this long with nobody looking, the schedule restarts from now instead of replaying the missed rounds. */
const IDLE_RESET_MS = 10 * 60_000;

async function load(): Promise<CrashState | null> {
  const row = await one<{ value: CrashState }>(`SELECT value FROM settings WHERE key = 'crash_global'`).catch(() => undefined);
  const v = row?.value;
  return v && typeof v.k === 'number' ? v : null;
}

/** The current round (advanced to now under a lock when it is over). */
export async function crashState(): Promise<CrashState> {
  const s = await load();
  if (s && Date.now() < endOf(s) + CRASH_PAUSE_MS) return s;
  return tx(async (c) => {
    await c.query('SELECT pg_advisory_xact_lock(7731001)');
    const { rows } = await c.query<{ value: CrashState }>(`SELECT value FROM settings WHERE key = 'crash_global'`);
    let st = rows[0]?.value && typeof rows[0].value.k === 'number' ? rows[0].value : null;
    const now = Date.now();
    if (!st || now - endOf(st) > IDLE_RESET_MS) {
      st = { k: (st?.k ?? 0) + 1, flightStart: now + CRASH_BET_MS, cp: st?.nextCp ?? generateCrashPoint(), nextCp: generateCrashPoint(), history: st?.history ?? [] };
    }
    while (now >= endOf(st) + CRASH_PAUSE_MS) {
      st = {
        k: st.k + 1,
        flightStart: endOf(st) + CRASH_PAUSE_MS + CRASH_BET_MS,
        cp: st.nextCp,
        nextCp: generateCrashPoint(),
        history: [st.cp, ...st.history].slice(0, 15),
      };
    }
    await setSetting(c, 'crash_global', st);
    return st;
  });
}

/** Where a bet placed now goes: this round while its countdown runs, else the next one. */
export function betTarget(s: CrashState, now = Date.now()) {
  if (now < s.flightStart - 300) return { k: s.k, flightStart: s.flightStart, cp: s.cp };
  return { k: s.k + 1, flightStart: endOf(s) + CRASH_PAUSE_MS + CRASH_BET_MS, cp: s.nextCp };
}

export type CrashPhaseShared = 'betting' | 'flying' | 'crashed';

/** What every app sees: the phase, the times, the crash point once it happened, and everybody's bets. */
export async function crashRoundView(viewerId: number) {
  await ensureSchema();
  const s = await crashState();
  const now = Date.now();
  const end = endOf(s);
  const phase: CrashPhaseShared = now < s.flightStart ? 'betting' : now < end ? 'flying' : 'crashed';
  const bets = await q<{
    id: string;
    user_id: string;
    round_no: string;
    brainrot_id: string;
    stake_value: string;
    auto_cashout: string | null;
    status: string;
    cashed_at: string | null;
    crash_point: string;
    started_at: string;
    first_name: string;
    last_name: string | null;
    photo_url: string | null;
  }>(
    `SELECT r.id, r.user_id, r.round_no, r.brainrot_id, r.stake_value, r.auto_cashout, r.status, r.cashed_at, r.crash_point, r.started_at,
            u.first_name, u.last_name, u.photo_url
     FROM crash_rounds r JOIN users u ON u.id = r.user_id
     WHERE r.round_no IN ($1, $2) AND NOT coalesce(r.demo, false) AND (r.user_id = $3 OR ${notStaff('r.user_id')})
     ORDER BY r.stake_value DESC LIMIT 60`,
    [s.k, s.k + 1, viewerId],
  );
  const shown = (b: (typeof bets)[number]) => {
    const started = Date.parse(b.started_at);
    const cp = Number(b.crash_point);
    const auto = b.auto_cashout === null ? null : Number(b.auto_cashout);
    // An auto cash-out that the clock has already passed counts as cashed even before anyone settled the row.
    let cashedAt = b.cashed_at === null ? null : Number(b.cashed_at);
    if (cashedAt === null && auto !== null && auto <= cp && now >= started + msToReach(auto)) cashedAt = auto;
    const lost = cashedAt === null && (b.status === 'crashed' || now >= started + msToReach(cp));
    return {
      id: num(b.id),
      me: num(b.user_id) === viewerId,
      round: num(b.round_no),
      name: [b.first_name, b.last_name].filter(Boolean).join(' ').slice(0, 24),
      photo: b.photo_url,
      brainrotId: b.brainrot_id,
      stake: num(b.stake_value),
      auto: b.user_id && num(b.user_id) === viewerId ? auto : null,
      cashedAt,
      lost,
    };
  };
  const all = bets.map(shown);
  return {
    k: s.k,
    phase,
    serverNow: now,
    flightStart: s.flightStart,
    nextFlightStart: end + CRASH_PAUSE_MS + CRASH_BET_MS,
    /** Only once the rocket is gone. */
    crashPoint: phase === 'crashed' ? s.cp : null,
    crashAt: phase === 'crashed' ? end : null,
    history: phase === 'crashed' ? [s.cp, ...s.history].slice(0, 15) : s.history,
    bets: all.filter((b) => b.round === s.k),
    next: all.filter((b) => b.round === s.k + 1),
  };
}

/** Long-poll: answers at the next phase change or after 3 s (others' bets and cash-outs), whichever comes first. */
export async function waitCrashRound(viewerId: number, sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))) {
  const s = await crashState();
  const now = Date.now();
  const end = endOf(s);
  const boundary = [s.flightStart, end, end + CRASH_PAUSE_MS].find((t) => t > now + 30) ?? now + 3000;
  await sleep(Math.max(30, Math.min(3000, boundary - now)));
  return crashRoundView(viewerId);
}
