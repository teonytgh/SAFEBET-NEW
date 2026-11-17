/** Brainrot deposits: one trade in Roblox, so at most this many pieces per request. */
export const MAX_DEPOSIT_ITEMS = 5;

/** Tabs of the deposit picker; admins move items between them (Админка → Пополнения → Список). */
export const DEPOSIT_SECTIONS = ['brainrots', 'gears'] as const;
export type DepositSection = (typeof DEPOSIT_SECTIONS)[number];
export const DEPOSIT_SECTION_LABEL: Record<DepositSection, string> = { brainrots: 'Брейнроты', gears: 'Гирсы' };
/** «Пополнение брейнротами / гирсами». */
export const DEPOSIT_SECTION_OF: Record<DepositSection, string> = { brainrots: 'брейнротами', gears: 'гирсами' };

/** Which tabs take new requests: admins open and close each one (Админка → Пополнения → «Приём»). */
export type DepositOpen = Record<DepositSection, boolean>;
export const DEFAULT_DEPOSIT_OPEN: DepositOpen = { brainrots: true, gears: true };

// ---------- Бафы (mutations / traits) on a brainrot deposit ----------
/*
 * 2026-11-04, the owner (a competitor's deposit sheet as the reference): the player marks the mutations and traits the
 * brainrot really has; each changes its price by its percent (most add, a few take off), several add up. The admin
 * sees them in the request and checks them on the trade — a wrong one is a rejected request, not a free bonus.
 */
export interface DepositMod {
  id: string;
  name: string;
  /** −100…+500: what the mod adds to (or takes off) the brainrot's deposit price. */
  percent: number;
}

/** At most this many mods on one brainrot. */
export const MAX_DEPOSIT_MODS = 6;

const m = (name: string, percent: number): DepositMod => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, percent });

/** The starting list (admins change it in Пополнения → «Бафы»). */
export const DEFAULT_DEPOSIT_MODS: DepositMod[] = [
  m('Claws', -7.5), m('Taco', -15),
  m('Sleepy', 125), m('10B', 100), m('Lightning', 80), m('Strawberry', 80), m('Halo', 75), m('John Pork', 50), m('Meowl', 50),
  m('Rainbow Balloon', 50), m('Skibidi', 45), m('Lucky', 40), m('Rose', 35), m('Granny', 30), m("Jack O'Lantern Pet", 30),
  m('RIP Gravestone', 30),
  m('26', 25), m('Chocolate', 25), m('Extinct', 25), m('Witch Hat', 25), m('Reindeer Pet', 22.5), m('Santa Hat', 22.5),
  m('Blue Balloon', 20), m('Blue Egg', 20), m('Bunny Ears', 20), m('Green Balloon', 20), m('Green Egg', 20), m('Orange Balloon', 20),
  m('Orange Egg', 20), m('Pink Balloon', 20), m('Pink Egg', 20), m('Red Balloon', 20), m('Fireworks', 15), m('Zombie', 15),
  m('Aura Shades', 10), m('Ball', 10), m('Tie', 7.5), m('Wet', 7.5), m('Brazil', 5), m('Bubblegum', 5), m('Galactic', 5),
  m('Glitched', 5), m('Indonesian', 5), m('Nyan', 5),
  m('Matteo Hat', 4.5), m('Paint', 4.5), m('Spider', 4.5), m('Job Application', 4), m('Shark Fin', 4), m('Concert', 3.5),
  m('Bombardiro', 2.5), m('Fire', 2.5), m('Mi Gatito', 2.5), m('Starfall', 2.5), m('UFO', 2.5),
];

export type DepositModGroup = 'down' | 'top' | 'high' | 'mid' | 'base';
export const DEPOSIT_MOD_GROUPS: { id: DepositModGroup; label: string; hint: string }[] = [
  { id: 'down', label: 'Снижают', hint: 'цена ниже' },
  { id: 'top', label: 'Топ', hint: '+30% и выше' },
  { id: 'high', label: 'Высокие', hint: 'от +15%' },
  { id: 'mid', label: 'Средние', hint: 'от +5%' },
  { id: 'base', label: 'Базовые', hint: 'до +5%' },
];

export const depositModGroup = (percent: number): DepositModGroup =>
  percent < 0 ? 'down' : percent >= 30 ? 'top' : percent >= 15 ? 'high' : percent >= 5 ? 'mid' : 'base';

/** A brainrot's deposit price with its mods: the percents add up; never below zero. */
export function moddedPrice(price: number, percents: readonly number[]): number {
  const sum = percents.reduce((s, p) => s + p, 0);
  return Math.max(0, Math.round(price * (1 + sum / 100) * 100) / 100);
}

// ---------- Mutation of a deposited brainrot ----------
/*
 * 2026-11-17, the owner (a competitor's deposit sheet: «Указать мутацию», a grid of mutations with multipliers — «под
 * наши цены»): the player picks the ONE mutation their brainrot has; its deposit price × the multiplier (then бафы on
 * top). The admin checks it on the trade like a баф. No «+10 %» of the reference — our prices are our own.
 */
export const DEPOSIT_MUTATION_MULT: Record<string, number> = {
  gold: 1.12, diamond: 1.09, candy: 2.22, lava: 2.24, rainbow: 2.59, galaxy: 2.61, bloodrot: 2.61, yinyang: 2.39,
  radioactive: 2.08, cursed: 2.43, divine: 2.35, cyber: 2.37, phantom: 2.65, crystal: 3.2, eclipse: 4.1,
};
export const depositMutationMult = (mutation: string | null | undefined): number => (mutation ? (DEPOSIT_MUTATION_MULT[mutation] ?? 1) : 1);
