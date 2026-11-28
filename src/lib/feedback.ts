import { warmSounds } from './sound';

/**
 * Presses are SILENT since 2026-11-28 (the owner: «убери прям везде звуки, виброотклики — бесит»): no click and no
 * vibration on every button, tab or chip. Only real events make a sound (a coin, a cash-out, an error, the games'
 * own spins and results) — light CC0 samples from Kenney's «Interface Sounds» in public/sfx.
 */
export function installPressFeedback() {
  // The recorded sounds start loading at the first touch, so the first real event already has them.
  document.addEventListener('pointerdown', warmSounds, { once: true, passive: true });
  // iOS WebViews show :active (the pressed-in look) only when the page listens to touches.
  document.addEventListener('touchstart', () => {}, { passive: true });
}
