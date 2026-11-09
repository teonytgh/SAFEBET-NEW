/**
 * «Админ-машина» (2026-11-09, the owner: «каждый час запускается рандомный ивент из списка»). Like Steal a Brainrot's
 * hourly Admin Machine board: at the top of every hour the tick rolls one event from the pool and switches it on for
 * `minutes`; every open app plays the roll. The pool holds only events that really are what they say (x2/x4 luck change
 * the окуп chance with the 88 % average kept; tacos, FUSE and upgrader events are the look) — never a fake «luck».
 */
import type { EventId } from './events';

export const MACHINE_EVENTS: readonly EventId[] = ['cases', 'luck4', 'tacos', 'fuse', 'upgrade'];
export const MACHINE_MINUTES_MAX = 55;

export interface AdminMachine {
  enabled: boolean;
  minutes: number;
  pool: EventId[];
  /** The hour (ms since epoch / 3 600 000) of the last roll — one roll an hour. */
  lastHour: number | null;
  last: { at: number; event: EventId; until: number } | null;
}

export const DEFAULT_MACHINE: AdminMachine = { enabled: true, minutes: 20, pool: [...MACHINE_EVENTS], lastHour: null, last: null };

/** What the apps get: the last roll and the next one. */
export interface AdminMachineView {
  enabled: boolean;
  last: AdminMachine['last'];
  next: number | null;
}

export const nextHourAt = (now = Date.now()) => (Math.floor(now / 3_600_000) + 1) * 3_600_000;
