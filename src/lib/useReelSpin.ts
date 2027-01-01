import { CASE_CURVE } from './spinCurve';
import { useEffect, useRef, type RefObject } from 'react';
import { sfx } from './sound';
import { haptic } from './telegram';

interface Options {
  viewport: RefObject<HTMLElement | null>;
  track: RefObject<HTMLElement | null>;
  /** Gets `--tease`: the tier colour of the card under the marker, so the light shifts as the reel slows. */
  stage?: RefObject<HTMLElement | null>;
  marker?: RefObject<HTMLElement | null>;
  /**
   * «Сталь»: a magnified copy of the track inside a lens in the middle of the window. It gets the same x every frame,
   * scaled about the window's centre — one more transform per frame, nothing else repaints.
   */
  lens?: RefObject<HTMLElement | null>;
  lensScale?: number;
  winIndex: number;
  /** Card width plus the gap. */
  step: number;
  durationMs: number;
  running: boolean;
  /** Land at once (skip): no flight, no sounds. */
  instant?: boolean;
  /** Only one of several simultaneous reels should click. */
  ticks?: boolean;
  /** How the marker answers a card that passes it (WAAPI keyframes; the last one is its rest position). */
  kick?: Keyframe[];
  onLanded: () => void;
}


/**
 * One long flight that brakes into the exact stop: no pull back, no overshoot, no settle-back — the reel is still only
 * at its last frame, where the drop is (the owner, 2026-11-03: «остановился — и сразу дроп, без отката»).
 */
function reelX(t: number, end: number) {
  return end * CASE_CURVE.at(t);
}


/** The light and the lifted card follow the marker only once the reel slows down: at full speed they would repaint
 * the reel's glow and a card's shadow a dozen times a second for nothing anyone can see. */
const TEASE_BELOW = 0.45;

const NUDGE: Keyframe[] = [{ transform: 'translateX(-50%) scaleY(1.12)' }, { transform: 'translateX(-50%) scaleY(1)' }];

/**
 * Drives a case reel frame by frame (not a CSS transition, so it knows its speed): lands card `winIndex`
 * somewhere under the marker, clicks once per card with a pitch that follows the speed, lights up the
 * card under the marker and gives a haptic tick per card near the end. Only `transform` moves per frame (no
 * blur or other filters), so it stays smooth on weak phones.
 */
export function useReelSpin({ viewport, track, stage, marker, lens, lensScale = 1.2, winIndex, step, durationMs, running, instant, ticks = true, kick = NUDGE, onLanded }: Options) {
  const landed = useRef(onLanded);
  landed.current = onLanded;
  // Where in the card the reel stops: a little off-centre, but inside the v3 frame (it was up to ±36 px).
  const jitter = useRef((Math.random() - 0.5) * (step - 40) * 0.35);

  useEffect(() => {
    const el = track.current;
    const view = viewport.current;
    if (!running || !el || !view) return;
    const width = view.clientWidth;
    const end = -(winIndex * step + step / 2 - width / 2 + jitter.current);
    const cards = Array.from(el.children) as HTMLElement[];
    // It stops exactly where it lands (2026-11-03, the owner: «стопает без отката назад»): no overshoot and settle-back.
    let center = -1;
    let frame = 0;
    let finished = false;

    const lensTrack = lens?.current ?? null;
    const lensWidth = lensTrack?.parentElement?.clientWidth ?? 0;
    const lensAt = (x: number) => `translate3d(${lensWidth / 2 + (x - width / 2) * lensScale}px, 0, 0) scale(${lensScale})`;
    let anims: Animation[] = [];
    let safety = 0;
    const place = (x: number, speed: number, sound: boolean, move = true) => {
      if (move) {
        el.style.transform = `translate3d(${x}px, 0, 0)`;
        if (lensTrack) lensTrack.style.transform = lensAt(x);
      }
      const index = Math.floor((-x + width / 2) / step);
      if (index !== center && cards[index]) {
        cards[center]?.classList.remove('is-center');
        const slow = !sound || speed < TEASE_BELOW;
        if (slow) cards[index].classList.add('is-center');
        const tier = cards[index].dataset.tier;
        if (tier && slow) stage?.current?.style.setProperty('--tease', `var(--tier-${tier})`);
        if (sound && center !== -1) {
          if (ticks) sfx.reelTick(speed);
          marker?.current?.animate(kick, { duration: 150 });
          if (ticks && speed < 0.45) haptic('tick');
        }
        center = index;
      }
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(safety);
      cancelAnimationFrame(frame);
      place(end, 0, false);
      anims.forEach((a) => a.cancel());
      anims = [];
      if (!instant && ticks) {
        haptic('land');
        sfx.land();
      }
      landed.current();
    };

    if (instant || durationMs <= 0) {
      frame = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(frame);
    }

    // Top speed is at the start of the flight: normalise against it.
    const topSpeed = (CASE_CURVE.peak * Math.abs(end)) / durationMs;
    const started = performance.now();
    let lastX = 0;
    let lastT = started;
    // The flight itself runs on the compositor (2026-11-05: «фпс везде максимум»): the track and the lens copy are
    // moved by the Web Animations API with easeOutQuart; the loop below only follows the card under the marker for
    // the highlight, the ticks and the haptics — it doesn't move anything.
    const opts: KeyframeAnimationOptions = { duration: durationMs, easing: 'linear', fill: 'forwards' };
    anims = [el.animate(CASE_CURVE.frames(0, end, (v) => `translate3d(${v}px, 0, 0)`), opts)];
    if (lensTrack) anims.push(lensTrack.animate(CASE_CURVE.frames(0, end, lensAt), opts));
    // The clock is the animation's own (2026-11-16, the owner: «кейсы в конце падает в тайминге»): a busy first frame
    // (64 cards' pictures decoding) starts the compositor's flight late, and a wall-clock timer then declared the
    // landing while the reel was still a few cards away — the result jumped in. Now the loop reads the animation's
    // currentTime and the landing waits for the animation to really finish (a late safety net only).
    const flight = anims[0]!;
    const clock = (now: number) => {
      const ct = flight.currentTime;
      return typeof ct === 'number' ? ct : now - started;
    };
    void flight.finished.then(finish, () => {});
    safety = window.setTimeout(finish, durationMs + 4000);
    const loop = (now: number) => {
      const t = Math.min(1, clock(now) / durationMs);
      const x = reelX(t, end);
      const speed = Math.abs(x - lastX) / Math.max(1, now - lastT) / topSpeed;
      lastX = x;
      lastT = now;
      place(x, speed, true, false);
      if (t < 1) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      finished = true;
      window.clearTimeout(safety);
      cancelAnimationFrame(frame);
      anims.forEach((a) => a.cancel());
    };
  }, [running, instant, viewport, track, stage, marker, lens, lensScale, winIndex, step, durationMs, ticks, kick]);
}
