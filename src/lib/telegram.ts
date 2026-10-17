interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

interface TelegramWebApp {
  initData?: string;
  initDataUnsafe?: { user?: TelegramUser };
  ready(): void;
  expand(): void;
  isVersionAtLeast(version: string): boolean;
  setHeaderColor(color: string): void;
  setBackgroundColor(color: string): void;
  openTelegramLink(url: string): void;
  HapticFeedback: {
    notificationOccurred(type: 'success' | 'error' | 'warning'): void;
    impactOccurred(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'): void;
    selectionChanged(): void;
  };
  BackButton: {
    show(): void;
    hide(): void;
    onClick(cb: () => void): void;
    offClick(cb: () => void): void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

const APP_COLOR = '#0b1020';

function webApp(): TelegramWebApp | null {
  return window.Telegram?.WebApp ?? null;
}

function supports(version: string): TelegramWebApp | null {
  const tg = webApp();
  return tg && tg.isVersionAtLeast(version) ? tg : null;
}

export function initTelegram() {
  const tg = webApp();
  if (!tg) return;
  tg.ready();
  tg.expand();
  const themed = supports('6.1');
  themed?.setHeaderColor(APP_COLOR);
  themed?.setBackgroundColor(APP_COLOR);
}

export const BOT_USERNAME = 'ggbrainx_bot';
export const BOT_LINK = `https://t.me/${BOT_USERNAME}`;

/** Opens Telegram's share sheet (falls back to a new tab outside Telegram). */
export function share(text: string, url = BOT_LINK) {
  const link = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
  const tg = supports('6.1');
  if (tg) tg.openTelegramLink(link);
  else window.open(link, '_blank', 'noopener');
}

/** Signed launch payload; empty outside Telegram. */
export function getInitData(): string {
  return webApp()?.initData ?? '';
}

export function haptic(kind: 'success' | 'error' | 'tap') {
  const tg = supports('6.1');
  if (!tg) return;
  if (kind === 'tap') tg.HapticFeedback.impactOccurred('light');
  else tg.HapticFeedback.notificationOccurred(kind);
}

export function bindBackButton(visible: boolean, onBack: () => void): () => void {
  const tg = supports('6.1');
  if (!tg) return () => {};
  if (!visible) {
    tg.BackButton.hide();
    return () => {};
  }
  tg.BackButton.show();
  tg.BackButton.onClick(onBack);
  return () => tg.BackButton.offClick(onBack);
}
