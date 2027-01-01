/**
 * «Автоматы» (2027-01 «Goo Park»): claw machines with a finite pool of capsules shared by everybody. The page shows exactly what is
 * left; every pull takes one capsule out of the pool.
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
