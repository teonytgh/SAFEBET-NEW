import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties } from 'react';
import { cx, formatChance } from '../lib/format';
import { sfx } from '../lib/sound';

export interface UpgradeRingHandle {
  /** Spins the needle forward to `angle` (0° = top, clockwise) over `ms`, several full turns first. */
  spin(angle: number, ms: number, turns: number): Promise<void>;
}

interface Props {
  chance: number | null;
  multiplier: number | null;
  result: 'win' | 'lose' | null;
}

const TICK_DEG = 15;
const easeOut = (t: number) => 1 - (1 - t) ** 4;

/**
 * Plain HTML ring: a conic-gradient arc for the win chance and a needle turned frame by frame.
 * (The previous SVG version animated a CSS transform on an SVG group, which stutters in Android WebView.)
 */
export const UpgradeRing = forwardRef<UpgradeRingHandle, Props>(function UpgradeRing({ chance, multiplier, result }, ref) {
  const needle = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const frame = useRef(0);
  const spinning = useRef(false);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useImperativeHandle(ref, () => ({
    spin(target, ms, turns) {
      cancelAnimationFrame(frame.current);
      const from = angle.current;
      const base = from - (from % 360);
      const to = base + turns * 360 + target;
      const started = performance.now();
      let lastTick = Math.floor(from / TICK_DEG);
      spinning.current = true;
      return new Promise((resolve) => {
        const step = (now: number) => {
          const t = Math.min(1, (now - started) / ms);
          const a = from + (to - from) * easeOut(t);
          angle.current = a;
          if (needle.current) needle.current.style.transform = `rotate(${a}deg)`;
          const tick = Math.floor(a / TICK_DEG);
          if (tick !== lastTick) {
            lastTick = tick;
            sfx.tick();
          }
          if (t < 1) frame.current = requestAnimationFrame(step);
          else {
            spinning.current = false;
            resolve();
          }
        };
        frame.current = requestAnimationFrame(step);
      });
    },
  }));

  const style = { '--chance': `${(chance ?? 0) * 360}deg` } as CSSProperties;

  return (
    <div className={cx('uring', chance === null && 'is-empty', result && `is-${result}`)} style={style}>
      <span className="uring__halo" aria-hidden="true" />
      <span className="uring__bezel" aria-hidden="true" />
      <span className="uring__arc" aria-hidden="true" />
      <span className="uring__ticks" aria-hidden="true" />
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
      <div className="uring__needle" ref={needle} aria-hidden="true">
        <span />
      </div>
      <div className="uring__core">
        <span className="uring__chance" aria-live="polite">
          {chance === null ? '—' : formatChance(chance)}
        </span>
        <span className="uring__label">{result === 'win' ? 'выигрыш!' : result === 'lose' ? 'не повезло' : 'шанс'}</span>
        {multiplier !== null && <span className="uring__mult">x{multiplier.toFixed(multiplier < 10 ? 2 : 1)}</span>}
      </div>
    </div>
  );
});
