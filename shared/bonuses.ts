/** Rules of the referral programme and the bonus section, shared by the server and the UI. */

/** RevShare levels by the number of active friends: those whose first real deposit reached REF_DEPOSIT_MIN. */
export const REF_LEVELS = [
  { level: 1, from: 0, percent: 15 },
  { level: 2, from: 25, percent: 20 },
  { level: 3, from: 75, percent: 25 },
  { level: 4, from: 200, percent: 30 },
  { level: 5, from: 500, percent: 35 },
] as const;

export function refLevel(active: number) {
  let current: (typeof REF_LEVELS)[number] = REF_LEVELS[0];
  for (const l of REF_LEVELS) if (active >= l.from) current = l;
  const next = REF_LEVELS.find((l) => l.from > active) ?? null;
  return { ...current, next };
}

/**
 * Paid to the referrer once, with their referral case, when the friend's first deposit is at least
 * REF_DEPOSIT_MIN coins (the friend gets their case when joining).
 */
export const REF_DEPOSIT_BONUS = 5;
export const REF_DEPOSIT_MIN = 10;

/** A personal referral code can be changed once a day; old codes keep pointing at their owner. */
export const REF_CODE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

/**
 * Games whose house result feeds RevShare and cashback: only those with a built-in house edge, so a rebate on
 * losses can't turn a zero-edge game (upgrader, dice) or a high-multiplier crash bet into a sure profit.
 */
export const HOUSE_GAMES = ['case', 'battle'] as const;

/** «Кейс за ник»: the Telegram name has to end with this tag. */
export const NICK_TAG = 'GGBrainX';
export const NICK_CASE_COOLDOWN_MS = 12 * 60 * 60 * 1000;

export function hasNickTag(first: string, last?: string | null): boolean {
  const name = [first, last].filter(Boolean).join(' ').trim();
  return name.toLowerCase().endsWith(NICK_TAG.toLowerCase());
}

/** Weekly cashback: this share of last week's net loss on paid cases and battles. */
export const CASHBACK_PERCENT = 5;

/** Losing an upgrade with a stake of at least this much gives a consolation spin, at most once a day. */
export const CONSOLATION_MIN_STAKE = 300;
export const CONSOLATION_COOLDOWN_MS = 24 * 60 * 60 * 1000;
/** The consolation spin pays coins only; brainrots on its reel are decoration. */
export const CONSOLATION_PRIZES: readonly { coins: number; weight: number }[] = [
  { coins: 1, weight: 20 },
  { coins: 2, weight: 18 },
  { coins: 3, weight: 15 },
  { coins: 5, weight: 13 },
  { coins: 7, weight: 10 },
  { coins: 10, weight: 9 },
  { coins: 12, weight: 6 },
  { coins: 15, weight: 4 },
  { coins: 20, weight: 3 },
  { coins: 25, weight: 1.5 },
  { coins: 30, weight: 0.5 },
];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const MSK = 3 * HOUR;

/** Week number (weeks start on Monday 00:00 Moscow time). */
export function weekIndex(ms: number): number {
  const day = Math.floor((ms + MSK) / DAY); // day 0 = Thursday 1970-01-01
  return Math.floor((day + 3) / 7);
}

/** UTC ms when week `w` starts (Monday 00:00 MSK). */
export function weekStart(w: number): number {
  return (w * 7 - 3) * DAY - MSK;
}

/** RevShare is paid on Saturdays at 15:00 MSK: the latest such moment at or before `ms`. */
export function lastPayoutMoment(ms: number): number {
  const saturday = weekStart(weekIndex(ms)) + 5 * DAY + 15 * HOUR;
  return saturday <= ms ? saturday : saturday - 7 * DAY;
}

export const nextPayoutMoment = (ms: number) => lastPayoutMoment(ms) + 7 * DAY;
