import { createStore, useStore } from './createStore';

export type SheetId = 'deposit' | 'promo' | 'settings';

interface UiState {
  menuOpen: boolean;
  sheet: SheetId | null;
}

const ui = createStore<UiState>({ menuOpen: false, sheet: null });

export const useUi = () => useStore(ui);

export function openMenu() {
  ui.set((s) => ({ ...s, menuOpen: true }));
}

export function closeMenu() {
  ui.set((s) => (s.menuOpen ? { ...s, menuOpen: false } : s));
}

export function openSheet(sheet: SheetId) {
  ui.set(() => ({ menuOpen: false, sheet }));
}

export function closeSheet() {
  ui.set((s) => (s.sheet ? { ...s, sheet: null } : s));
}
