import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { useMe } from '../api/queries';

/**
 * Admins only: the @username behind public ids (drops in LIVE, «Топ дроп дня», the PC rail). Players get nothing —
 * the request isn't even made for them (the privacy policy shows others only the Telegram name and photo).
 */
export function useWhois(publicIds: readonly string[]): Record<string, string | null> {
  const { user } = useMe();
  const ids = [...new Set(publicIds)].sort().join(',');
  const q = useQuery({
    queryKey: ['whois', ids],
    queryFn: () => api<Record<string, string | null>>(`/api/admin/whois?ids=${encodeURIComponent(ids)}`),
    enabled: user.isAdmin && ids.length > 0,
    staleTime: 5 * 60_000,
  });
  return user.isAdmin ? (q.data ?? {}) : {};
}

export const atName = (u: string | null | undefined) => (u ? `@${u}` : null);
