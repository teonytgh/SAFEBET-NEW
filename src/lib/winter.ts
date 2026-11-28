import { useEffect, useState } from 'react';
import { activeWindow, nextWindow } from '../../shared/winter';

/** What the catalog carries about the season (server/winter.ts `winterCatalog`). */
export interface WinterCatalog {
  start: number;
  end: number;
  /** Black Friday windows [from, to] (ms); empty while it is switched off. */
  bfw: [number, number][];
  bf: { depositPercent: number; depositCap: number; snowMult: number };
}

export const seasonOn = (w: WinterCatalog | undefined, now = Date.now()) => !!w && now >= w.start && now < w.end;
export const bfActive = (w: WinterCatalog | undefined, now = Date.now()) => !!w && !!activeWindow(w.bfw, now);
export const bfWindow = (w: WinterCatalog | undefined, now = Date.now()) => (w ? activeWindow(w.bfw, now) : null);
export const bfNext = (w: WinterCatalog | undefined, now = Date.now()) => (w ? nextWindow(w.bfw, now) : null);

/**
 * Re-renders when a Black Friday starts or ends (one timer to the next edge, never a page-wide clock), so the look,
 * the black case and the banners switch at the right moment.
 */
export function useBlackFriday(w: WinterCatalog | undefined) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!w) return;
    const now = Date.now();
    const edges = w.bfw.flatMap(([a, b]) => [a, b]).filter((t) => t > now);
    if (!edges.length) return;
    const wait = Math.min(Math.min(...edges) - now + 50, 2 ** 31 - 1);
    const id = window.setTimeout(() => tick((n) => n + 1), wait);
    return () => window.clearTimeout(id);
  }, [w]);
  return bfWindow(w);
}
