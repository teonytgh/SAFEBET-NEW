/**
 * «Новогодний сезон» (2026-11-28, the owner: «бонусная монета… адвент… как 7 дней… чёрная пятница каждую пятницу,
 * включать/выключать/переносить в админке… в тесте всё заранее запускать»). Rules shared by the server and the app.
 *
 * ❄ Снежинки — a season currency (users.snow, NUMERIC 2 decimals; the app shows whole flakes). Earned from real
 * stakes (the `drops_snow` trigger: 1 per 10 B in the 12 %+ games, 1 per 20 B in the rest, ×3 on a Black Friday),
 * deposits (1 per 10 B, taken back by a done withdrawal), the 7-day streak, the calendar and friends who played.
 * Spent only in «Зимняя лавка» (keys of the winter cases, raffle tickets, a title). Never coins, never withdrawn;
 * the shop closes when the season ends.
 *
 * Never in the red: 1 ❄ from stakes is ≈ 1.2 B of the house's edge; the shop pays ≈ 0.12 B a flake (the winter cases'
 * average drop ÷ their price in flakes), so stakes fund the free flakes many times over.
 */

export const SNOW_PER_B_HOUSE = 0.1; // case, battle, upgrade, fuse, dice: 1 ❄ per 10 B
export const SNOW_PER_B_OTHER = 0.05; // mines, crash, button, bottle, …: 1 ❄ per 20 B
export const SNOW_PER_DEPOSIT_B = 0.1;
export const SNOW_HOUSE_GAMES = ['case', 'battle', 'upgrade', 'fuse', 'dice'] as const;
export const FRIEND_SNOW = 50;
export const FRIEND_SNOW_TURNOVER = 300;

const DAY = 86_400_000;
const MSK = 3 * 3_600_000;
/** MSK day number of a moment and the moment a day starts. */
export const mskDay = (ms: number) => Math.floor((ms + MSK) / DAY);
export const mskDayStart = (d: number) => d * DAY - MSK;
/** «2026-12-04» → its MSK day number. */
export const dayOfDate = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / DAY);
export const dateOfDay = (d: number) => new Date(d * DAY).toISOString().slice(0, 10);

/** Default season: 1 December 00:00 MSK → 1 January 00:00 MSK. */
export const SEASON_START = mskDayStart(dayOfDate('2026-12-01')) + 90 * 60_000; // 01:30 MSK (the owner)
export const SEASON_END = mskDayStart(dayOfDate('2027-01-01'));

// ---------- 7-day streak ----------

/** Flakes for the 1st…7th day of a streak; the 7th also gives a «Снежок» key if the week saw ≥ STREAK_KEY_TURNOVER B. */
export const STREAK_SNOW = [5, 5, 10, 10, 15, 20, 40] as const;
export const STREAK_KEY_TURNOVER = 100;
export const STREAK_FREEZE_COST = 30;

/** Which day of the 7-step ladder a streak of `length` days lands on (1…7, then round again). */
export const streakStep = (length: number) => ((Math.max(1, length) - 1) % 7) + 1;

// ---------- Calendar: advent 1–25, countdown 26–30 ----------

export type CellReward =
  | { kind: 'snow'; amount: number }
  | { kind: 'tickets'; amount: number }
  | { kind: 'key'; caseId: string }
  | { kind: 'title'; amount: number };

export interface CalendarCell {
  day: number;
  /** Real stakes that MSK day needed to open it on its day. */
  play: number;
  reward: CellReward;
  /** 26–30: «Отсчёт до Нового года». */
  countdown?: boolean;
}

export const WINTER_CASES = {
  snow: 'winter-snow',
  tree: 'winter-tree',
  santa: 'winter-santa',
} as const;
export const BLACK_CASE = 'black-friday';

const s = (day: number, amount: number, play = 0): CalendarCell => ({ day, play, reward: { kind: 'snow', amount } });
const t = (day: number, amount: number): CalendarCell => ({ day, play: 0, reward: { kind: 'tickets', amount } });
const k = (day: number, caseId: string): CalendarCell => ({ day, play: 0, reward: { kind: 'key', caseId } });

export const CALENDAR: CalendarCell[] = [
  s(1, 10), t(2, 10), s(3, 15), k(4, WINTER_CASES.snow), s(5, 15),
  t(6, 15), s(7, 20), s(8, 20), t(9, 20), k(10, WINTER_CASES.snow),
  s(11, 25), s(12, 25), t(13, 25), s(14, 30), k(15, WINTER_CASES.snow),
  s(16, 30), t(17, 30), s(18, 35), s(19, 35), k(20, WINTER_CASES.tree),
  s(21, 40), t(22, 40), s(23, 45), s(24, 50),
  // The 25th: the «Снеговик» title + 60 ❄, and a place in the super-prize draw for those who opened all 25.
  { day: 25, play: 0, reward: { kind: 'title', amount: 60 } },
  { ...s(26, 60, 100), countdown: true },
  { ...s(27, 70, 150), countdown: true },
  { ...s(28, 80, 200), countdown: true },
  { ...s(29, 90, 250), countdown: true },
  { ...s(30, 100, 300), countdown: true },
];
export const ADVENT_DAYS = 25;
/** The advent is free (the owner, 2026-11-29: «адвент календарь сделай бесплатной»): today's cell and a passed one open for nothing. */
export const MISSED_CELL_COST = 0;
export const WINTER_TITLE = 'Снеговик';
export const WINTER_TITLE_KING = 'Снежный король';

