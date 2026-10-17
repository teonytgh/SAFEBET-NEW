/**
 * Reel filler only: flattens drop chances so a case dominated by one cheap item still shows variety while
 * spinning. The actual drop always comes from the server.
 */
export function reelPool<T extends { weight: number }>(pool: readonly T[]): T[] {
  return pool.map((p) => ({ ...p, weight: Math.pow(p.weight, 0.3) }));
}
