/**
 * «Brainrot Flight» (2026-11-09, the owner: «полноценная 3D-игра… вдохновлённая Aviamasters»). A plane takes off from a
 * carrier and flies a route of K events: a brainrot to pick up (adds its catalog price to the total), a multiplier
 * (×2…×5), a rocket (halves the total) or open sky. The total starts at the bet. At the end the plane either lands on
 * the second carrier — the total is paid in coins — or it was shot down earlier and falls into the sea (nothing paid).
 *
 * Honesty (shown = played):
 *  - Everything is decided on the server before the animation from the player's «Честная игра» seed pair
 *    (server/fair.ts): one 52-bit number per draw, in the order below. The animation only shows that script.
 *  - Whether the plane lands is ONE draw with a fixed probability per speed (`landChance`), never tied to the total, the
 *    balance or the history. A plane that doesn't land is downed at a step drawn UNIFORMLY over the route — losses are not
 *    staged next to the landing deck.
 *  - Each speed has the same RTP; the slower speeds land more often and pay less, the faster ones the other way round
 *    (volatility). `landChance` = RTP / E[min(total, cap)] with E measured once by simulation for the table
 *    (`MEAN_TOTAL`, scripts/flight-sim.mjs checks it with ≥ 1 000 000 rounds).
 */

export const FLIGHT_MIN_BET = 15;
export const FLIGHT_BET_PRESETS = [15, 25, 50, 100, 250, 500, 1000, 5000] as const;
/** The total never grows past this many bets (the payout cap, like the original's ×250). */
export const FLIGHT_MAX_MULT = 250;

export type FlightSpeed = 'slow' | 'normal' | 'fast' | 'turbo';
export const FLIGHT_SPEEDS: FlightSpeed[] = ['slow', 'normal', 'fast', 'turbo'];

export interface SpeedTable {
  label: string;
  /** Risk in words for the panel. */
  risk: string;
  /** Route length: steps from kMin to kMax, uniform. */
  kMin: number;
  kMax: number;
  /** Per step: brainrot, multiplier, rocket; the rest is open sky. */
  pAdd: number;
  pMult: number;
  pRocket: number;
  /** A brainrot's target value in bets, with weights. */
  adds: [value: number, weight: number][];
  /** Multipliers with weights. */
  mults: [value: number, weight: number][];
  /** Animation pace (1 = normal). */
  pace: number;
}

export const SPEED_TABLES: Record<FlightSpeed, SpeedTable> = {
  slow: {
    label: 'Черепаха',
    risk: 'низкий риск',
    kMin: 6,
    kMax: 9,
    pAdd: 0.55,
    pMult: 0.05,
    pRocket: 0.12,
    adds: [[0.05, 40], [0.1, 35], [0.2, 20], [0.5, 5]],
    mults: [[2, 80], [3, 20]],
    pace: 0.8,
  },

  normal: {
    label: 'Пешком',
    risk: 'средний риск',
    kMin: 8,
    kMax: 12,
    pAdd: 0.48,
    pMult: 0.05,
    pRocket: 0.18,
    adds: [[0.1, 40], [0.25, 32], [0.5, 20], [1, 8]],
    mults: [[2, 65], [3, 25], [4, 10]],
    pace: 1,
  },

  fast: {
    label: 'Кролик',
    risk: 'высокий риск',
    kMin: 10,
    kMax: 15,
    pAdd: 0.42,
    pMult: 0.06,
    pRocket: 0.22,
    adds: [[0.2, 40], [0.4, 30], [0.6, 20], [1, 10]],
    mults: [[2, 55], [3, 25], [4, 12], [5, 8]],
    pace: 1.35,
  },

  turbo: {
    label: 'Молния',
    risk: 'очень высокий риск',
    kMin: 12,
    kMax: 18,
    pAdd: 0.4,
    pMult: 0.07,
    pRocket: 0.24,
    adds: [[0.25, 40], [0.5, 30], [0.8, 20], [1.5, 10]],
    mults: [[2, 50], [3, 25], [4, 15], [5, 10]],
    pace: 1.8,
  },

};

/**
 * E[min(total, FLIGHT_MAX_MULT)] in bets for each table, measured by scripts/flight-sim.mjs (the brainrot values taken
 * at their targets). The server's landing chance is RTP / this.
 */
export const MEAN_TOTAL: Record<FlightSpeed, number> = {
  slow: 1.495,
  normal: 2.172,
  fast: 3.042,
  turbo: 4.602,
};

export function landChance(speed: FlightSpeed, rtp: number) {
  return Math.min(0.97, rtp / MEAN_TOTAL[speed]);
}

export type FlightEvent =
  | { k: 'add'; v: number; brainrotId?: string; total: number }
  | { k: 'mult'; m: number; total: number }
  | { k: 'rocket'; total: number }
  | { k: 'sky'; total: number };

export interface FlightScript {
  speed: FlightSpeed;
  bet: number;
  events: FlightEvent[];
  /** Landed on the second carrier (else downed by a rocket at `downAt`). */
  landed: boolean;
  /** Index of the step where the plane was downed (it never reaches the later ones), or null. */
  downAt: number | null;
  /** What the flight pays: the capped total if landed, else 0. */
  payout: number;
}

type Rng = () => number;

function pick<T>(list: [T, number][], r: number): T {
  const total = list.reduce((s, [, w]) => s + w, 0);
  let x = r * total;
  for (const [v, w] of list) {
    x -= w;
    if (x < 0) return v;
  }
  return list[list.length - 1]![0];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Plays a round. Draw order: route length, then per step (kind, value), then landing, then the downed step.
 * `priceFor(target)` turns a brainrot's target value (in coins) into a real catalog brainrot and its price; without it
 * the target value itself is used (the simulation).
 */
export function playFlight(
  speed: FlightSpeed,
  bet: number,
  rtp: number,
  rng: Rng,
  priceFor?: (target: number) => { id: string; price: number } | null,
  maxWin = Infinity,
): FlightScript {
  const t = SPEED_TABLES[speed];
  const cap = Math.min(bet * FLIGHT_MAX_MULT, maxWin);
  const k = t.kMin + Math.floor(rng() * (t.kMax - t.kMin + 1));
  let total = bet;
  const events: FlightEvent[] = [];
  for (let i = 0; i < k; i++) {
    const r = rng();
    const v = rng();
    if (r < t.pAdd) {
      const target = pick(t.adds, v) * bet;
      const real = priceFor?.(target);
      const add = real ? real.price : round2(target);
      total = Math.min(cap, round2(total + add));
      events.push({ k: 'add', v: add, brainrotId: real?.id, total });
    } else if (r < t.pAdd + t.pMult) {
      const m = pick(t.mults, v);
      total = Math.min(cap, round2(total * m));
      events.push({ k: 'mult', m, total });
    } else if (r < t.pAdd + t.pMult + t.pRocket) {
      total = round2(total / 2);
      events.push({ k: 'rocket', total });
    } else {
      events.push({ k: 'sky', total });
    }
  }
  const landed = rng() < landChance(speed, rtp);
  const down = rng();
  const downAt = landed ? null : Math.floor(down * k);
  return { speed, bet, events, landed, downAt, payout: landed ? total : 0 };
}
