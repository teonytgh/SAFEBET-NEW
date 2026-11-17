import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties } from 'react';
import { cx, formatChance } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';

/** Skins with their own Blender art for the ring: only the current one's pictures are loaded. */
const skin = () => (typeof document === 'undefined' ? '' : document.documentElement.dataset.palette ?? '');
/** The draft «Сталь» skin: the chance fills the disc from the bottom, marks 0 / 50 / 100, the chance said in words. */
const steelOn = () => typeof document !== 'undefined' && document.documentElement.dataset.skin === 'steel';

/** The chance in words under the number («Сталь»). */
export function chanceWord(chance: number): string {
  if (chance < 0.15) return 'очень низкий шанс';
  if (chance < 0.35) return 'низкий шанс';
  if (chance < 0.6) return 'средний шанс';
  return 'высокий шанс';
}

/** «Сталь»: where the marks sit (degrees from the top, clockwise) — the zone grows clockwise from the top. */
const STEEL_MARKS = [
  { label: '0%', at: 0 },
  { label: '25%', at: 90 },
  { label: '50%', at: 180 },
  { label: '75%', at: 270 },
];

export interface UpgradeRingHandle {
  /** Spins the needle forward to `angle` (0° = top, clockwise) over `ms`, several full turns first. */
  spin(angle: number, ms: number, turns: number): Promise<void>;
}

interface Props {
  chance: number | null;
  multiplier: number | null;
  result: 'win' | 'lose' | null;
  /** Under «0%» while nothing is set: what to do next («выбери брейнрота», «выбери цель»). */
  idle?: string;
}

const TICK_DEG = 7.5;

/**
 * The spin's curve (2026-11-17, the owner: «чутка стандартно медленно крутился вначале и потом потихоньку
 * остановился, 5 сек»): a short wind-up from rest, then one long gradual stop — cubic-bezier(0.32, 0, 0.12, 1).
 * The compositor runs the same bezier (`SPIN_EASE`); `spinAt` solves it here for the ticks.
 */
const SPIN_EASE = 'cubic-bezier(0.32, 0, 0.12, 1)';
const BZ = [0.32, 0, 0.12, 1] as const;
const bez = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
const spinAt = (x: number) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (bez(BZ[0], BZ[2], mid) < x) lo = mid;
    else hi = mid;
  }
  return bez(BZ[1], BZ[3], (lo + hi) / 2);
};

/** A number that glides to its new value instead of jumping (the chance in the middle of the ring). */
function useGlide(value: number | null, ms = 380) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (value === null || from.current === null) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = performance.now();
    const a = from.current;
    let frame = 0;
    const loop = (now: number) => {
      const k = Math.min(1, (now - start) / ms);
      const v = a + (value - a) * (1 - (1 - k) ** 3);
      from.current = v;
      setShown(v);
      if (k < 1) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [value, ms]);
  return shown;
}

/**
 * Plain HTML ring: a conic-gradient arc for the win chance and a needle turned frame by frame.
 * (The previous SVG version animated a CSS transform on an SVG group, which stutters in Android WebView.)
 */
