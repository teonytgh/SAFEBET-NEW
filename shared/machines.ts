import { round2 } from './money';
import type { Rng } from './random';

/**
 * «Автоматы» (2027-01 «Goo Park»): claw machines with a finite pool of capsules shared by everybody. The page shows exactly what is
 * left; every pull takes one capsule out of the pool.
 *
 * Honest by construction:
 * - the capsules are drawn WITHOUT replacement in an order fixed when the machine is filled: a Fisher–Yates shuffle of the prize
 *   list, step i drawing the first 32 bits of sha256("machine:" + key + ":" + i). sha256(key) is shown from the start, the key
 *   when the pool is over — anybody can rebuild the order and compare it with what was handed out;
 * - the prize list of a pool never changes while it runs: «осталось» and the chance (left of a prize / capsules left) are the truth;
 * - a pull always gives its capsule.
 * The house keeps its share in the filling only: the whole pool is worth MACHINE_RTP_MIN…MACHINE_RTP_MAX of what all its
 * capsules cost, so a full pool never loses, whoever buys it and whenever they stop.
 */
export interface MachineCard {
  id: string;
  name: string;
  /** Coins for one pull. */
  price: number;
  /** Capsules left / in the full pool. */
  left: number;
  total: number;
  /** The dearest prizes still inside, dearest first (≤ 3). */
  top: { brainrotId: string; left: number }[];
}

/** What the prizes of a full pool are worth against the price of all its capsules. */
export const MACHINE_RTP_MIN = 0.84;
export const MACHINE_RTP_MAX = 0.88;
/** How many capsules one press takes. */
export const MACHINE_COUNTS = [1, 3, 5] as const;
export const MIN_MACHINE_CAPSULES = 20;
export const MAX_MACHINE_CAPSULES = 60;
export const MIN_MACHINE_PRICE = 5;
export const MAX_MACHINE_PRICE = 50_000;
/** An empty machine stands empty this long before the next filling (everybody sees it is over). */
export const MACHINE_REFILL_MS = 15_000;
export const MACHINE_TONES = ['mint', 'lime', 'orange', 'sun', 'sky', 'pink', 'grape', 'red'] as const;
export type MachineTone = (typeof MACHINE_TONES)[number];

/** One kind of prize of a pool: a brainrot, or coins (`brainrotId` null). */
export interface MachinePrize {
  brainrotId: string | null;
  /** Coins in the capsule (0 for a brainrot). */
  coins: number;
  /** Capsules with it in the full pool. */
  total: number;
}
export interface MachinePrizeLeft extends MachinePrize {
  left: number;
}

/** A finished pool in short: enough to show that its key was the promised one. */
export interface MachinePastPool {
  id: number;
  no: number;
  hash: string;
  seed: string;
  price: number;
  total: number;
  taken: number;
  at: number;
}

export interface MachineView {
  id: string;
  name: string;
  tone: MachineTone;
  /** Which cabinet is drawn (src/components/goo/ClawCabinet.tsx). */
  art: string;
  price: number;
  total: number;
  left: number;
  /** `refill` = empty (sold out, or its prices moved): new capsules come in a moment. */
  state: 'open' | 'refill';
  poolId: number | null;
  /** The machine's pool number: 1, 2, 3… */
  no: number;
  /** sha256 of the key that fixed this pool's order. */
  hash: string | null;
  /** The prize list in the pool's own order (dearest first at filling): capsule numbers run through it. */
  prizes: MachinePrizeLeft[];
  /** What the full pool was worth against its price (0.84…0.88). */
  ratio: number;
  past: MachinePastPool[];
}

export interface MachineDrop {
  brainrotId: string | null;
  itemId: number | null;
  coins: number;
  /** Catalog price (or the coins). */
  value: number;
  /** Which pull of the pool it was: 1…total. */
  position: number;
}

export interface MachinePull {
  machineId: string;
  poolId: number;
  drops: MachineDrop[];
  /** The machine right after this pull. */
  machine: MachineView;
}

/** A finished pool in full, for the check in the browser. */
export interface MachineProof {
  id: number;
  no: number;
  name: string;
  hash: string;
  seed: string;
  total: number;
  prizes: MachinePrize[];
  /** Capsule numbers in the order they were handed out. */
  pulls: number[];
  /** Which of those pulls were yours (positions from 1). */
  mine: number[];
}

export const machineMessage = (seed: string, step: number) => `machine:${seed}:${step}`;

