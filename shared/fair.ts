/**
 * «Честная игра» (provably fair, 2026-11-08 — the owner's reference). Every case drop and upgrade roll is a number
 * r ∈ [0, 1) from the player's active seed pair:
 *
 *   r = first 52 bits of HMAC-SHA256(key = server seed, message = `${clientSeed}:${nonce}`) / 2^52
 *
 * The server seed is chosen before any game of the pair and only its SHA-256 is shown; it is revealed when the pair
 * changes (the player's button, a new client seed, or after FAIR_GAMES_PER_PAIR games). Upgrade: win when r < chance.
 * Case: r × the sum of the case's weights walks its items in order (the case's chances at the moment of opening).
 */
export const FAIR_GAMES_PER_PAIR = 20;
export const CLIENT_SEED_MAX = 64;

export const fairMessage = (clientSeed: string, nonce: number) => `${clientSeed}:${nonce}`;

/** The first 13 hex digits (52 bits) of the HMAC as a number in [0, 1). */
export const rollFromHex = (hex: string) => parseInt(hex.slice(0, 13), 16) / 2 ** 52;

export function validClientSeed(s: unknown): s is string {
  return typeof s === 'string' && s.length >= 1 && s.length <= CLIENT_SEED_MAX && /^[\x21-\x7e]+$/.test(s);
}

/**
 * Brainrot Flight takes many numbers from ONE game (nonce): draw i is HMAC-SHA256(server seed, `${clientSeed}:${nonce}:${i}`),
 * i = 0, 1, 2… in the order `playFlight` asks for them (shared/flight.ts).
 */
export const fairStreamMessage = (clientSeed: string, nonce: number, i: number) => `${clientSeed}:${nonce}:${i}`;
