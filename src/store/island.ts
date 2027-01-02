import { ARENA_MODES, type ArenaMode } from '../../shared/arena';
import { api, ApiError } from '../api/client';
import { queryClient } from '../api/queries';
import { navigate, parseHash } from '../lib/router';
import { closeMenu, closePlayer, closeSheet, closeWithdraw } from './ui';
import { createStore, useStore } from './createStore';

/**
 * «Admin Abuse» island (2027-01-02). The 3D game lives in a same-origin frame (public/arena) that stays mounted while the
 * player is on the island; a cabinet calls `window.BrainrotCrash.openGame(mode, { signal })` here and our real page opens
 * over it, in this very app: one session, one balance, one socket. The promise ends when the player is back on the island.
 */
export interface IslandState {
  /** The frame is mounted: the player is on the island (even while a game covers it). */
  inside: boolean;
  game: ArenaMode | null;
}
export const island = createStore<IslandState>({ inside: false, game: null });
export const useIsland = () => useStore(island);

let finish: (() => void) | null = null;
const onIsland = () => parseHash(location.hash).name === 'arena';

/** Everything the site laid over the page: forms lose the focus, sheets and dialogs close. */
function clearOverlays() {
  (document.activeElement as HTMLElement | null)?.blur?.();
  closeMenu();
  closeSheet();
  closeWithdraw();
  closePlayer();
  document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((d) => d.close());
}

function openGame(mode: ArenaMode, { signal }: { signal?: AbortSignal } = {}): Promise<void> {
  if (!Object.hasOwn(ARENA_MODES, mode)) return Promise.reject(new Error(`Unknown mode: ${String(mode)}`));
  if (!island.get().inside || signal?.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'));
  finish?.();
  return new Promise((resolve) => {
    const abort = () => closeGame();
    finish = () => {
      finish = null;
      signal?.removeEventListener('abort', abort);
      resolve();
    };
    signal?.addEventListener('abort', abort, { once: true });
    (document.activeElement as HTMLElement | null)?.blur?.();
    island.set((s) => ({ ...s, game: mode }));
    navigate(ARENA_MODES[mode].route);
  });
}

/** Back to the island: the page goes away, the cabinet gets its answer, the balance and the inventory are read anew. */
export function closeGame() {
  if (!island.get().game) return;
  clearOverlays();
  island.set((s) => ({ ...s, game: null }));
  if (!onIsland()) navigate('arena');
  finish?.();
  void refreshTruth();
}

/** What really happened is on the server: an action cut off half-way is finished there, and the profile tells how. */
async function refreshTruth() {
  await queryClient.invalidateQueries({ queryKey: ['me'] });
  await new Promise((r) => setTimeout(r, 2500));
  await queryClient.invalidateQueries({ queryKey: ['me'] });
  void queryClient.invalidateQueries({ queryKey: ['history'] });
}

/** A signed pass for every connection of the room; `final` = there is no point in trying again. */
async function arenaSocket(): Promise<string> {
  try {
    const { ticket } = await api<{ ticket: string }>('/api/arena/ticket', { method: 'POST' });
    return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/room?t=${encodeURIComponent(ticket)}`;
  } catch (e) {
    const err = new Error(e instanceof ApiError ? e.message : 'Нет соединения') as Error & { final?: boolean };
    err.final = e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 429;
    throw err;
  }
}

declare global {
  interface Window {
    BrainrotCrash?: { openGame: typeof openGame; arenaSocket: typeof arenaSocket };
  }
}

export function enterIsland() {
  window.BrainrotCrash = { openGame, arenaSocket };
  island.set(() => ({ inside: true, game: null }));
}

export function leaveIsland() {
  if (!island.get().inside) return;
  clearOverlays();
  finish?.();
  delete window.BrainrotCrash;
  island.set(() => ({ inside: false, game: null }));
  navigate('home');
  void queryClient.invalidateQueries({ queryKey: ['me'] });
}
