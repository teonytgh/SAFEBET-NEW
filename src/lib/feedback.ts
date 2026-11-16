import { sfx, warmSounds } from './sound';
import { haptic } from './telegram';

const PRESSABLE = 'button, a[href], [role="tab"], [role="radio"], [role="switch"], summary, label.chip';
/** The big filled buttons click deeper; chips, tabs and switches lighter (sfx.press). */
const CTA = '.btn--primary, .btn--green';
const SOFT = '[role="tab"], [role="radio"], [role="switch"], .chip, .tabs__tab, .segmented__opt';

/**
 * Every press of a button, link, tab or switch gets a soft click and a light tick of vibration, so the whole
 * app feels the same without each component wiring it up. Components keep their own richer sounds (coins,
 * wins); sfx.tap() right after this one is skipped to avoid a double click.
 */
export function installPressFeedback() {
  let last = 0;
  // On «click», not «pointerdown» (2026-11-16, the owner: «когда трогаешь кейс или листаешь — звуки тапа, убери»): a
  // finger that starts a scroll on a button no longer clicks — the browser sends «click» only for a real tap. Case
  // cards stay silent (the case page has its own sounds).
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest?.(PRESSABLE);
      if (!el || el.matches(':disabled, [aria-disabled="true"]')) return;
      // The bottom bar plays its own liquid drop (BottomNav).
      if (el.closest('.tabbar, .case-card')) return;
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      sfx.press(el.matches(CTA) ? 'cta' : el.matches(SOFT) ? 'soft' : 'click');
      haptic(el.matches(CTA) ? 'tap' : 'select');
    },
    { capture: true, passive: true },
  );
  // The recorded UI sounds start loading at the first touch, so the first real click already has them.
  document.addEventListener('pointerdown', warmSounds, { once: true, passive: true });
  // iOS WebViews show :active (the pressed-in look) only when the page listens to touches.
  document.addEventListener('touchstart', () => {}, { passive: true });
}
