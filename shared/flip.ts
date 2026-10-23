import type { Brainrot } from './types';
import { round2 } from './money';

/**
 * «BrainFlip» — CoinFlip on brainrot stakes. A player opens a flip with 1–5 brainrots and a side of the coin (B — red,
 * C — blue); another player joins with brainrots worth within FLIP_RANGE of it, the coin decides and the winner takes
 * every brainrot of both sides. No rake between players (brainrots can't be split; the house isn't in the game).
 *
 * No one around? The creator can play the house bot instead: it stakes catalog brainrots worth at most
 * BOT_SHARE of the player's stake (and at least BOT_MIN_SHARE), shown before the flip — that smaller stake is the
 * house's edge (≥ 5 % on average with a fair coin).
 *
 * Provably fair: every flip has its own key, its sha256 is shown when the flip opens; the coin shows B when the first
 * 32 bits of sha256("brainflip:" + key + ":" + joiner) are below 2³¹, where joiner is the joiner's public profile id
 * (BOT_ID for the bot — never a Telegram id, which players don't see). The key is revealed after.
 */
export const FLIP_SIDES = ['b', 'c'] as const;
export type FlipSide = (typeof FLIP_SIDES)[number];
export const FLIP_SIDE_NAME: Record<FlipSide, string> = { b: 'B', c: 'C' };
export const MAX_FLIP_ITEMS = 5;
export const MIN_FLIP_VALUE = 1;
export const MAX_FLIP_VALUE = 25_000;
/** A joiner's stake may differ from the creator's by this share either way. */
export const FLIP_RANGE = 0.1;
export const BOT_SHARE = 0.9;
export const BOT_MIN_SHARE = 0.6;
/** An open flip nobody joined is cancelled by the tick after this long (the brainrots go back). */
export const FLIP_IDLE_MS = 30 * 60 * 1000;
export const BOT_ID = 'bot';

export const flipMessage = (key: string, joiner: string) => `brainflip:${key}:${joiner}`;

/** The side the coin shows, from the hex digest of flipMessage. */
export function flipSide(digestHex: string): FlipSide {
  return parseInt(digestHex.slice(0, 8), 16) < 2 ** 31 ? 'b' : 'c';
}

export const otherSide = (s: FlipSide): FlipSide => (s === 'b' ? 'c' : 'b');

/** What a joiner may put in against `value`. */
export function flipRange(value: number) {
  return { min: round2(value * (1 - FLIP_RANGE)), max: round2(value * (1 + FLIP_RANGE)) };
}

export function inFlipRange(value: number, joiner: number) {
  const r = flipRange(value);
  return joiner >= r.min && joiner <= r.max;
}

/**
 * The bot's stake against `value`: up to 5 catalog brainrots, the dearest first, adding up to at most BOT_SHARE of
 * it; null when the catalog can't make at least BOT_MIN_SHARE (nothing small enough).
 */
export function botStake(value: number, catalog: readonly Brainrot[]): { items: Brainrot[]; value: number } | null {
  const cap = round2(value * BOT_SHARE);
  const pool = catalog.filter((b) => b.price > 0).sort((a, b) => b.price - a.price || a.id.localeCompare(b.id));
  const items: Brainrot[] = [];
  let left = cap;
  for (const b of pool) {
    if (items.length >= MAX_FLIP_ITEMS) break;
    // Several of the same brainrot can go in.
    while (items.length < MAX_FLIP_ITEMS && b.price <= left + 1e-9) {
      items.push(b);
      left = round2(left - b.price);
    }
  }
  const total = round2(items.reduce((s, b) => s + b.price, 0));
  return items.length && total >= value * BOT_MIN_SHARE ? { items, value: total } : null;
}

export interface FlipPlayer {
  name: string;
  photoUrl: string | null;
  publicId: string | null;
}

export interface FlipView {
  id: number;
  status: 'open' | 'done' | 'cancelled';
  /** The creator's side. */
  side: FlipSide;
  creator: FlipPlayer;
  creatorItems: string[];
  creatorValue: number;
  /** null while open; the bot plays as { name: 'Бот' }. */
  joiner: FlipPlayer | null;
  bot: boolean;
  joinerItems: string[];
  joinerValue: number;
  result: FlipSide | null;
  winner: 'creator' | 'joiner' | null;
  range: { min: number; max: number };
  hash: string;
  /** Revealed once the coin has landed. */
  key: string | null;
  /** What the coin's message used for the joiner: their public id, or BOT_ID. */
  joinerTag: string | null;
  mine: 'creator' | 'joiner' | null;
  createdAt: number;
  finishedAt: number | null;
}

export interface FlipsState {
  /** Other players' open flips, newest first. */
  open: FlipView[];
  /** The player's own open flip (its bot offer is botStake of its value, worked out from the catalog). */
  mine: FlipView | null;
  /** The latest flips of everyone. */
  recent: FlipView[];
  /** The player's own latest flips (a flip someone just joined shows up here). */
  myRecent: FlipView[];
}
