import { useEffect } from 'react';
import { api } from '../api/client';
import { queryClient } from '../api/queries';
import { meIsHeld, patchCaseLimits } from '../api/queries';
import { receiveDrops, setLiveSocketOpen, type LiveDrop } from './liveDrops';

/**
 * Live updates: one WebSocket to the server (/api/live). When something changes for this player elsewhere —
 * an admin credits a deposit, Stars arrive, a gift, a referral — the server says which data to refetch and the
 * app does it at once. Polling stays as the fallback (local dev has no socket).
 */

const TOPIC_KEYS: Record<string, readonly unknown[]> = {
  me: ['me'],
  itemDeposit: ['itemDeposit'],
  withdrawal: ['withdrawal'],
  battles: ['battles'],
  bonuses: ['bonuses'],
  catalog: ['catalog'],
  giveaways: ['giveaways'],
  machines: ['machines'],
};

const PING_MS = 25_000;
const MAX_BACKOFF_MS = 30_000;
/** Catalog refetches after an admin edit are spread over this long. */
const CATALOG_SPREAD_MS = 4000;

/** The socket pass, kept until a minute before it runs out: a reconnect after the app comes back needs no request. */
let cachedTicket: { value: string; until: number } | null = null;
const ticketUntil = (t: string) => Number(t.split('.')[1] ?? 0);

/** `me` again only if it is older than this: coming back to the app and the socket opening used to read it twice. */
const ME_FRESH_MS = 20_000;
function refreshMe() {
  if (meIsHeld()) return;
  const at = queryClient.getQueryState(['me'])?.dataUpdatedAt ?? 0;
  if (Date.now() - at < ME_FRESH_MS) return;
  void queryClient.invalidateQueries({ queryKey: ['me'] });
}

export function useLiveUpdates(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof WebSocket === 'undefined') return;
    let ws: WebSocket | null = null;
    let stopped = false;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let ping: ReturnType<typeof setInterval> | undefined;
    let backoff = 1000;
    let connecting = false;

    const schedule = () => {
      if (stopped || retry) return;
      // Jittered: when the hub restarts, hundreds of apps must not all reconnect in the same second.
      retry = setTimeout(
        () => {
          retry = undefined;
          void connect();
        },
        backoff * (0.5 + Math.random()),
      );
      backoff = Math.min(backoff * 2, MAX_BACKOFF_MS);
    };

    async function connect() {
      if (stopped || connecting || (ws && ws.readyState <= WebSocket.OPEN)) return;
      let ticket: string | null;
      connecting = true;
      try {
        if (cachedTicket && cachedTicket.until - Date.now() > 60_000) ticket = cachedTicket.value;
        else {
          ticket = (await api<{ ticket: string | null }>('/api/live/ticket')).ticket;
          cachedTicket = ticket ? { value: ticket, until: ticketUntil(ticket) } : null;
        }
      } catch {
        schedule();
        return;
      } finally {
        connecting = false;
      }
      // No socket here (local dev) — polling covers it.
      if (stopped || !ticket) return;
      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      const socket = new WebSocket(`${proto}://${location.host}/api/live?t=${encodeURIComponent(ticket)}`);
      ws = socket;
      socket.onopen = () => {
        backoff = 1000;
        setLiveSocketOpen(true);
        clearInterval(ping);
        ping = setInterval(() => socket.readyState === WebSocket.OPEN && socket.send('ping'), PING_MS);
        // Anything that happened while we were offline (unless a game is mid-animation — it catches up on release).
        refreshMe();
      };
      socket.onmessage = (ev) => {
        if (typeof ev.data !== 'string' || ev.data === 'pong') return;
        try {
          const msg = JSON.parse(ev.data) as { type?: string; topics?: string[]; drops?: LiveDrop[]; limits?: Record<string, number> };
          if (msg.type === 'drops') return receiveDrops(msg.drops ?? []);
          // Limited cases: the new «осталось N» itself.
          if (msg.type === 'limits') return patchCaseLimits(msg.limits ?? {});
          if (msg.type !== 'refresh') return;
          for (const t of msg.topics ?? []) {
            const key = TOPIC_KEYS[t];
            if (!key) continue;
            // A game mid-animation holds `me`; the refresh is deferred and caught up when the hold releases.
            if (t === 'me' && meIsHeld()) continue;
            // An admin edit reaches every open app at once: spread their refetches over a few seconds. Admin writes (a new
            // or edited giveaway among them) come as `catalog`; settled giveaways as `giveaways`.
            if (t === 'catalog' || t === 'giveaways') {
              const delay = Math.random() * CATALOG_SPREAD_MS;
              if (t === 'catalog') setTimeout(() => void queryClient.invalidateQueries({ queryKey: key }), delay);
              setTimeout(() => void queryClient.invalidateQueries({ queryKey: ['giveaways'] }), delay);
            } else if (t === 'machines') {
              // Only apps with the page open have this query; a busy machine pushes often, so their reads are spread too.
              setTimeout(() => void queryClient.invalidateQueries({ queryKey: key }, { cancelRefetch: false }), 300 + Math.random() * 1500);
            } else void queryClient.invalidateQueries({ queryKey: key });
          }
        } catch {
          // Not ours.
        }
      };
      let opened = false;
      socket.addEventListener('open', () => (opened = true));
      socket.onclose = () => {
        // Never opened (the pass was refused, or the network failed): ask for a fresh pass next time.
        if (!opened) cachedTicket = null;
        clearInterval(ping);
        setLiveSocketOpen(false);
        if (ws === socket) ws = null;
        schedule();
      };
    }

    // Telegram keeps the WebView alive in the background: reconnect and catch up when it comes back.
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      refreshMe();
      backoff = 1000;
      void connect();
    };
    document.addEventListener('visibilitychange', onVisible);
    void connect();
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', onVisible);
      clearTimeout(retry);
      clearInterval(ping);
      ws?.close(1000);
    };
  }, [enabled]);
}
