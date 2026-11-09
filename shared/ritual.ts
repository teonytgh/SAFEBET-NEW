/**
 * «Ритуал» (2026-11-09; the owner: «секретный рецепт, мультиплеер», then the same day: «когда все соберут — попадают в
 * открытый мир, испытание, лутают по своей цене, окуп рандом, макс 1.5х, только участники»). Our take on Steal a
 * Brainrot's rituals:
 *  - the recipe is ONE secret brainrot (any mutation of it counts), picked by the server among brainrots that really
 *    drop from the paid cases, in the admin's price band (cheap by default, so everybody can join); a new secret after
 *    every completed ritual;
 *  - `slots` different players lay it into the circle within `windowMin` of the first one. Nothing is taken while they
 *    wait; when the circle closes every brainrot BURNS (it is the stake) and its owner enters the trial;
 *  - the trial pays each participant their OWN brainrot's price × a multiplier drawn from RITUAL_MULTS with their
 *    «Честная игра» pair at that moment (0.4…1.5, ~0.89 on average — a stake, never free coins, so twinks can't farm
 *    it); the payout is credited at once — the world and its chests only reveal it;
 *  - a wrong brainrot is a failed try for everybody: the hints open up with the failures;
 *  - optional x2 luck in cases for everybody (the 88 % average stays — luck never costs the house), the animation in
 *    every open app, then the circle sleeps.
 */
export const RITUAL_HINT_STEPS = [0, 5, 15, 30] as const;
/** The animation shows in apps that see the ritual within this time. */
export const RITUAL_FRESH_MS = 2 * 60_000;
/** The owner's cap: one ritual never pays more than ×1.5 of your own brainrot. */
export const RITUAL_MAX_MULT = 1.5;
/** The trial's multipliers and weights (%): ×1 or more 49 % of the time, ~0.89 on average. */
export const RITUAL_MULTS: readonly [mult: number, weight: number][] = [
  [0.4, 26],
  [0.8, 25],
  [1, 22],
  [1.25, 16],
  [1.5, 11],
];
export const RITUAL_TRIAL_MS = 150_000;
/** Most chests a trial scatters (the loot comes in small brainrots, one a chest, plus the coin change). */
export const TRIAL_CHESTS = 10;
/** The trial world is a square of WORLD × WORLD units (the owner: «много ходил»). */
export const TRIAL_WORLD = 1600;

/**
 * The owner: «по маленьким брейнам лутал». The trial's value is handed out as several cheap brainrots (each a chest)
 * plus the change in coins — the sum is exactly the value. `items` sorted by price ascending; `rand` in [0, 1).
 */
export function splitLoot<T extends { id: string; price: number }>(value: number, items: readonly T[], rand: () => number): { pieces: T[]; coins: number } {
  const pieces: T[] = [];
  let left = Math.round(value * 100) / 100;
  const n = 6 + Math.floor(rand() * 3);
  for (let i = 0; i < n && left > 0; i++) {
    const share = i === n - 1 ? left : (left / (n - i)) * (0.6 + 0.8 * rand());
    const fit = items.filter((b) => b.price <= share && b.price <= left);
    if (!fit.length) continue;
    const near = fit.filter((b) => b.price >= share * 0.4);
    const pool = near.length ? near : fit.slice(-3);
    const b = pool[Math.floor(rand() * pool.length)]!;
    pieces.push(b);
    left = Math.round((left - b.price) * 100) / 100;
  }
  return { pieces, coins: Math.max(0, left) };
}

/** The four big ones stand in the trial world as statues — scenery, never loot. */
export const TRIAL_GUARDIANS = ['strawberry-elephant', 'skibidi-toilet', 'john-pork', 'headless-horseman'];

export interface RitualConfig {
  /** The secret's price band (B). */
  minPrice: number;
  maxPrice: number;
  /** Players needed (2…5). */
  slots: number;
  windowMin: number;
  cooldownMin: number;
  /** x2 luck for everybody when a ritual is done (0 = none). */
  luckMin: number;
}

export const DEFAULT_RITUAL_CONFIG: RitualConfig = { minPrice: 1, maxPrice: 60, slots: 3, windowMin: 3, cooldownMin: 30, luckMin: 15 };

export function ritualExpected() {
  const total = RITUAL_MULTS.reduce((s, [, w]) => s + w, 0);
  return RITUAL_MULTS.reduce((s, [m, w]) => s + (m * w) / total, 0);
}

export function pickMult(r: number) {
  const total = RITUAL_MULTS.reduce((s, [, w]) => s + w, 0);
  let x = r * total;
  for (const [m, w] of RITUAL_MULTS) {
    x -= w;
    if (x < 0) return m;
  }
  return RITUAL_MULTS[RITUAL_MULTS.length - 1]![0];
}

export interface RitualSlot {
  name: string;
  photo: string | null;
  brainrotId: string;
  at: number;
}

export interface RitualView {
  enabled: boolean;
  config: RitualConfig;
  slots: RitualSlot[];
  /** When the open slots burn out (null = empty circle). */
  expiresAt: number | null;
  /** The circle sleeps until then after a ritual (null = awake). */
  sleepUntil: number | null;
  fails: number;
  hints: string[];
  /** The next hint opens at this many failed tries (null = all open). */
  nextHintAt: number | null;
  last: { at: number; names: string[]; brainrotId: string; luckUntil: number | null } | null;
  /** Only in GET /api/ritual: the viewer's own trial while it runs. */
  myTrial?: number | null;
}

export type ChestContent = { kind: 'brainrot'; brainrotId: string } | { kind: 'coins'; coins: number } | { kind: 'mult'; mult: number };

export interface TrialView {
  id: number;
  endsAt: number;
  stake: { brainrotId: string; value: number };
  chests: { x: number; y: number; opened: boolean; content: ChestContent | null }[];
  me: { x: number; y: number };
  players: { name: string; photo: string | null; x: number; y: number; me: boolean }[];
  /** Revealed once every chest is open or the time is up. */
  result: { mult: number; payout: number } | null;
}

/** The hints about the secret brainrot, opened by the failed tries so far. */
export function ritualHints(name: string, price: number, fails: number): string[] {
  const lo = Math.max(0, Math.floor(price / 10) * 10);
  const hi = Math.ceil((price + 0.01) / 10) * 10 + 10;
  const letters = name.replace(/[^A-Za-zА-Яа-яЁё]/g, '');
  const all = [
    `Стоит от ${lo} до ${hi} B`,
    `Начинается на «${name[0]!.toUpperCase()}»`,
    `В имени ${letters.length} букв, слов: ${name.trim().split(/\s+/).length}`,
    `Заканчивается на «${name.trim().slice(-1)}»`,
  ];
  return all.filter((_, i) => fails >= RITUAL_HINT_STEPS[i]!);
}

export function nextHintAt(fails: number): number | null {
  return RITUAL_HINT_STEPS.find((s) => s > fails) ?? null;
}
