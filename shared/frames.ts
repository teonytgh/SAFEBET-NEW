/** Avatar frames (2027-01): cosmetic only, opened by the day streak — no coins, no odds. */
export interface FrameDef {
  id: string;
  name: string;
  /** Streak days needed. */
  days: number;
}
export const FRAMES: FrameDef[] = [];
