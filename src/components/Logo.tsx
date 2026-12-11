import { useEffect, useRef } from 'react';

/** The BC mark: slime-green dripping BC (public/logo-slime*.webp, 2026-12-11). */
export function BrandMark({ height = 22 }: { height?: number }) {
  return <img className="brand-mark" src={height > 48 ? '/logo-slime-256.webp' : '/logo-slime.webp'} height={height} alt="" aria-hidden="true" draggable={false} />;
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
