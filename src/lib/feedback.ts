import { sfx, warmSounds } from './sound';

const PRESSABLE = 'button, a[href], [role="tab"], [role="radio"], [role="switch"], summary, label.chip';
const SOFT = '[role="tab"], [role="radio"], [role="switch"], .chip, .tabs__tab, .segmented__opt';

/**
 * Presses (2026-11-28, the owner: first «убери звуки, виброотклики», then «звуков нет почти»): one quiet, short CC0 click
 * from Kenney's «Interface Sounds» on a real tap (on «click», so a scroll stays silent), NO vibration anywhere.
 */
export function installPressFeedback() {
  let last = 0;
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest?.(PRESSABLE);
      if (!el || el.matches(':disabled, [aria-disabled="true"]') || el.closest('.case-card')) return;
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      sfx.press(el.matches(SOFT) ? 'soft' : 'click');
    },
    { capture: true, passive: true },
  );
  document.addEventListener('pointerdown', warmSounds, { once: true, passive: true });
  document.addEventListener('touchstart', () => {}, { passive: true });
}
