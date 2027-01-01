import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * A page's main action, fixed right above the bottom bar: the thumb never travels, whatever the scroll. One per page.
 * While it shows, `--dock-h` on <html> makes the page leave room for it.
 */
export function Dock({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const sync = () => root.style.setProperty('--dock-h', `${el.offsetHeight}px`);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--dock-h');
    };
  }, []);
  return createPortal(
    <div ref={ref} className={`gdock ${className}`}>
      <div className="gdock__in">{children}</div>
    </div>,
    document.body,
  );
}
