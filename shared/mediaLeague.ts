/**
 * «Медиа-лига» (2026-11-07, the owner: «рейтинг, чтоб никто не ленился… за неактив падал… без наград, только
 * рейтинг»). Rating points (RP) come from work an admin approved; without new content they cool down. Nothing is paid.
 */

export const LEAGUE_POINTS = {
  /** An approved video: base + 1 per 1 000 views, at most +30. */
  video: 10,
  videoPerViews: 1000,
  /** An approved stream: base + 1 per 10 viewers at the peak, at most +30. */
  stream: 15,
  streamPerViewers: 10,
  extraCap: 30,
  /** A friend who came by the partner's link and played at least FRIEND_PLAYED B. */
  friend: 3,
} as const;

export const FRIEND_PLAYED = 50;

/** Days without approved content before cooling starts, and how fast it goes. */
export const COOL_START_DAYS = 3;
export const COOL_FAST_DAYS = 7;
export const COOL_SLOW = 0.02;
export const COOL_FAST = 0.05;
/** Stages the bot warns about. */
export const COOL_STAGES = [3, 7, 14] as const;

export const LEAGUES = [
  { id: 'bronze', label: 'Бронза', from: 0 },
  { id: 'silver', label: 'Серебро', from: 50 },
  { id: 'gold', label: 'Золото', from: 150 },
  { id: 'diamond', label: 'Алмаз', from: 400 },
  { id: 'storm', label: 'Шторм', from: 1000 },
] as const;

export type LeagueId = (typeof LEAGUES)[number]['id'];

export function leagueOf(rp: number) {
  let l: (typeof LEAGUES)[number] = LEAGUES[0];
  for (const x of LEAGUES) if (rp >= x.from) l = x;
  const i = LEAGUES.findIndex((x) => x.id === l.id);
  return { ...l, next: LEAGUES[i + 1] ?? null };
}

export interface LeagueEvent {
  at: number;
  points: number;
  /** Approved content stops the cooling; a friend only adds points. */
  content: boolean;
}

const DAY = 86_400_000;

/** How much `days` of idleness (counted from the last content) takes off, as a factor; day 1 = the first idle day. */
function coolFactor(fromDay: number, toDay: number) {
  let f = 1;
  for (let d = fromDay + 1; d <= toDay; d++) {
    if (d > COOL_FAST_DAYS) f *= 1 - COOL_FAST;
    else if (d > COOL_START_DAYS) f *= 1 - COOL_SLOW;
  }
  return f;
}

/**
 * Replays the events: points add up, every whole day past COOL_START_DAYS since the last content takes 2 % (5 % past
 * COOL_FAST_DAYS). Deterministic — the same events always give the same rating.
 */
export function leagueRating(events: LeagueEvent[], now: number) {
  const list = [...events].sort((a, b) => a.at - b.at);
  let rp = 0;
  let lastContent: number | null = null;
  let t = list[0]?.at ?? now;
  const idleDays = (at: number) => (lastContent === null ? 0 : Math.floor((at - lastContent) / DAY));
  for (const e of list) {
    if (lastContent !== null) rp *= coolFactor(idleDays(t), idleDays(e.at));
    t = e.at;
    rp += e.points;
    if (e.content) lastContent = e.at;
  }
  if (lastContent !== null) rp *= coolFactor(idleDays(t), idleDays(now));
  const idle = lastContent === null ? null : Math.floor((now - lastContent) / DAY);
  return { rp: Math.round(rp * 10) / 10, lastContent, idle };
}

/** «🔥 в деле», «🧊 остывает», «❄️ заморожен». */
export function coolState(idle: number | null): 'hot' | 'cooling' | 'frozen' | 'new' {
  if (idle === null) return 'new';
  if (idle <= COOL_START_DAYS) return 'hot';
  return idle >= 14 ? 'frozen' : 'cooling';
}
