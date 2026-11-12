import type { Brainrot } from './types';

/**
 * «Бутылочка» (2026-11-12, the owner's reference video): 6 brainrots around a bottle, each with its chance; the bottle
 * spins and stops on one — that brainrot is the win. Stake 1–5 brainrots (coins never).
 *
 * The board is built from the catalog for this stake: the brainrots closest to stake × BOTTLE_TARGETS (cheaper ones,
 * about the stake, dearer ones, one rare up to ×BOTTLE_MAX_MULT). The chances are solved so that the board returns
 * exactly BOTTLE_RTP of the stake on average (like cases and FUSE: «не обанкротиться») — base weights tilted by one
 * factor λ until Σ p·price = RTP · stake. The chance shown on a tile IS the chance rolled; the roll is the player's
 * «Честная игра» number. A stake the catalog can't build a fair board for is refused.
 */
export const BOTTLE_RTP = 0.88;
export const BOTTLE_TILES = 6;
export const MAX_BOTTLE_ITEMS = 5;
export const MIN_BOTTLE_STAKE = 1;
export const BOTTLE_MAX_MULT = 10;
export const MAX_BOTTLE_PAYOUT = 25_000;
/** Where the six tiles aim (× stake), cheapest first. */
export const BOTTLE_TARGETS = [0.3, 0.5, 0.75, 1.1, 2, 6] as const;
/** Their base weights before the tilt. */
const BASE_WEIGHTS = [26, 24, 22, 15, 9, 4];
/** A board only counts when its cheapest tile is at most this × stake and its dearest at least BOTTLE_MIN_TOP ×. */
export const BOTTLE_MAX_LOW = 0.6;
export const BOTTLE_MIN_TOP = 1.5;
/** No tile below this chance (a «0,0 %» tile would mislead). */
export const BOTTLE_MIN_CHANCE = 0.002;

export interface BottleTile {
  brainrotId: string;
  price: number;
  chance: number;
}

/** Six distinct brainrots closest (in log-price) to the targets, cheapest first; null when the catalog can't. */
export function bottleTiles(stakeValue: number, catalog: readonly Brainrot[]): Brainrot[] | null {
  const cap = Math.min(stakeValue * BOTTLE_MAX_MULT, MAX_BOTTLE_PAYOUT);
  const pool = catalog.filter((b) => b.status === 'active' && b.price > 0 && b.price <= cap);
  const used = new Set<string>();
  const picked: Brainrot[] = [];
  for (const t of BOTTLE_TARGETS) {
    const want = Math.log(stakeValue * t);
    let best: Brainrot | null = null;
    for (const b of pool) {
      if (used.has(b.id)) continue;
      if (!best || Math.abs(Math.log(b.price) - want) < Math.abs(Math.log(best.price) - want)) best = b;
    }
    if (!best) return null;
    used.add(best.id);
    picked.push(best);
  }
  picked.sort((a, b) => a.price - b.price);
  if (picked[0]!.price > stakeValue * BOTTLE_MAX_LOW || picked[BOTTLE_TILES - 1]!.price < stakeValue * BOTTLE_MIN_TOP) return null;
  return picked;
}

/** Chances for these prices with Σ p·price = RTP·stake (λ by bisection), each ≥ BOTTLE_MIN_CHANCE; null if impossible. */
export function bottleChances(prices: readonly number[], stakeValue: number): number[] | null {
  const target = BOTTLE_RTP * stakeValue;
  const at = (lambda: number) => {
    const w = prices.map((p, i) => BASE_WEIGHTS[i]! * Math.exp(lambda * Math.log(p / stakeValue)));
    const sum = w.reduce((s, x) => s + x, 0);
    const raw = w.map((x) => x / sum);
    // Lift tiny chances to the floor and take it back from the others in proportion.
    const low = raw.map((p) => p < BOTTLE_MIN_CHANCE);
    const lifted = low.filter(Boolean).length * BOTTLE_MIN_CHANCE;
    const rest = raw.reduce((s, p, i) => s + (low[i] ? 0 : p), 0);
    return raw.map((p, i) => (low[i] ? BOTTLE_MIN_CHANCE : (p * (1 - lifted)) / rest));
  };
  const ev = (ps: number[]) => ps.reduce((s, p, i) => s + p * prices[i]!, 0);
  let lo = -40;
  let hi = 40;
  if (ev(at(lo)) > target || ev(at(hi)) < target) return null;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (ev(at(mid)) < target) lo = mid;
    else hi = mid;
  }
  const ps = at(lo);
  // Never above the RTP: the bisection's lower side, checked.
  return ev(ps) <= target + 1e-9 ? ps : null;
}

/** The board for a stake, or null (the reason is decided by the caller). */
export function bottleBoard(stakeValue: number, catalog: readonly Brainrot[]): BottleTile[] | null {
  const tiles = bottleTiles(stakeValue, catalog);
  if (!tiles) return null;
  const chances = bottleChances(tiles.map((t) => t.price), stakeValue);
  if (!chances) return null;
  return tiles.map((t, i) => ({ brainrotId: t.id, price: t.price, chance: chances[i]! }));
}

/** Which tile a roll r ∈ [0, 1) lands on. */
export function bottlePick(tiles: readonly BottleTile[], r: number): number {
  let acc = 0;
  for (let i = 0; i < tiles.length; i++) {
    acc += tiles[i]!.chance;
    if (r < acc) return i;
  }
  return tiles.length - 1;
}

/** Tiles sit around the bottle at 60° steps, tile 0 on top, clockwise. */
export const bottleTileAngle = (i: number) => i * (360 / BOTTLE_TILES);

export interface BottleBoardView {
  id: number;
  stakeValue: number;
  tiles: BottleTile[];
  expiresAt: number;
}

export interface BottleSpin {
  tile: number;
  board: BottleTile[];
  stakeValue: number;
  itemId: number | null;
  win: boolean;
  fair: { p: number; n: number } | null;
}
