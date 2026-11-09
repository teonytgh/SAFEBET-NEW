/**
 * «Ритуал» (2026-11-09, the owner: «секретный рецепт ритуала, мультиплеер, сделал — анимка и бам, х2 удача»). Our take on
 * Steal a Brainrot's rituals (several players holding the same brainrot together start an event):
 *  - the recipe is ONE secret brainrot (any mutation of it counts), picked by the server among cheap brainrots that
 *    really drop from the paid cases; a new secret after every completed ritual;
 *  - RITUAL_SLOTS different players each lay a brainrot of it into the circle within RITUAL_WINDOW_MS of the first one;
 *    the brainrots are only SHOWN — they stay in the inventory (checked again when the circle closes);
 *  - a wrong brainrot is rejected and counts as a failed try for everybody: the hints open up with the failures;
 *  - done → a real x2 luck in cases for RITUAL_LUCK_MINUTES (the окуп chance ×2, the 88 % average stays — luck never
 *    costs the house), every open app plays the ritual animation, then the circle sleeps RITUAL_COOLDOWN_MS.
 */
export const RITUAL_SLOTS = 3;
export const RITUAL_WINDOW_MS = 3 * 60_000;
export const RITUAL_LUCK_MINUTES = 15;
export const RITUAL_COOLDOWN_MS = 30 * 60_000;
/** Failed tries (by anybody) that open each next hint. */
export const RITUAL_HINT_STEPS = [0, 5, 15, 30] as const;
/** The animation shows in apps that see the ritual within this time. */
export const RITUAL_FRESH_MS = 2 * 60_000;

export interface RitualSlot {
  name: string;
  photo: string | null;
  brainrotId: string;
  at: number;
}

export interface RitualView {
  enabled: boolean;
  slots: RitualSlot[];
  /** When the open slots burn out (null = empty circle). */
  expiresAt: number | null;
  /** The circle sleeps until then after a ritual (null = awake). */
  sleepUntil: number | null;
  fails: number;
  hints: string[];
  /** The next hint opens at this many failed tries (null = all open). */
  nextHintAt: number | null;
  last: { at: number; names: string[]; brainrotId: string; luckUntil: number } | null;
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
