import { forwardRef, useImperativeHandle, useRef, type CSSProperties } from 'react';
import { GhostArt } from './HalloweenArt';
import { runnerName, type RaceLineup } from '../../shared/halloween';
import { cx } from '../lib/format';
import { sfx } from '../lib/sound';

export interface RaceTrackHandle {
  /** Runs the race so that runners cross the line in `order` (lineup indexes); resolves when the last one is in. */
  run(order: readonly number[], seed: string, fast: boolean, onLeader?: (index: number) => void): Promise<void>;
  /** Back to the start line. */
  reset(): void;
}

interface Props {
  lineup: RaceLineup;
  /** The runner the player backs (highlighted lane). */
  pick: number | null;
  /** Finish places (lineup index → place) once a race is over, for the badges at the line. */
  places: number[] | null;
}

/** A tiny deterministic PRNG, so the same race always looks the same (mulberry32). */
function prng(hex: string) {
  let a = parseInt(hex.slice(0, 8), 16) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Same as `--start` / `--finish` in halloween.css. */
const START = 28;
const FINISH = 22;

/** Speeds up from the gate, then a steady gallop: position 0…1 over x = time / finish time. */
const ACCEL = 0.12;
const gait = (x: number) => (x < ACCEL ? (x * x) / (2 * ACCEL) : x - ACCEL / 2) / (1 - ACCEL / 2);

/**
 * Six lanes across the graveyard, start on the left, finish gate on the right. Runners are moved frame by frame
 * (transform only): each has its own finish time by place plus a few waves of «form» that make them overtake each
 * other on the way, so the race looks alive but always ends in the decided order.
 */
export const RaceTrack = forwardRef<RaceTrackHandle, Props>(function RaceTrack({ lineup, pick, places }, ref) {
  const track = useRef<HTMLDivElement>(null);
  const runners = useRef<(HTMLDivElement | null)[]>([]);
  const frame = useRef(0);

  function place(el: HTMLDivElement, x: number, bob: number, tilt: number) {
    el.style.transform = `translate3d(${x}px, ${bob}px, 0) rotate(${tilt}deg)`;
  }

  useImperativeHandle(ref, () => ({
    reset() {
      cancelAnimationFrame(frame.current);
      track.current?.classList.remove('is-running', 'is-finished');
      runners.current.forEach((el) => {
        if (!el) return;
        el.classList.remove('is-boost', 'is-spooked', 'is-leader', 'is-in');
        el.style.transform = '';
      });
    },
    run(order, seed, fast, onLeader) {
      cancelAnimationFrame(frame.current);
      const box = track.current;
      if (!box) return Promise.resolve();
      const rnd = prng(seed);
      const lane = box.querySelector('.rc-lane');
      const body = box.querySelector('.rc-runner');
      // From the start line (left: --start) until the runner's nose is through the finish gate (--finish from the right).
      const travel = (lane?.clientWidth ?? 300) - START - FINISH - (body?.clientWidth ?? 40) + 8;
      const base = fast ? 2700 : 5800;
      // Finish times by place: the winner first, small gaps behind.
      const finishAt: number[] = [];
      let t = base;
      order.forEach((runner, k) => {
        if (k > 0) t += base * (0.025 + rnd() * 0.04);
        finishAt[runner] = t;
      });
      const waves = lineup.runners.map(() =>
        [1, 2, 3].map((j) => ({ amp: (0.05 + rnd() * 0.05) / j, freq: j + rnd() * 1.5, phase: rnd() * Math.PI * 2 })),
      );
      const last = lineup.runners.map(() => 0);
      const state = lineup.runners.map(() => '');
      const total = Math.max(...finishAt) + 250;
      let leader = -1;
      let nextStep = 0;
      box.classList.add('is-running');
      box.classList.remove('is-finished');
      const start = performance.now();
      return new Promise((resolve) => {
        const tick = (now: number) => {
          const elapsed = now - start;
          let best = -1;
          let bestPos = -1;
          lineup.runners.forEach((_, i) => {
            const el = runners.current[i];
            if (!el) return;
            const x = Math.min(1, elapsed / finishAt[i]!);
            const wobble = waves[i]!.reduce((s, w) => s + w.amp * Math.sin(2 * Math.PI * w.freq * x + w.phase), 0) * Math.sin(Math.PI * x);
            const pos = x >= 1 ? 1 : Math.min(0.995, Math.max(last[i]!, gait(x) + wobble));
            const speed = (pos - last[i]!) * finishAt[i]! / 16.7;
            last[i] = pos;
            const running = x < 1;
            const mood = !running ? 'in' : speed > 1.35 ? 'boost' : speed < 0.55 && x > 0.15 ? 'spooked' : '';
            if (mood !== state[i]) {
              el.classList.toggle('is-boost', mood === 'boost');
              el.classList.toggle('is-spooked', mood === 'spooked');
              el.classList.toggle('is-in', mood === 'in');
              state[i] = mood;
            }
            const stride = running ? Math.sin((elapsed / (fast ? 70 : 95)) + i * 1.7) : 0;
            place(el, pos * travel, -Math.abs(stride) * 4, stride * 6);
            if (pos > bestPos) {
              bestPos = pos;
              best = i;
            }
          });
          if (best !== leader && bestPos > 0.08) {
            if (leader >= 0) runners.current[leader]?.classList.remove('is-leader');
            runners.current[best]?.classList.add('is-leader');
            leader = best;
            onLeader?.(best);
          }
          if (elapsed > nextStep && elapsed < total - 250) {
            sfx.step();
            nextStep = elapsed + (fast ? 90 : 130);
          }
          if (elapsed < total) frame.current = requestAnimationFrame(tick);
          else {
            box.classList.remove('is-running');
            box.classList.add('is-finished');
            resolve();
          }
        };
        frame.current = requestAnimationFrame(tick);
      });
    },
  }));

  return (
    <div className="rc-track" ref={track}>
      <span className="rc-gate rc-gate--start" aria-hidden="true" />
      <span className="rc-gate rc-gate--finish" aria-hidden="true" />
      {lineup.runners.map((r, i) => (
        <div key={`${r.id}-${i}`} className={cx('rc-lane', pick === i && 'is-pick')} style={{ '--lane': i } as CSSProperties}>
          <span className="rc-lane__no" aria-hidden="true">
            {i + 1}
          </span>
          <div className="rc-runner" ref={(el) => void (runners.current[i] = el)}>
            <span className="rc-runner__dust" aria-hidden="true" />
            <img src={`/brainrots/${r.id}.webp`} alt={runnerName(r.id)} draggable={false} />
            <GhostArt className="rc-runner__spook" />
            <span className="rc-runner__crown" aria-hidden="true" />
          </div>
          {places && (
            <span className={cx('rc-lane__place', places[i]! < 3 && `is-p${places[i]! + 1}`)} style={{ '--p': places[i] } as CSSProperties}>
              {places[i]! + 1}
            </span>
          )}
        </div>
      ))}
    </div>
  );
});