/** The pool's order: capsule numbers 0…total−1 as they come out (`digests` = sha256 hex of machineMessage(key, i), i = 0…total−2). */
export function orderFromDigests(total: number, digests: readonly string[]): number[] {
  const order = Array.from({ length: total }, (_, i) => i);
  for (let i = 0; i < total - 1; i++) {
    const u = parseInt(digests[i]!.slice(0, 8), 16) / 2 ** 32;
    const j = i + Math.floor(u * (total - i));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order;
}

/** Which prize of the list capsule `n` holds: the capsules are numbered through the list, kind by kind. */
export function prizeIndexOf(prizes: readonly { total: number }[], capsule: number): number {
  let from = 0;
  for (let i = 0; i < prizes.length; i++) {
    from += prizes[i]!.total;
    if (capsule < from) return i;
  }
  return -1;
}

export const capsulesOf = (prizes: readonly { total: number }[]) => prizes.reduce((s, p) => s + p.total, 0);

interface Kind {
  brainrotId: string | null;
  coins: number;
  value: number;
}

const between = (rng: Rng, lo: number, hi: number) => lo + (hi - lo) * rng();
const pickOne = <T>(rng: Rng, list: readonly T[]): T | undefined => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

/** A round coin amount for a coin capsule. */
const coinAmount = (v: number) => (v < 20 ? Math.max(1, Math.round(v)) : v < 200 ? Math.round(v / 5) * 5 : Math.round(v / 50) * 50);

/**
 * Fills a machine: `total` capsules from the catalog around target multiples of the price — most at 0.25–0.75×, some about 1×,
 * a few 1.5–3× and one or two 5–12× — so that together they are worth 84–88 % of price × total. Null when this catalog can't make it
 * (then the machine isn't filled at all).
 */
export function composePool(price: number, total: number, catalog: readonly { id: string; price: number }[], rng: Rng): MachinePrize[] | null {
  for (let attempt = 0; attempt < 40; attempt++) {
    const pool = tryCompose(price, total, catalog, rng);
    if (pool) return pool;
  }
  return null;
}

function tryCompose(price: number, total: number, catalog: readonly { id: string; price: number }[], rng: Rng): MachinePrize[] | null {
  const full = price * total;
  const aim = full * between(rng, 0.853, 0.868);
  const inRange = (lo: number, hi: number, used: ReadonlySet<string>) => catalog.filter((b) => b.price >= lo * price && b.price <= hi * price && !used.has(b.id));
  const used = new Set<string>();
  const capsules: Kind[] = [];
  const add = (lo: number, hi: number, times: number): boolean => {
    const b = pickOne(rng, inRange(lo, hi, used));
    if (!b) return false;
    used.add(b.id);
    for (let i = 0; i < times; i++) capsules.push({ brainrotId: b.id, coins: 0, value: b.price });
    return true;
  };

  // The dear one grows with the machine: 7–10× of the price among 50 capsules, 8–12× among 60 (it takes ≤ a fifth of the budget).
  if (!add(total * 0.14, total * 0.2, 1)) add(total * 0.08, total * 0.14, 1);
  if (total >= 48) add(3.5, 6, 1);
  const good = Math.max(2, Math.round(total * 0.07));
  for (let i = 0; i < good; i++) add(1.5, 3, 1);
  let even = Math.max(3, Math.round(total * 0.14));
  while (even > 0) {
    const times = Math.min(even, 2);
    if (!add(0.9, 1.25, times)) break;
    even -= times;
  }

  // The rest is cheaper than the price; its average is whatever is left of the budget.
  const rest = total - capsules.length;
  const need = (aim - capsules.reduce((s, c) => s + c.value, 0)) / rest;
  if (rest < total / 2 || need < price * 0.3 || need > price * 0.68) return null;
  const kinds: Kind[] = [];
  const perKind = Math.max(4, Math.ceil(rest / 8));
  for (const [lo, hi] of [[0.15, 0.32], [0.3, 0.45], [0.4, 0.55], [0.5, 0.65], [0.6, 0.75], [0.7, 0.88]] as const) {
    const b = pickOne(rng, inRange(lo, hi, used));
    if (!b) continue;
    used.add(b.id);
    kinds.push({ brainrotId: b.id, coins: 0, value: b.price });
  }
  for (const m of [0.3, 0.6]) {
    const coins = coinAmount(price * m);
    if (!kinds.some((k) => k.coins === coins)) kinds.push({ brainrotId: null, coins, value: coins });
  }
  if (!kinds.some((k) => k.value < need) || !kinds.some((k) => k.value > need)) return null;

  const counts = kinds.map(() => 0);
  for (let i = 0; i < rest; i++) counts[i % kinds.length]!++;
  let sum = counts.reduce((s, n, i) => s + n * kinds[i]!.value, 0);
  const goal = need * rest;
  // Capsules move one by one between two kinds, always towards the goal, never emptying or flooding a kind.
  for (let step = 0; step < 600 && Math.abs(sum - goal) > full * 0.004; step++) {
    const from = Math.floor(rng() * kinds.length);
    const to = Math.floor(rng() * kinds.length);
    const d = kinds[to]!.value - kinds[from]!.value;
    if (counts[from]! < 2 || counts[to]! >= perKind + 3 || Math.abs(sum + d - goal) >= Math.abs(sum - goal)) continue;
    counts[from]!--;
    counts[to]!++;
    sum += d;
  }
  kinds.forEach((k, i) => {
    for (let n = 0; n < counts[i]!; n++) capsules.push(k);
  });

  const byKey = new Map<string, MachinePrize & { value: number }>();
  for (const c of capsules) {
    const key = c.brainrotId ?? `coins:${c.coins}`;
    const row = byKey.get(key);
    if (row) row.total++;
    else byKey.set(key, { brainrotId: c.brainrotId, coins: c.coins, total: 1, value: c.value });
  }
  const list = [...byKey.values()].sort((a, b) => b.value - a.value || (a.brainrotId ?? '').localeCompare(b.brainrotId ?? ''));
  const value = round2(list.reduce((s, p) => s + p.value * p.total, 0));
  if (capsulesOf(list) !== total || value < full * MACHINE_RTP_MIN || value > full * MACHINE_RTP_MAX) return null;
  return list.map(({ brainrotId, coins, total: n }) => ({ brainrotId, coins, total: n }));
}
