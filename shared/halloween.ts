import { floor2 } from './money';

/**
 * Хэллоуин-ивент «Ночной забег»: six Halloween brainrots race across a graveyard. Before every race the player
 * sees the lineup and each runner's odds, bets on one of them («Победит» or «В тройке») and watches the race.
 *
 * Everything comes from one pre-committed key per player (its sha256 is shown first): the lineup and form from
 * sha256("race:lineup:" + key), the finish order from sha256("race:result:" + key). Odds pay 95 % of the fair
 * price, so every bet keeps the same house edge.
 */
export const RACE_ROSTER = [
  { id: 'headless-horseman', name: 'Headless Horseman' },
  { id: 'la-casa-boo', name: 'La Casa Boo' },
  { id: 'spooky-and-pumpky', name: 'Spooky and Pumpky' },
  { id: 'witch-broom', name: 'Witch Broom' },
  { id: 'guest-666', name: 'Guest 666' },
  { id: 'eviledon', name: 'Eviledon' },
  { id: 'cerberus', name: 'Cerberus' },
  { id: 'foxini-lanternini', name: 'Foxini Lanternini' },
  { id: 'tang-tang-keletang', name: 'Tang Tang Keletang' },
  { id: 'meowl', name: 'Meowl' },
  { id: 'kraken', name: 'Kraken' },
] as const;

export type RunnerId = (typeof RACE_ROSTER)[number]['id'];

export const RACE_SIZE = 6;
export const RACE_RTP = 0.95;
/** A bet whose fair price is below this is not offered (a near-certain top-3 would pay nothing). */
export const MIN_ODDS = 1.05;
export const MAX_RACE_ITEMS = 5;
export const MIN_RACE_STAKE = 1;

export const RACE_BETS = ['win', 'top3'] as const;
export type RaceBet = (typeof RACE_BETS)[number];
/** What a new bet may be: the owner took «В тройке» off; old «top3» tickets stay readable in the history. */
export const OPEN_BETS: readonly RaceBet[] = ['win'];
export const BET_LABEL: Record<RaceBet, string> = { win: 'Победит', top3: 'В тройке' };

export const runnerName = (id: string) => RACE_ROSTER.find((r) => r.id === id)?.name ?? id;

export const lineupMessage = (seed: string) => `race:lineup:${seed}`;
export const resultMessage = (seed: string) => `race:result:${seed}`;

/** Uniform numbers in [0, 1) from a hex digest, `width` hex digits each. */
function uniforms(hex: string, width: number): number[] {
  const out: number[] = [];
  for (let i = 0; i + width <= hex.length; i += width) out.push(parseInt(hex.slice(i, i + width), 16) / 16 ** width);
  return out;
}

export interface Runner {
  id: string;
  /** Form 0…1 (for the bar on the card). */
  form: number;
  win: number | null;
  top3: number | null;
}

export interface RaceLineup {
  runners: Runner[];
  /** Plackett–Luce strengths, in lineup order. */
  strength: number[];
}

/** Chance to finish first: strength over the total. */
export function winChances(s: readonly number[]): number[] {
  const total = s.reduce((a, b) => a + b, 0);
  return s.map((x) => x / total);
}

/** Chance to finish in the first three: every ordered podium that contains the runner. */
export function top3Chances(s: readonly number[]): number[] {
  const total = s.reduce((a, b) => a + b, 0);
  const p = s.map(() => 0);
  for (let i = 0; i < s.length; i++) {
    for (let j = 0; j < s.length; j++) {
      if (j === i) continue;
      for (let k = 0; k < s.length; k++) {
        if (k === i || k === j) continue;
        const chance = (s[i]! / total) * (s[j]! / (total - s[i]!)) * (s[k]! / (total - s[i]! - s[j]!));
        p[i]! += chance;
        p[j]! += chance;
        p[k]! += chance;
      }
    }
  }
  return p;
}

export function oddsOf(chance: number): number | null {
  const odds = floor2(RACE_RTP / chance);
  return odds >= MIN_ODDS ? odds : null;
}

/** Six runners out of the roster (a shuffle) and their form for this race. */
export function lineupFromDigest(hex: string): RaceLineup {
  const u = uniforms(hex, 4);
  const pool: string[] = RACE_ROSTER.map((r) => r.id);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(u[pool.length - 1 - i]! * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  const ids = pool.slice(0, RACE_SIZE);
  // Squared uniforms: a couple of favourites and some real underdogs.
  const strength = ids.map((_, k) => Math.round((0.6 + 2.4 * u[10 + k]! ** 2) * 1000) / 1000);
  const win = winChances(strength);
  const top3 = top3Chances(strength);
  const best = Math.max(...strength);
  return {
    strength,
    runners: ids.map((id, k) => ({ id, form: strength[k]! / best, win: oddsOf(win[k]!), top3: oddsOf(top3[k]!) })),
  };
}

/** The finish order (lineup indexes, winner first): each place drawn by strength among those still running. */
export function finishOrder(strength: readonly number[], hex: string): number[] {
  const u = uniforms(hex, 8);
  const left = strength.map((_, i) => i);
  const order: number[] = [];
  for (let place = 0; left.length > 1; place++) {
    const total = left.reduce((a, i) => a + strength[i]!, 0);
    let r = u[place]! * total;
    let pick = left.length - 1;
    for (let k = 0; k < left.length; k++) {
      r -= strength[left[k]!]!;
      if (r < 0) {
        pick = k;
        break;
      }
    }
    order.push(left.splice(pick, 1)[0]!);
  }
  order.push(left[0]!);
  return order;
}

export const betWins = (bet: RaceBet, place: number) => (bet === 'win' ? place === 0 : place < 3);

export interface HalloweenEvent {
  enabled: boolean;
  /** ms */
  endsAt: number;
}

/** Halloween 2026 is over at midnight Moscow time on 1 November. */
export const DEFAULT_HALLOWEEN: HalloweenEvent = { enabled: true, endsAt: Date.UTC(2026, 9, 31, 21, 0, 0) };

export const halloweenActive = (e: HalloweenEvent, now = Date.now()) => e.enabled && e.endsAt > now;

export interface RaceResult {
  lineup: RaceLineup;
  /** Lineup indexes, winner first. */
  order: number[];
  pick: number;
  bet: RaceBet;
  odds: number;
  won: boolean;
  stakeValue: number;
  payout: { brainrotId: string | null; coins: number; itemId: number | null; value: number };
  /** The key that decided this race (its sha256 was shown before) and the next race. */
  seed: string;
  hash: string;
  nextHash: string;
  next: RaceLineup;
}

export interface HalloweenTopRow {
  name: string;
  runner: string;
  bet: RaceBet;
  odds: number;
  value: number;
  brainrotId: string | null;
  at: number;
}

export interface HalloweenState {
  event: HalloweenEvent & { active: boolean };
  nextHash: string;
  lineup: RaceLineup;
  mine: { runner: string; bet: RaceBet; odds: number; won: boolean; value: number; stakeValue: number; at: number }[];
  top: HalloweenTopRow[];
}