// ---------- Shop ----------

export type ShopItemId = 'key-snow' | 'key-tree' | 'key-santa' | 'raffle' | 'title-king';
export interface ShopItem {
  id: ShopItemId;
  name: string;
  text: string;
  price: number;
  caseId?: string;
}
export const SHOP: ShopItem[] = [
  { id: 'key-snow', name: 'Кейс «Снежок»', text: 'Одно открытие зимнего кейса', price: 150, caseId: WINTER_CASES.snow },
  { id: 'key-tree', name: 'Кейс «Ёлка»', text: 'Одно открытие, призы крупнее', price: 400, caseId: WINTER_CASES.tree },
  { id: 'key-santa', name: 'Кейс «Подарок Санты»', text: 'Самый дорогой зимний кейс', price: 1000, caseId: WINTER_CASES.santa },
  { id: 'raffle', name: 'Билет розыгрыша', text: 'Новогодний розыгрыш 31 декабря', price: 100 },
  { id: 'title-king', name: 'Титул «Снежный король»', text: 'Навсегда в профиле', price: 500 },
];
export const MAX_RAFFLE_TICKETS_PER_BUY = 10;

// ---------- Black Friday ----------

export interface BlackFridayConfig {
  /** Off = no Fridays at all (skips, moves and «сейчас» windows too). */
  enabled: boolean;
  /** +N % to the first deposit of the Friday (once per Friday, wagered). */
  depositPercent: number;
  depositCap: number;
  /** Flakes from stakes × this during the Friday. */
  snowMult: number;
  /** Fridays (ISO dates) that don't happen. */
  skip: string[];
  /** A Friday moved to another day: { '2026-12-04': '2026-12-05' }. */
  moves: Record<string, string>;
  /** Extra windows an owner started by hand («Запустить сейчас»), [from, to] ms. */
  extra: [number, number][];
  /** Friday race prizes (places 1…n): brainrot ids. Empty = no race. */
  racePrizes: string[];
}

export const DEFAULT_BF: BlackFridayConfig = {
  enabled: true,
  depositPercent: 25,
  depositCap: 250,
  snowMult: 3,
  skip: [],
  moves: {},
  extra: [],
  racePrizes: [],
};

export interface WinterConfig {
  start: number;
  end: number;
  bf: BlackFridayConfig;
  /** Brainrot ids for the 31 December raffle (place 1 first). */
  rafflePrizes: string[];
  /** The advent super prize: one brainrot drawn among those who opened all 25 cells. */
  adventPrize: string | null;
}

/** Fridays (MSK days) from `fromDay` for `weeks` weeks, after skips and moves; plus the extra windows. */
export function blackFridayWindows(bf: BlackFridayConfig, fromMs: number, weeks = 8): [number, number][] {
  if (!bf.enabled) return [];
  const out: [number, number][] = [];
  const first = mskDay(fromMs) - 7;
  for (let d = first; d < first + 7 * (weeks + 1); d++) {
    // 1970-01-01 was a Thursday: day % 7 === 1 is a Friday.
    if (((d % 7) + 7) % 7 !== 1) continue;
    const iso = dateOfDay(d);
    if (bf.skip.includes(iso)) continue;
    const moved = bf.moves[iso];
    const day = moved ? dayOfDate(moved) : d;
    out.push([mskDayStart(day), mskDayStart(day + 1)]);
  }
  for (const w of bf.extra) out.push(w);
  return out.sort((a, b) => a[0] - b[0]);
}

export const activeWindow = (windows: [number, number][], now: number) => windows.find(([a, b]) => now >= a && now < b) ?? null;
export const nextWindow = (windows: [number, number][], now: number) => windows.find(([a]) => a > now) ?? null;

/** +percent of the deposit, capped (whole coins down to cents). */
export const bfDepositBonus = (paid: number, bf: Pick<BlackFridayConfig, 'depositPercent' | 'depositCap'>) =>
  Math.max(0, Math.min(bf.depositCap, Math.floor(paid * bf.depositPercent) / 100));

// ---------- Views ----------

export interface WinterCellView extends CalendarCell {
  state: 'opened' | 'today' | 'missed' | 'locked';
  /** Today's stakes so far (only for today's cell). */
  played?: number;
}

export interface WinterState {
  start: number;
  end: number;
  now: number;
  active: boolean;
  snow: number;
  /** Today's day of the season (1…31), 0 before it starts. */
  day: number;
  streak: { length: number; claimedToday: boolean; nextReward: number; canFreeze: boolean; freezeUsed: boolean; keyWeek: number };
  calendar: WinterCellView[];
  advent: { opened: number; prize: { id: string; name: string; image: string; price: number } | null };
  shop: ShopItem[];
  raffle: { mine: number; total: number; prizes: { id: string; name: string; image: string; price: number }[]; drawAt: number };
  friends: { counted: number; perFriend: number; turnover: number };
  bf: { active: [number, number] | null; next: [number, number] | null; depositPercent: number; depositCap: number; snowMult: number; depositUsed: boolean };
  winners: { draw: string; place: number; name: string; brainrot: string; image: string }[];
}
