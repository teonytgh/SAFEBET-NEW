import { floor2 } from './money';

/**
 * «Кнопка» (2026-11-12, the owner's reference video: «до 6, жми кнопку, поднимай множитель, забери вовремя»). The stake
 * (1–6 brainrots, coins never) goes in, the wheel shows the start (×1, can't be taken). Every press tries the next rung:
 * it holds with BUTTON_STEP_CHANCE (the owner: 60 %), and after the first held rung the current prize can be taken. A
 * failed press burns the stake and pays a small «приз за участие» in coins (BUTTON_CONSOLATION of the stake).
 *
 * Never a loss for the house («не обанкротиться»): leaving after k held rungs has the chance P = p^k, so the rung pays
 *   M_k = floor2((RTP − (1 − P) · c) / P)
 * — whatever the player does, the stake returns RTP on average WITH the consolation counted in (scripts/sim-button-bottle.mjs
 * checks it over a million rounds). Rungs past MAX_BUTTON_MULT or a win past MAX_BUTTON_PAYOUT are not offered: the
 * win is taken by itself.
 *
 * Each press is decided in advance by the round's key, committed before the stake (its sha256 is shown first): press k
 * holds when the first 32 bits of sha256("button:" + key + ":" + k) / 2³² < p. The key is shown when the round ends.
 */
export const BUTTON_STEP_CHANCE = 0.6;
export const BUTTON_RTP = 0.92;
export const BUTTON_CONSOLATION = 0.03;
export const MAX_BUTTON_MULT = 50;
export const MAX_BUTTON_PAYOUT = 25_000;
export const MAX_BUTTON_ITEMS = 6;
export const MIN_BUTTON_STAKE = 1;

/** What leaving after k held rungs pays (×stake); 0 before the first one. */
export function buttonMultiplier(k: number): number {
  if (k <= 0) return 0;
  const P = BUTTON_STEP_CHANCE ** k;
  return floor2((BUTTON_RTP - (1 - P) * BUTTON_CONSOLATION) / P);
}

/** The ladder the wheel shows: every rung that can be offered for this stake. */
export function buttonLadder(stakeValue: number): number[] {
  const out: number[] = [];
  for (let k = 1; ; k++) {
    const m = buttonMultiplier(k);
    if (m > MAX_BUTTON_MULT || stakeValue * m > MAX_BUTTON_PAYOUT) break;
    out.push(m);
  }
  return out;
}

/** Can the player press again after `held` rungs? */
export function nextPressProblem(held: number, stakeValue: number): 'limit' | null {
  return held >= buttonLadder(stakeValue).length ? 'limit' : null;
}

export const buttonConsolation = (stakeValue: number) => floor2(stakeValue * BUTTON_CONSOLATION);
export const buttonMessage = (seed: string, press: number) => `button:${seed}:${press}`;
/** Does press `press` (1-based) hold, for the sha256 hex of buttonMessage(key, press)? */
export const pressHolds = (digest: string) => parseInt(digest.slice(0, 8), 16) / 2 ** 32 < BUTTON_STEP_CHANCE;

export interface ButtonRun {
  id: number;
  held: number;
  status: 'active' | 'cashed' | 'busted' | 'refunded';
  stakeValue: number;
  stake: string[];
  /** What taking now pays (×stake; 0 before the first held rung). */
  multiplier: number;
  ladder: number[];
  hash: string;
  seed: string | null;
  payout: { brainrotId: string | null; coins: number; itemId: number | null; value: number } | null;
  /** Coins paid for taking part when the press failed. */
  consolation: number;
}

export interface ButtonState {
  nextHash: string;
  run: ButtonRun | null;
  mine: { held: number; multiplier: number; won: boolean; value: number; stakeValue: number; at: number }[];
  top: { name: string; held: number; multiplier: number; value: number; brainrotId: string | null; at: number }[];
}
