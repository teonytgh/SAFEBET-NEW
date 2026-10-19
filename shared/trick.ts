import { floor2 } from './money';

/**
 * «Сладость или гадость» (trick or treat): the player plans a night route of 1–5 knocks along a haunted street.
 * Every house gives a treat with its own chance (the scarier, the rarer); one trick ends the night and burns the
 * stake. A route that gets a treat at every door pays 95 % of its fair price: 0.95 / (product of the chances),
 * at most x20. The stake is brainrots only.
 *
 * The knocks come from the player's pre-committed key (its sha256 is shown first): door k opens with a treat
 * when the k-th 32-bit number of sha256("trick:" + key) is below that house's chance.
 */
export const HOUSES = [
  { id: 'granny', name: 'Бабушкин домик', chance: 0.8, monster: 'Кот-оборотень' },
  { id: 'farm', name: 'Тыквенная ферма', chance: 0.6, monster: 'Пугало' },
  { id: 'haunted', name: 'Дом с привидениями', chance: 0.4, monster: 'Призрак' },
  { id: 'crypt', name: 'Склеп вампира', chance: 0.2, monster: 'Вампир' },
  { id: 'castle', name: 'Замок ведьмы', chance: 0.1, monster: 'Ведьма' },
] as const;

export type HouseId = (typeof HOUSES)[number]['id'];
export const HOUSE_IDS = HOUSES.map((h) => h.id) as HouseId[];

export const TRICK_RTP = 0.95;
export const MAX_STOPS = 5;
/** A route paying more than this is too scary to offer (a 0.3 % shot at x309 once paid an elephant for 500 B). */
export const MAX_TRICK_MULT = 20;
export const MAX_TRICK_ITEMS = 5;
export const MIN_TRICK_STAKE = 1;

export const house = (id: string) => HOUSES.find((h) => h.id === id);

export const routeChance = (route: readonly string[]) => route.reduce((p, id) => p * (house(id)?.chance ?? 0), 1);

/** What a route pays if every door gives a treat (0 for an empty or unknown route). */
export function routeMultiplier(route: readonly string[]): number {
  const p = routeChance(route);
  return route.length && p > 0 ? floor2(TRICK_RTP / p) : 0;
}

/** One knock at a single house (shown on its sign). */
export const houseMultiplier = (id: string) => routeMultiplier([id]);

export type RouteProblem = 'empty' | 'too_long' | 'unknown' | 'too_scary' | null;

export function routeProblem(route: readonly string[]): RouteProblem {
  if (!route.length) return 'empty';
  if (route.length > MAX_STOPS) return 'too_long';
  if (route.some((id) => !house(id))) return 'unknown';
  if (routeMultiplier(route) > MAX_TRICK_MULT) return 'too_scary';
  return null;
}

export const trickMessage = (seed: string) => `trick:${seed}`;

/** The doors in route order: true = treat. The night stops at the first trick, so the list ends there. */
export function knocksFromDigest(route: readonly string[], hex: string): boolean[] {
  const out: boolean[] = [];
  for (let k = 0; k < route.length; k++) {
    const u = parseInt(hex.slice(k * 8, k * 8 + 8), 16) / 2 ** 32;
    const treat = u < (house(route[k]!)?.chance ?? 0);
    out.push(treat);
    if (!treat) break;
  }
  return out;
}

export interface TrickResult {
  route: HouseId[];
  knocks: boolean[];
  won: boolean;
  multiplier: number;
  stakeValue: number;
  payout: { brainrotId: string | null; coins: number; itemId: number | null; value: number };
  seed: string;
  hash: string;
  nextHash: string;
}

export interface TrickState {
  event: { enabled: boolean; endsAt: number; active: boolean };
  nextHash: string;
  mine: { route: HouseId[]; won: boolean; multiplier: number; value: number; stakeValue: number; at: number }[];
  top: { name: string; route: HouseId[]; multiplier: number; value: number; brainrotId: string | null; at: number }[];
}
