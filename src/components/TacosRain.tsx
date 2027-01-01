import { useEffect, useMemo, type CSSProperties } from 'react';
import { cx } from '../lib/format';
import { tacosMusic } from '../lib/tacosMusic';
import { useNow } from '../lib/useNow';
import { useEvents } from './Events';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A little sticker of a taco: shell, lettuce, tomatoes. */
export function Taco({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 52" className={cx('taco', className)} aria-hidden="true">
      <path d="M6 42 C8 18 20 6 36 6 C50 6 58 18 59 36 L52 42 Z" fill="var(--sun-lo)" stroke="var(--ink)" strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M9 30 Q8 20 16 21 Q17 11 26 14 Q32 5 40 11 Q50 9 50 19 Q58 22 54 31 Z" fill="var(--lime)" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="23" cy="20" r="4.5" fill="var(--red)" stroke="var(--ink)" strokeWidth="3" />
      <circle cx="41" cy="19" r="4.5" fill="var(--red)" stroke="var(--ink)" strokeWidth="3" />
      <path d="M4 44 C4 28 15 19 29 19 C43 19 53 29 53 44 Q53 48 48 48 H9 Q4 48 4 44 Z" fill="var(--sun)" stroke="var(--ink)" strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M11 38 Q13 28 22 25" stroke="var(--sun-hi)" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * «Raining Tacos» over the whole app while the event runs: tacos fall over every page (never catching a tap) and the
 * track plays by itself (src/lib/tacosMusic.ts). No page of its own any more — the owner wanted it to be just the
 * event, everywhere. CSS transform/opacity only; no rain with reduced motion (the music still plays).
 */
export function TacosRain() {
  const now = useNow(1000);
  const on = useEvents(now).some((e) => e.id === 'tacos');

  useEffect(() => {
    tacosMusic.setWanted(on);
  }, [on]);
  useEffect(() => () => tacosMusic.setWanted(false), []);

  const count = on && !reducedMotion() && document.documentElement.dataset.lite === undefined ? 12 : 0;
  const drops = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        key: i,
        style: {
          '--x': `${Math.round((i / count) * 100 + (Math.random() * 8 - 4))}%`,
          '--delay': `${(Math.random() * 7).toFixed(2)}s`,
          '--dur': `${(6 + Math.random() * 4).toFixed(2)}s`,
          '--scale': (0.5 + Math.random() * 0.45).toFixed(2),
          '--spin': `${Math.random() < 0.5 ? '' : '-'}${(120 + Math.random() * 240).toFixed(0)}deg`,
          '--sway': `${(10 + Math.random() * 26).toFixed(0)}px`,
        } as CSSProperties,
      })),
    [count],
  );
  if (!count) return null;
  return (
    <div className="tacos-sky" aria-hidden="true">
      {drops.map((d) => (
        <span key={d.key} className="tacos-drop" style={d.style}>
          <Taco />
        </span>
      ))}
    </div>
  );
}
