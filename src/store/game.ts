import { findBrainrot, getBrainrot, type Brainrot } from '../data/brainrots';
import { payoutFor, type Payout } from '../lib/payout';
import { currentPromo, windowIndexAt } from '../lib/promo';
import { randomId } from '../lib/random';
import { createStore, useStore } from './createStore';

export type GameId = 'upgrader' | 'dice' | 'crash';

export interface InventoryItem {
  uid: string;
  brainrotId: string;
  /** Won in a round whose animation is still playing. */
  hidden?: boolean;
}

export interface DropRecord {
  brainrotId: string;
  at: number;
  game: GameId;
}

export interface PromoActivation {
  code: string;
  percent: number;
  windowIndex: number;
}

export interface ActiveCrash {
  brainrotId: string;
  crashPoint: number;
  autoCashout: number | null;
}

export interface GameState {
  balance: number;
  /** Coins won in a round whose animation is still playing. */
  pendingCoins: number;
  inventory: InventoryItem[];
  drops: DropRecord[];
  promo: PromoActivation | null;
  usedPromoWindows: number[];
  crashHistory: number[];
  activeCrash: ActiveCrash | null;
}

const STORAGE_KEY = 'ggbrainx:state:v1';
const DAY_MS = 24 * 60 * 60 * 1000;

const EMPTY: GameState = {
  balance: 0,
  pendingCoins: 0,
  inventory: [],
  drops: [],
  promo: null,
  usedPromoWindows: [],
  crashHistory: [],
  activeCrash: null,
};

function isCount(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

function isKnown(id: unknown): id is string {
  return typeof id === 'string' && findBrainrot(id) !== undefined;
}

function sanitize(raw: unknown): GameState {
  if (!raw || typeof raw !== 'object') return EMPTY;
  const s = raw as Record<string, unknown>;
  const list = (v: unknown) => (Array.isArray(v) ? (v as unknown[]) : []);
  const obj = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : null);

  const inventory = list(s.inventory).flatMap((v) => {
    const i = obj(v);
    return i && typeof i.uid === 'string' && isKnown(i.brainrotId)
      ? [{ uid: i.uid, brainrotId: i.brainrotId, hidden: i.hidden === true }]
      : [];
  });
  const drops = list(s.drops).flatMap((v) => {
    const d = obj(v);
    return d && isKnown(d.brainrotId) && isCount(d.at) && typeof d.game === 'string'
      ? [{ brainrotId: d.brainrotId, at: d.at, game: d.game as GameId }]
      : [];
  });
  const p = obj(s.promo);
  const promo =
    p && typeof p.code === 'string' && isCount(p.percent) && isCount(p.windowIndex)
      ? { code: p.code, percent: p.percent, windowIndex: p.windowIndex }
      : null;
  const c = obj(s.activeCrash);
  const activeCrash =
    c && isKnown(c.brainrotId) && isCount(c.crashPoint)
      ? { brainrotId: c.brainrotId, crashPoint: c.crashPoint, autoCashout: isCount(c.autoCashout) ? c.autoCashout : null }
      : null;

  return {
    balance: isCount(s.balance) ? Math.floor(s.balance) : 0,
    pendingCoins: isCount(s.pendingCoins) ? Math.floor(s.pendingCoins) : 0,
    inventory,
    drops,
    promo,
    usedPromoWindows: list(s.usedPromoWindows).filter(isCount),
    crashHistory: list(s.crashHistory).filter(isCount).slice(0, 20),
    activeCrash,
  };
}

