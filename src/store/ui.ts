import { createStore, useStore } from './createStore';

export type SheetId = 'deposit' | 'promo' | 'settings';

interface UiState {
  menuOpen: boolean;
  sheet: SheetId | null;
  /** Public id of the player whose profile sheet is open. */
  player: string | null;
}

const ui = createStore<UiState>({ menuOpen: false, sheet: null, player: null });

export const useUi = () => useStore(ui);

export function openMenu() {
  ui.set((s) => ({ ...s, menuOpen: true }));
}

export function closeMenu() {
  ui.set((s) => (s.menuOpen ? { ...s, menuOpen: false } : s));
}

export function openSheet(sheet: SheetId) {
  ui.set(() => ({ menuOpen: false, sheet, player: null }));
}

export function openPlayer(publicId: string) {
  ui.set(() => ({ menuOpen: false, sheet: null, player: publicId }));
}

export function closePlayer() {
  ui.set((s) => (s.player ? { ...s, player: null } : s));
}

export function closeSheet() {
  ui.set((s) => (s.sheet ? { ...s, sheet: null } : s));
}
