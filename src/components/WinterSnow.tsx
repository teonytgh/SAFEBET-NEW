import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { winterSeason } from '../lib/season';
import { useLeaves } from '../store/leaves';
import '../styles/winter.css';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite = () => document.documentElement.hasAttribute('data-lite');
/** Snow falls this long after the app opens, then the layer is gone (no endless decoration — the «Max FPS» rule). */
const SNOW_MS = 9_000;

/**
 * Winter (2026-11-12): a short snowfall when the app opens — a few flakes, transform/opacity only, two passes and done,
 * never a tap. Off with reduced motion, «Облегчённые эффекты» or the «Снегопад» switch (the same device switch as
 * «Листопад»).
 */
export function WinterSnow() {
  const wanted = useLeaves();
  const [done, setDone] = useState(false);
  const count = wanted && winterSeason() && !reducedMotion() && !lite() && !done ? (window.innerWidth > 900 ? 26 : 16) : 0;
  useEffect(() => {
    if (!count) return;
    const t = setTimeout(() => setDone(true), SNOW_MS);
    return () => clearTimeout(t);
  }, [count]);
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const dur = 3.6 + ((i * 37) % 23) / 10;
        return {
          key: i,
          style: {
            left: `${((i * 61) % 100) + ((i % 3) - 1) * 1.5}%`,
            width: `${4 + ((i * 13) % 7)}px`,
            animationDuration: `${dur.toFixed(2)}s`,
            animationDelay: `${(((i * 29) % 30) / 10).toFixed(2)}s`,
            '--drift': `${((i * 17) % 60) - 30}px`,
          } as CSSProperties,
        };
      }),
    [count],
  );
  if (!count) return null;
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f) => (
        <i key={f.key} className="snow__flake" style={f.style} />
      ))}
    </div>
  );
}
