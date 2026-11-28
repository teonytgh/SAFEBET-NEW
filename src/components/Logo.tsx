import { useEffect, useRef } from 'react';

/** The BC mark: a red B, a blue C and a gold crash arrow (public/logo-bc.webp, a bigger copy for the splash; scripts/blender/brand.py). */
export function BrandMark({ height = 22 }: { height?: number }) {
  return <img className="brand-mark" src={height > 48 ? '/logo-bc-256.webp' : '/logo-bc.webp'} height={height} alt="" aria-hidden="true" draggable={false} />;
}

/**
 * The header logo (2026-11-28 «BC Glass», the owner: «каждое иконку, лого анимируй плавно»): the BC mark lands with a
 * spring when the app opens, then a light sweep crosses it every ~9 s — a one-shot animation restarted by a class, never
 * an endless CSS loop; paused while the app is hidden, off with reduced motion / «Облегчённые эффекты».
 */
export function Logo() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (document.hidden || document.documentElement.hasAttribute('data-lite')) return;
      el.classList.remove('is-sheen');
      void el.offsetWidth;
      el.classList.add('is-sheen');
    }, 9000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="logo" ref={ref}>
      <span className="logo__mark">
        <BrandMark height={28} />
      </span>
      <span className="logo__word">
        Brainrot<span className="logo__accent">Crash</span>
      </span>
    </span>
  );
}
