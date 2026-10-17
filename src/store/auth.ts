import { getInitData, getPlayer, type PlayerProfile } from '../lib/telegram';
import { createStore, useStore } from './createStore';

export type AuthStatus = 'guest' | 'checking' | 'verified' | 'failed';

interface AuthState {
  status: AuthStatus;
  profile: PlayerProfile;
}

const auth = createStore<AuthState>({ status: 'guest', profile: getPlayer() });

export const useAuth = () => useStore(auth);

/** Sends Telegram's signed initData to the server, which checks the signature with the bot token. */
export async function signIn() {
  const initData = getInitData();
  if (!initData) return;
  auth.set((s) => ({ ...s, status: 'checking' }));
  try {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initData }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const { user } = (await res.json()) as { user: PlayerProfile };
    auth.set(() => ({ status: 'verified', profile: user }));
  } catch {
    auth.set((s) => ({ ...s, status: 'failed' }));
  }
}
