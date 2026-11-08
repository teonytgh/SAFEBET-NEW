/**
 * Device-local look settings (2026-11-08, the owner's reference «Настройки»): the theme and «Облегчённые эффекты».
 * index.html applies both before the first paint (same keys); a theme change reloads the app.
 */
export type ThemeId = 'steel' | 'autumn' | 'halloween';

export const THEME_KEY = 'brainrotcrash:theme';
export const LITE_KEY = 'brainrotcrash:lite';

export const THEMES: { id: ThemeId; label: string; note: string }[] = [
  { id: 'steel', label: 'Сталь', note: 'металл, зелёные кнопки, искры' },
  { id: 'autumn', label: 'Осень', note: 'золото Crash, листопад, гирлянда' },
  { id: 'halloween', label: 'Хэллоуин', note: 'тыквенный цвет, пауки, шляпа ведьмы' },
];

export function currentTheme(): ThemeId {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'autumn' || t === 'halloween') return t;
  } catch {
    // Default.
  }
  return 'steel';
}

export function setTheme(id: ThemeId) {
  try {
    localStorage.setItem(THEME_KEY, id);
  } catch {
    // Won't persist.
  }
  window.location.reload();
}

/** Weak device by its own numbers (cores, memory) — what «Автоматически» means. */
export function weakDevice(): boolean {
  const n = navigator as Navigator & { deviceMemory?: number };
  return (n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 3;
}

/** 'on' | 'off' set by the player, or null = automatic. */
export function liteChoice(): 'on' | 'off' | null {
  try {
    const v = localStorage.getItem(LITE_KEY);
    return v === 'on' || v === 'off' ? v : null;
  } catch {
    return null;
  }
}

export const liteOn = () => document.documentElement.hasAttribute('data-lite');

export function setLite(on: boolean) {
  try {
    localStorage.setItem(LITE_KEY, on ? 'on' : 'off');
  } catch {
    // Won't persist.
  }
  document.documentElement.toggleAttribute('data-lite', on);
}
