/**
 * Батл пасс (iteration 37): a season is a calendar month (Moscow time), 30 levels. Experience comes from real stakes
 * (1 per 1 B in the 12 % games, 0.5 in mines, road and crash — they keep 6 %) and from claimed quests. Two tracks:
 * FREE on top for everybody (tickets and cheap brainrots — about 90 B over the whole season) and BPlus below, bought
 * for 299 ⭐: about 1.5× its price in brainrots over the 30 levels, open at once for every level already reached.
 *
 * «Не в минус»: the whole pass is ≈ 8 000 XP ≈ 5 000+ B of stakes; the house's edge on them (≈ 440 B after the quest
 * tickets) pays for FREE (≈ 90 B) and for what BPlus gives over its price (≈ 200 B). Rewards are bonus value: their
 * brainrots are played through before a withdrawal like any bonus. What is not claimed burns with the season.
 */

export const PASS_LEVELS = 30;
export const PASS_PLUS_STARS = 299;
/** BPlus gives this many times its price (at the current star rate) over the whole track. */
export const PASS_PLUS_RETURN = 1.5;

/** XP to go from level `level - 1` to `level` (1…30): 120, 130, … 410 — 7 950 in all. */
export const passXpFor = (level: number) => 120 + 10 * (level - 1);
export const PASS_XP_TOTAL = Array.from({ length: PASS_LEVELS }, (_, i) => passXpFor(i + 1)).reduce((a, b) => a + b, 0);

/** XP per 1 B staked, by game: the 6 % games give half (their edge pays half as much). */
export const PASS_XP_PER_B: Record<string, number> = { case: 1, battle: 1, upgrade: 1, fuse: 1, dice: 1, mines: 0.5, road: 0.5, crash: 0.5 };
export const PASS_QUEST_XP = { daily: 20, weekly: 60 };

/** The level reached with `xp`, and the progress towards the next one. */
export function passLevelOf(xp: number): { level: number; into: number; need: number } {
  let left = Math.max(0, Math.floor(xp));
  for (let level = 1; level <= PASS_LEVELS; level++) {
    const need = passXpFor(level);
    if (left < need) return { level: level - 1, into: left, need };
    left -= need;
  }
  return { level: PASS_LEVELS, into: 0, need: 0 };
}

export type PassReward = { kind: 'tickets'; amount: number } | { kind: 'brainrot'; value: number };
export type PassTrack = 'free' | 'plus';

/** FREE: tickets on most levels, a cheap brainrot every fifth, a slightly better one at the top. */
export const PASS_FREE: PassReward[] = Array.from({ length: PASS_LEVELS }, (_, i) => {
  const level = i + 1;
  if (level === PASS_LEVELS) return { kind: 'brainrot', value: 15 };
  if (level % 5 === 0) return { kind: 'brainrot', value: 5 + level / 5 };
  if (level % 2 === 1) return { kind: 'tickets', amount: level < 10 ? 10 : level < 20 ? 15 : 20 };
  return { kind: 'tickets', amount: 5 };
});

/** BPlus weights: every level 1, every fifth 4, the last 10 — the value is spread by them. */
const PLUS_WEIGHT = Array.from({ length: PASS_LEVELS }, (_, i) => (i + 1 === PASS_LEVELS ? 10 : (i + 1) % 5 === 0 ? 4 : 1));
const PLUS_WEIGHT_SUM = PLUS_WEIGHT.reduce((a, b) => a + b, 0);

/** The BPlus track at a star rate: brainrots worth 1.5× the price in coins, spread by the weights. */
export function passPlus(starRate: number): PassReward[] {
  const total = PASS_PLUS_STARS * starRate * PASS_PLUS_RETURN;
  return PLUS_WEIGHT.map((w) => ({ kind: 'brainrot', value: Math.floor((total * w) / PLUS_WEIGHT_SUM) }));
}

/** What a reward is worth in B (a ticket ≈ its cost to the house). */
export const rewardValue = (r: PassReward, ticketValue: number) => (r.kind === 'tickets' ? r.amount * ticketValue : r.value);

// ---------- Seasons ----------

const MSK_MS = 3 * 3_600_000;

/** The season of a moment: its id (`2026-10`), start and end (ms), in Moscow time. */
export function passSeason(now: number): { id: string; start: number; end: number; name: string } {
  const d = new Date(now + MSK_MS);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const start = Date.UTC(y, m, 1) - MSK_MS;
  const end = Date.UTC(y, m + 1, 1) - MSK_MS;
  return { id: `${y}-${String(m + 1).padStart(2, '0')}`, start, end, name: SEASON_NAMES[m]! };
}

const SEASON_NAMES = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
