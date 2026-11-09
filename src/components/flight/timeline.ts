/**
 * Brainrot Flight: where everything is at a moment of the show. The server's script (shared/flight.ts) is fixed before
 * the first frame; this only turns it into positions and times — it never decides anything.
 *
 * Three.js axes: +X forward along the route, +Y up, the camera on +Z looking at the plane's left side. Water at y = 0.
 */
import type { FlightScript } from '../../../shared/flight';
import { SPEED_TABLES } from '../../../shared/flight';

export const DECK_Y = 4.6;
export const CRUISE_Y = 19;
/** Wheels to the plane's origin at the model's scale (1.7). */
export const GEAR = 1.75;
export const LAUNCH_X = 0;
/** Space between two events along the route. */
export const SPAN = 26;
const CLIMB_X = 70;

export interface Timeline {
  script: FlightScript;
  step: number;
  takeoff: number;
  /** Time each event is reached (the plane is at its x). */
  at: number[];
  /** x of each event. */
  xs: number[];
  /** End of the cruise (after the last event). */
  cruiseEnd: number;
  /** Landing carrier centre. */
  landX: number;
  /** Touchdown time and the time the plane stops. */
  touch: number;
  stop: number;
  /** Downed: the hit, the splash. */
  hit: number | null;
  splash: number | null;
  end: number;
}

export function makeTimeline(script: FlightScript): Timeline {
  const pace = SPEED_TABLES[script.speed].pace;
  const step = 1.55 / pace;
  const takeoff = 2.6 / Math.sqrt(pace);
  const k = script.events.length;
  const xs = script.events.map((_, i) => CLIMB_X + (i + 0.5) * SPAN);
  const at = script.events.map((_, i) => takeoff + (i + 0.5) * step);
  const cruiseEnd = takeoff + k * step;
  const landX = CLIMB_X + k * SPAN + 70;
  const touch = cruiseEnd + 3.0 / Math.sqrt(pace);
  const stop = touch + 1.6;
  const hit = script.landed ? null : takeoff + ((script.downAt ?? 0) + 0.3) * step;
  const splash = hit === null ? null : hit + 1.9;
  const end = splash !== null ? splash + 1.6 : stop + 0.6;
  return { script, step, takeoff, at, xs, cruiseEnd, landX, touch, stop, hit, splash, end };
}

const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const easeIn = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t);
const easeOut = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : 1 - (1 - t) * (1 - t));

export interface PlanePose {
  x: number;
  y: number;
  pitch: number;
  roll: number;
  /** Propeller turns per second. */
  prop: number;
  /** 0…1: smoke from the engine (after a rocket). */
  smoke: number;
  falling: boolean;
  sunk: boolean;
}

/** x at time t during the climb and cruise (constant ground speed after the deck run). */
function cruiseX(tl: Timeline, t: number) {
  if (t <= tl.takeoff) {
    // Deck run (accelerating) then the climb: x from -22 to CLIMB_X.
    const u = t / tl.takeoff;
    return -22 + (CLIMB_X + 22) * easeIn(u);
  }
  return CLIMB_X + ((t - tl.takeoff) / tl.step) * SPAN;
}

export function poseAt(tl: Timeline, t: number, clock: number, damage: number): PlanePose {
  const sway = Math.sin(clock * 1.7) * 0.45 + Math.sin(clock * 0.63) * 0.3;
  if (t <= 0) return { x: -22, y: DECK_Y + GEAR, pitch: 0, roll: 0, prop: 6, smoke: 0, falling: false, sunk: false };
  // Downed: from the hit the plane noses over and falls into the sea.
  if (tl.hit !== null && t >= tl.hit) {
    const x0 = cruiseX(tl, tl.hit);
    const f = t - tl.hit;
    const fall = Math.min(f, tl.splash! - tl.hit);
    const u = fall / (tl.splash! - tl.hit);
    const x = x0 + fall * (SPAN / tl.step) * (1 - 0.35 * u);
    const y = Math.max(-3, CRUISE_Y + sway * (1 - u) + 2.2 * Math.sin(Math.min(1, u * 2.2) * Math.PI) * (1 - u) - (CRUISE_Y + 0.4) * easeIn(u));
    const sunk = t > tl.splash!;
    const sink = sunk ? Math.min(1, (t - tl.splash!) / 1.4) : 0;
    return {
      x,
      y: sunk ? -0.4 - sink * 3 : y,
      pitch: -0.15 - 1.05 * easeIn(u),
      roll: f * 4.2,
      prop: sunk ? 0 : 14 * (1 - u * 0.7),
      smoke: 1,
      falling: true,
      sunk,
    };
  }
  if (t <= tl.takeoff) {
    const u = t / tl.takeoff;
    const x = cruiseX(tl, t);
    // Leaves the deck's end (x = 30) and climbs.
    const lift = x <= 28 ? 0 : ease((x - 28) / (CLIMB_X - 28));
    return { x, y: DECK_Y + GEAR + (CRUISE_Y - DECK_Y - GEAR) * lift + sway * lift, pitch: 0.32 * Math.sin(lift * Math.PI) + (x > 20 && lift === 0 ? 0.05 : 0), roll: 0, prop: 6 + 24 * u, smoke: damage, falling: false, sunk: false };
  }
  if (t <= tl.cruiseEnd) {
    return { x: cruiseX(tl, t), y: CRUISE_Y + sway, pitch: Math.cos(clock * 1.7) * 0.05, roll: Math.sin(clock * 1.1) * 0.08, prop: 30, smoke: damage, falling: false, sunk: false };
  }
  // Landing: glide down to the deck, touch, roll to a stop.
  const x1 = cruiseX(tl, tl.cruiseEnd);
  const touchX = tl.landX - 20;
  if (t <= tl.touch) {
    const u = (t - tl.cruiseEnd) / (tl.touch - tl.cruiseEnd);
    const x = x1 + (touchX - x1) * u;
    const y = CRUISE_Y + (DECK_Y + GEAR - CRUISE_Y) * ease(u) + sway * (1 - u);
    return { x, y, pitch: -0.18 * Math.sin(u * Math.PI) + 0.1 * easeIn(u), roll: 0, prop: 30 - 8 * u, smoke: damage, falling: false, sunk: false };
  }
  const u = Math.min(1, (t - tl.touch) / (tl.stop - tl.touch));
  const bounce = Math.max(0, Math.sin(Math.min(1, u * 3) * Math.PI)) * 0.35 * (1 - u);
  return { x: touchX + 30 * easeOut(u), y: DECK_Y + GEAR + bounce, pitch: 0.06 * (1 - u), roll: 0, prop: 22 * (1 - u) + 4, smoke: damage * (1 - u), falling: false, sunk: false };
}

/** Index of the last event reached by time t (−1 = none), never past the downed step. */
export function reachedAt(tl: Timeline, t: number) {
  let n = -1;
  for (let i = 0; i < tl.at.length; i++) {
    if (tl.script.downAt !== null && i >= tl.script.downAt) break;
    if (t >= tl.at[i]!) n = i;
  }
  return n;
}