export const UpgradeRing = forwardRef<UpgradeRingHandle, Props>(function UpgradeRing({ chance, multiplier, result, idle }, ref) {
  const needle = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const shownChance = useGlide(chance);
  const angle = useRef(0);
  const frame = useRef(0);
  const spinning = useRef(false);
  const [art] = useState(skin);
  const [steel] = useState(steelOn);

  const growlRef = useRef<{ stop(): void } | null>(null);
  useEffect(() => () => {
    growlRef.current?.stop();
    cancelAnimationFrame(frame.current);
    anims.current.forEach((a) => a.cancel());
  }, []);

  // Spins run on the compositor (2026-11-05, the owner: «у всех лагает — плавно ценой всего»): the needle and its
  // trail are turned by the Web Animations API (transform only), so a busy main thread can't make them stutter. The
  // old version wrote two CSS variables on the whole ring every frame — a style recalc and a conic-gradient repaint 60
  // times a second. The rAF loop below only times the ticks' sound and haptics; it writes nothing to the DOM.
  const anims = useRef<Animation[]>([]);
  useImperativeHandle(ref, () => ({
    spin(target, ms, turns) {
      cancelAnimationFrame(frame.current);
      anims.current.forEach((a) => a.cancel());
      const from = angle.current;
      const base = from - (from % 360);
      const to = base + turns * 360 + target;
      const started = performance.now();
      let lastTick = Math.floor(from / TICK_DEG);
      let lastA = from;
      let lastT = started;
      const top = (2.2 * (to - from)) / ms;
      spinning.current = true;
      root.current?.classList.add('is-spinning');
      // Linear at full speed, then the ease-out cubic (cubic-bezier(0.33, 1, 0.68, 1)) for the last two seconds.
      // The same cubic as cubic-bezier for the compositor; spinAt below follows it for the ticks and the growl.
      const turn: Keyframe[] = [{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }];
      const opts: KeyframeAnimationOptions = { duration: ms, easing: SPIN_EASE, fill: 'forwards' };
      growlRef.current?.stop();
      // No «гррр» loop any more (2026-11-08, the owner: «звук газонокосилки убери, сделай приятнее»): only soft ticks.
      const growl = { set: (_: number) => {}, stop: () => {} };
      growlRef.current = growl;
      const els = [needle.current, trail.current].filter((e): e is HTMLElement => !!e);
      anims.current = els.map((e) => e.animate(turn, opts));
      // The trail fades as the wheel slows (opacity — also on the compositor).
      if (trail.current) anims.current.push(trail.current.animate([{ opacity: 1 }, { opacity: 0.85, offset: 0.4 }, { opacity: 0 }], { duration: ms, easing: 'ease-in', fill: 'forwards' }));
      return new Promise((resolve) => {
        // The animation's own clock (2026-11-16): a late first compositor frame must not end the spin early.
        const flight = anims.current[0];
        const step = (now: number) => {
          const ct = flight?.currentTime;
          const t = Math.min(1, (typeof ct === 'number' ? ct : now - started) / ms);
          const a = from + (to - from) * spinAt(t);
          const speed = Math.min(1, (a - lastA) / Math.max(1, now - lastT) / top);
          lastA = a;
          lastT = now;
          growl.set(speed);
          const tick = Math.floor(a / TICK_DEG);
          if (tick !== lastTick) {
            lastTick = tick;
            sfx.pegTick(speed);
            if (speed < 0.25) haptic('tick');
          }
          if (t < 1) frame.current = requestAnimationFrame(step);
          else {
            growl.stop();
            angle.current = to;
            // Pin the end pose in plain style and drop the animations (no fill left running).
            for (const e of els) e.style.transform = `rotate(${to}deg)`;
            anims.current.forEach((x) => x.cancel());
            anims.current = [];
            spinning.current = false;
            root.current?.classList.remove('is-spinning');
            resolve();
          }
        };
        frame.current = requestAnimationFrame(step);
      });
    },
  }));

  // At rest the pointer sits in the middle of the win zone (2026-11-16: v3 centres the zone at the bottom, so the pointer
  // waits at the bottom like the owner's reference); a new chance moves it there. Never while a spin is running.
  useEffect(() => {
    if (spinning.current || result) return;
    const rest = (chance ?? 0) * 180;
    angle.current = rest;
    for (const e of [needle.current, trail.current]) if (e) e.style.transform = `rotate(${rest}deg)`;
  }, [chance, result]);

  // The trail is a fixed comet behind 0°; the spin turns its element with the needle.
  const style = { '--chance': `${(chance ?? 0) * 360}deg`, '--needle': '0deg', '--trail': '70deg' } as CSSProperties;

  return (
    <div className={cx('uring', steel && 'uring--steel', chance === null && 'is-empty', result && `is-${result}`)} style={style} ref={root}>
      {/* Halloween: a Blender stone circle and wand. Crash: no picture under it — a compact gauge drawn in CSS. */}
      {art === 'halloween' && <img className="uring__plate" src="/upgrader/plate.webp" alt="" aria-hidden="true" />}
      <span className="uring__halo" aria-hidden="true" />
      <span className="uring__track" aria-hidden="true" />
      <span className="uring__bezel" aria-hidden="true" />
      <span className="uring__arc" aria-hidden="true" />
      <span className="uring__trail" ref={trail} aria-hidden="true" />
      <span className="uring__glow" aria-hidden="true" />
      <span className="uring__ticks" aria-hidden="true" />
      {steel ? (
        <span className="uring__marks uring__marks--steel" aria-hidden="true">
          {STEEL_MARKS.map((m) => {
            const a = (m.at / 180) * Math.PI;
            return (
              <span key={m.at} style={{ left: `${50 + 41 * Math.sin(a)}%`, top: `${50 - 41 * Math.cos(a)}%` }}>
                {m.label}
              </span>
            );
          })}
        </span>
      ) : (
      <span className="uring__marks" aria-hidden="true">
        {[0, 25, 50, 75].map((p) => {
          const a = (p / 100) * 2 * Math.PI;
          return (
            <span key={p} style={{ left: `${50 + 46.5 * Math.sin(a)}%`, top: `${50 - 46.5 * Math.cos(a)}%` }}>
              {p}
            </span>
          );
        })}
      </span>
      )}
      <div className="uring__needle" ref={needle} aria-hidden="true">
        <span />
        {art === 'halloween' && <img className="uring__wand" src="/upgrader/wand.webp" alt="" />}
        <i className="uring__tip" />
        <i className="uring__spark" />
      </div>
      {/* No bursts, flashes or floating «+N» on the result (2026-11-03, the owner: «просто вин»): the ring turns green
          or red and says so. */}
      <div className="uring__core">
        {/* Crash: our BC mark in the middle (the owner's reference gauge), the chance under it. */}
        {art === 'crash' && <img className="uring__logo" src="/logo-bc-256.webp" alt="" aria-hidden="true" />}
        {/* v3 (2026-11-15): the result as one big word over the chance — «СУПЕР!» / «МИМО» — then the line under it. */}
        <span className={cx('uring__chance', result && 'uring__word')} aria-live="polite">
          {result === 'win' ? 'СУПЕР!' : result === 'lose' ? 'МИМО' : shownChance === null ? '—' : formatChance(shownChance)}
        </span>
        <span className="uring__label">
          {result === 'win'
            ? 'брейнрот твой'
            : result === 'lose'
              ? 'ставка сгорела'
              : shownChance === null && art === 'crash'
                ? idle ?? 'ожидание ставки'
                : steel && shownChance !== null
                  ? chanceWord(shownChance)
                  : 'шанс'}
        </span>
        {multiplier !== null && <span className="uring__mult">x{multiplier.toFixed(multiplier < 10 ? 2 : 1)}</span>}
      </div>
    </div>
  );
});
