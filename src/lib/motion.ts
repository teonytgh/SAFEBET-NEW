/**
 * Motion 2 (2026-11-12, the owner: «везде красивую анимацию»): what CSS alone can't do.
 *  - Scroll reveals: a block that mounts BELOW the screen waits invisible and rises in when it scrolls into view,
 *    a few at once in a short cascade. What is on screen at mount is left to the page's own entrance.
 *  - A light ripple from the finger on every button.
 * Everything is one-shot (the Max FPS rule: nothing loops), transform/opacity only, and off with reduced motion or
 * «Облегчённые эффекты». Without IntersectionObserver nothing is ever hidden.
 */
const BLOCKS = '.page > * > *, .home__top > *, .case-card, .cases-page .case-card, .sec-pill';
const RIPPLE = '.btn, .start__row, .quick__tile, .chip, .sec-pill';

const calm = () =>
  document.documentElement.hasAttribute('data-lite') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function installMotion() {
  if (typeof window === 'undefined') return;
  installRipple();
  // v3 (2026-11-16, the owner: «тяжёлый вес, чтоб нормально листался»): blocks no longer rise in while you scroll —
  // the page is solid and scrolls like a native list. Only the first screen's cascade (CSS) stays.
  if ('v3' in document.documentElement.dataset) return;
  if (!('IntersectionObserver' in window) || !('MutationObserver' in window)) return;

  const seen = new WeakSet<Element>();
  const show = (el: HTMLElement, order: number) => {
    if (el.dataset.rv !== 'wait') return;
    el.style.setProperty('--rv-delay', `${Math.min(order, 5) * 55}ms`);
    el.dataset.rv = 'in';
    const done = () => {
      delete el.dataset.rv;
      el.style.removeProperty('--rv-delay');
    };
    el.addEventListener('animationend', (e) => e.target === el && done(), { once: true });
    window.setTimeout(done, 1400);
  };
  const io = new IntersectionObserver(
    (entries) => {
      let order = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        show(e.target as HTMLElement, order++);
      }
    },
    { rootMargin: '0px 0px -6% 0px' },
  );

  function scan() {
    if (calm()) return;
    const edge = window.innerHeight;
    for (const el of document.querySelectorAll<HTMLElement>(BLOCKS)) {
      if (seen.has(el)) continue;
      seen.add(el);
      // Only what starts below the screen; nothing nested in a block that already waits (it rides with its parent).
      if (el.getBoundingClientRect().top < edge + 8) continue;
      if (el.parentElement?.closest('[data-rv]')) continue;
      const pos = getComputedStyle(el).position;
      if (pos === 'fixed' || pos === 'sticky') continue;
      el.dataset.rv = 'wait';
      io.observe(el);
    }
  }

  let timer = 0;
  const later = () => {
    clearTimeout(timer);
    timer = window.setTimeout(scan, 120);
  };
  const start = () => {
    const page = document.querySelector('.page');
    if (!page) return void window.setTimeout(start, 300);
    new MutationObserver(later).observe(page, { childList: true, subtree: true });
    later();
  };
  start();
}

function installRipple() {
  // On «click» (a real tap), never on a finger that only starts a scroll.
  document.addEventListener(
    'click',
    (e) => {
      if (calm()) return;
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(RIPPLE);
      if (!el || (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return;
      const box = el.getBoundingClientRect();
      const size = Math.max(box.width, box.height) * 2.2;
      // The holder clips to the button's own corners, so the button itself needs no overflow (its hat, badge stay).
      const holder = document.createElement('span');
      holder.className = 'rpl';
      const drop = document.createElement('i');
      drop.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - box.left - size / 2}px;top:${e.clientY - box.top - size / 2}px`;
      holder.appendChild(drop);
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.appendChild(holder);
      window.setTimeout(() => holder.remove(), 650);
    },
    { passive: true },
  );
}
