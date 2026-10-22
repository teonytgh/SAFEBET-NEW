/**
 * Timed events admins switch on in «Ивенты», one by one or all at once with «Щелчок» (our take on Sammy's Snap from
 * Steal a Brainrot: a 10-second cutscene plays in every open app, then the events run until the same moment).
 *  - cases: x2 luck — real: the chance of a drop dearer than the case doubles, the 88 % average stays;
 *  - fuse, upgrade: the owner's party look for FUSE and the upgrader (banner, glow, effects) — chances don't change,
 *    so their texts never promise any (the owner's call: the look only);
 *  - tacos: «Raining Tacos» — tacos fall over every page and its track plays by itself.
 */
export const EVENT_IDS = ['cases', 'fuse', 'upgrade', 'tacos'] as const;
export type EventId = (typeof EVENT_IDS)[number];

export const EVENT_INFO: Record<EventId, { name: string; icon: string; route: string }> = {
  cases: { name: 'x2 удача в кейсах', icon: '/events/luck-cases.webp', route: 'home' },
  fuse: { name: 'Ивент FUSE', icon: '/events/luck-fuse.webp', route: 'fuse' },
  upgrade: { name: 'Ивент апгрейдера', icon: '/events/luck-upgrade.webp', route: 'upgrader' },
  tacos: { name: 'Raining Tacos', icon: '/events/tacos-icon.webp', route: 'home' },
};

/** When each event ends (ms), or null when it is off. */
export type EventsState = Record<EventId, number | null>;

export interface Snap {
  /** When the snap happened (ms) — doubles as the id every device remembers once it has played the cutscene. */
  at: number;
  endsAt: number;
  events: EventId[];
}

export const MAX_EVENT_MINUTES = 7 * 24 * 60;
export const MAX_SNAP_MINUTES = 180;
/** The cutscene: its length and the moment the fingers snap (s), as rendered by scripts/blender/snap_cutscene.py. */
export const SNAP_VIDEO_SECONDS = 10;
export const SNAP_AT_SECONDS = 181 / 24;
/** A device that opens the app this long after the snap no longer gets the cutscene (the events still run). */
export const SNAP_REPLAY_MS = 10 * 60 * 1000;

export const eventOn = (until: number | null | undefined, now = Date.now()) => !!until && until > now;