function load(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function save(state: GameState) {
  try {
    const cutoff = Date.now() - DAY_MS;
    const trimmed: GameState = {
      ...state,
      drops: state.drops.filter((d) => d.at >= cutoff),
      usedPromoWindows: state.usedPromoWindows.slice(-50),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Storage can be unavailable (private mode); the session still works in memory.
  }
}

function withItem(state: GameState, brainrotId: string, hidden: boolean): GameState {
  return { ...state, inventory: [...state.inventory, { uid: randomId(), brainrotId, hidden }] };
}

function withDrop(state: GameState, brainrot: Brainrot | null, game: GameId): GameState {
  if (!brainrot) return state;
  return { ...state, drops: [...state.drops, { brainrotId: brainrot.id, at: Date.now(), game }] };
}

function revealAll(state: GameState): GameState {
  if (state.pendingCoins === 0 && !state.inventory.some((i) => i.hidden)) return state;
  return {
    ...state,
    balance: state.balance + state.pendingCoins,
    pendingCoins: 0,
    inventory: state.inventory.map((i) => (i.hidden ? { uid: i.uid, brainrotId: i.brainrotId } : i)),
  };
}

function crashResult(state: GameState, cashoutAt: number | null): { state: GameState; payout: Payout | null } {
  const round = state.activeCrash;
  if (!round) return { state, payout: null };
  const won = cashoutAt !== null && cashoutAt <= round.crashPoint;
  const payout = won ? payoutFor(getBrainrot(round.brainrotId).price * cashoutAt) : null;
  let next: GameState = {
    ...state,
    activeCrash: null,
    crashHistory: [round.crashPoint, ...state.crashHistory].slice(0, 20),
  };
  if (payout) {
    if (payout.brainrot) next = withDrop(withItem(next, payout.brainrot.id, false), payout.brainrot, 'crash');
    next = { ...next, balance: next.balance + payout.coins };
  }
  return { state: next, payout };
}

/** A round interrupted by closing the app resolves by its auto-cashout, as if the player had stayed. */
function resolveInterrupted(state: GameState): GameState {
  let next = revealAll(state);
  const round = next.activeCrash;
  if (round) {
    const auto = round.autoCashout !== null && round.autoCashout <= round.crashPoint ? round.autoCashout : null;
    next = crashResult(next, auto).state;
  }
  return next;
}

const store = createStore<GameState>(resolveInterrupted(load()));
save(store.get());
store.subscribe(() => save(store.get()));

export const useGame = () => useStore(store);
export const getGame = () => store.get();

export function visibleInventory(state: GameState): InventoryItem[] {
  return state.inventory.filter((i) => !i.hidden);
}

export function ownsVisible(state: GameState, uid: string | null | undefined): boolean {
  return !!uid && state.inventory.some((i) => i.uid === uid && !i.hidden);
}

export function activePromo(state: GameState, now: number): PromoActivation | null {
  return state.promo && state.promo.windowIndex === windowIndexAt(now) ? state.promo : null;
}

export function topDrop(state: GameState, now: number): { brainrot: Brainrot; at: number } | null {
  let best: { brainrot: Brainrot; at: number } | null = null;
  for (const d of state.drops) {
    if (d.at < now - DAY_MS) continue;
    const brainrot = getBrainrot(d.brainrotId);
    if (!best || brainrot.price > best.brainrot.price) best = { brainrot, at: d.at };
  }
  return best;
}

export function buy(brainrotId: string): boolean {
  const price = getBrainrot(brainrotId).price;
  if (store.get().balance < price) return false;
  store.set((s) => withItem({ ...s, balance: s.balance - price }, brainrotId, false));
  return true;
}

export const DEPOSIT_MIN = 10;
export const DEPOSIT_MAX = 1_000_000;

export function deposit(amount: number): { bonus: number } {
  if (!Number.isInteger(amount) || amount < DEPOSIT_MIN || amount > DEPOSIT_MAX) return { bonus: 0 };
  const state = store.get();
  const promo = activePromo(state, Date.now());
  const bonus = promo ? Math.floor((amount * promo.percent) / 100) : 0;
  store.set((s) => ({
    ...s,
    balance: s.balance + amount + bonus,
    promo: promo ? null : s.promo,
    usedPromoWindows: promo ? [...s.usedPromoWindows, promo.windowIndex] : s.usedPromoWindows,
  }));
  return { bonus };
}

export type PromoResult = 'ok' | 'invalid' | 'used' | 'active';

export function activatePromo(input: string): PromoResult {
  const now = Date.now();
  const promo = currentPromo(now);
  const state = store.get();
  if (input.trim().toUpperCase() !== promo.code) return 'invalid';
  if (state.usedPromoWindows.includes(promo.windowIndex)) return 'used';
  if (activePromo(state, now)) return 'active';
  store.set((s) => ({ ...s, promo: { code: promo.code, percent: promo.percent, windowIndex: promo.windowIndex } }));
  return 'ok';
}

/**
 * Applies a finished round right away (stake out, winnings in) so closing the app mid-animation loses nothing;
 * winnings stay hidden until `reveal()` so the animation does not spoil the result.
 */
export function settleRound(stakeUid: string, game: GameId, reward: Payout | null): boolean {
  if (!ownsVisible(store.get(), stakeUid)) return false;
  store.set((s) => {
    let next: GameState = { ...s, inventory: s.inventory.filter((i) => i.uid !== stakeUid) };
    if (reward) {
      if (reward.brainrot) next = withDrop(withItem(next, reward.brainrot.id, true), reward.brainrot, game);
      next = { ...next, pendingCoins: next.pendingCoins + reward.coins };
    }
    return next;
  });
  return true;
}

export function reveal() {
  store.set(revealAll);
}

export function startCrash(stakeUid: string, crashPoint: number, autoCashout: number | null): boolean {
  const state = store.get();
  const item = state.inventory.find((i) => i.uid === stakeUid && !i.hidden);
  if (!item || state.activeCrash) return false;
  store.set((s) => ({
    ...s,
    inventory: s.inventory.filter((i) => i.uid !== stakeUid),
    activeCrash: { brainrotId: item.brainrotId, crashPoint, autoCashout },
  }));
  return true;
}

export function finishCrash(cashoutAt: number | null): Payout | null {
  const { state, payout } = crashResult(store.get(), cashoutAt);
  store.set(() => state);
  return payout;
}

export function abandonCrash() {
  store.set(resolveInterrupted);
}

export function resetProgress() {
  store.set(() => EMPTY);
}
