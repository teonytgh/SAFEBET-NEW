import { useEffect, useRef } from 'react';

/**
 * «Живые пиксели» (2026-12-01): an 8-frame pixel sprite (public/pixel/<name>.png, 16×18 a frame, drawn ×2) — a hop
 * with a squash and a light pixel crossing it. It plays ONCE when `play` turns on, then again every `every` ms while
 * on — a class toggle, never an endless CSS loop (the Max FPS rule). The strip moves by transform in steps.
 */
export function PixelIcon({ name, play, every = 7000 }: { name: string; play?: boolean; every?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !play) return;
    const run = () => {
      el.classList.remove('is-run');
      void el.offsetWidth;
      el.classList.add('is-run');
    };
    run();
    const t = window.setInterval(() => !document.hidden && run(), every);
    return () => window.clearInterval(t);
  }, [play, every]);
  return (
    <span ref={ref} className="pxi" aria-hidden="true">
      <img className="pxi__strip" src={`/pixel/${name}.png`} alt="" width={256} height={36} decoding="async" />
    </span>
  );
}
