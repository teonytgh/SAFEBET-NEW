/** Avatar frames (2027-01): cosmetic only, opened by the day streak — no coins, no odds. Drawn in src/components/goo/AvatarFrame.tsx. */
export interface FrameDef {
  id: string;
  name: string;
  /** Streak days needed (the player's best run, so an opened frame never closes). */
  days: number;
}
export const FRAMES: FrameDef[] = [
  { id: 'goo', name: 'Слизь', days: 1 },
  { id: 'popcorn', name: 'Попкорн', days: 3 },
  { id: 'ticket', name: 'Билетик', days: 5 },
  { id: 'stars', name: 'Звездопад', days: 7 },
  { id: 'snow', name: 'Иней', days: 10 },
  { id: 'flame', name: 'Жара', days: 14 },
  { id: 'crown', name: 'Корона', days: 21 },
  { id: 'gold', name: 'Золотая слизь', days: 30 },
];

/** The next frame a run of `days` days is heading to (the best run decides what is open). */
export const nextFrame = (best: number) => FRAMES.find((f) => f.days > best) ?? null;
