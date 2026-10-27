import { SKY_ROOM_LIMIT } from '../../shared/sky';
import type { RoomLogic, RoomSocket } from './types';

export type { RoomSocket };

/**
 * One «Небо Meowl» run's room: who is flying and where. Pure logic over abstract sockets — the Durable Object
 * (worker/index.ts) and the local dev server only wire real WebSockets and a 250 ms timer to it.
 *
 * Players send `{t:'p', x, y, h}` (position, heading) at most ~4 times a second while they move; the room sends
 * everyone one snapshot of what moved every `flush()` (`{t:'s', p:[[id, x, y, h], …]}`), joins (`{t:'j'}`) and leaves
 * (`{t:'l'}`), and whatever the API broadcasts (a coin taken, an egg dropped, the run's end). Positions here are only
 * for drawing other players and for placing eggs next to them; picks are checked by the API against the database.
 */
interface Player {
  id: number;
  name: string;
  x: number;
  y: number;
  h: number;
  sock: RoomSocket;
  dirty: boolean;
  lastMsgAt: number;
  seenAt: number;
}

/** Faster position messages than this are dropped (the client sends ~4 a second). */
const MIN_MSG_MS = 180;
const LIMIT = 1e7;

export class SkyRoom implements RoomLogic {
  readonly tickMs = 250;
  private players = new Map<number, Player>();

  constructor(private now: () => number = Date.now) {}

  get size() {
    return this.players.size;
  }

  join(id: number, name: string, sock: RoomSocket, at: { x: number; y: number } = { x: 0, y: 0 }): boolean {
    const old = this.players.get(id);
    if (!old && this.players.size >= SKY_ROOM_LIMIT) {
      sock.send(JSON.stringify({ t: 'full' }));
      sock.close(4001, 'full');
      return false;
    }
    if (old && old.sock !== sock) {
      try {
        old.sock.close(4000, 'replaced');
      } catch {
        // Already gone.
      }
    }
    const p: Player = { id, name, x: old?.x ?? at.x, y: old?.y ?? at.y, h: old?.h ?? 0, sock, dirty: false, lastMsgAt: 0, seenAt: this.now() };
    this.players.set(id, p);
    sock.send(JSON.stringify({ t: 'w', you: id, players: [...this.players.values()].map((q) => [q.id, q.name, q.x, q.y, q.h]) }));
    this.broadcast({ t: 'j', id, n: name, x: p.x, y: p.y }, id);
    return true;
  }

  message(id: number, sock: RoomSocket, raw: string) {
    const p = this.players.get(id);
    if (!p || p.sock !== sock || raw.length > 200) return;
    if (raw === 'ping') return sock.send('pong');
    let m: { t?: unknown; x?: unknown; y?: unknown; h?: unknown };
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (m.t !== 'p') return;
    const now = this.now();
    if (now - p.lastMsgAt < MIN_MSG_MS) return;
    const x = Number(m.x);
    const y = Number(m.y);
    const h = Number(m.h);
    if (![x, y, h].every(Number.isFinite) || Math.abs(x) > LIMIT || Math.abs(y) > LIMIT) return;
    p.x = Math.round(x);
    p.y = Math.round(y);
    p.h = Math.round(h * 100) / 100;
    p.dirty = true;
    p.lastMsgAt = now;
    p.seenAt = now;
  }

  leave(id: number, sock: RoomSocket) {
    const p = this.players.get(id);
    if (!p || p.sock !== sock) return;
    this.players.delete(id);
    this.broadcast({ t: 'l', id });
  }

  tick() {
    this.flush();
  }

  /** One snapshot of everyone who moved since the last one; returns whether anything was sent. */
  flush(): boolean {
    const moved = [...this.players.values()].filter((p) => p.dirty);
    if (!moved.length) return false;
    for (const p of moved) p.dirty = false;
    this.broadcast({ t: 's', p: moved.map((p) => [p.id, p.x, p.y, p.h]) });
    return true;
  }

  broadcast(msg: unknown, except?: number) {
    const data = JSON.stringify(msg);
    for (const p of this.players.values()) {
      if (p.id === except) continue;
      try {
        p.sock.send(data);
      } catch {
        // A socket that is closing; its close event removes it.
      }
    }
  }

  /** Where the players are now: for eggs next to everyone or to N random players. */
  targets(mode: 'all' | 'random', count = 1): { userId: number; x: number; y: number }[] {
    const live = [...this.players.values()].map((p) => ({ userId: p.id, x: p.x, y: p.y }));
    if (mode === 'all') return live;
    for (let i = live.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [live[i], live[j]] = [live[j]!, live[i]!];
    }
    return live.slice(0, Math.max(0, count));
  }

  /** Closes every socket (the run is over). */
  closeAll(reason = 'over') {
    for (const p of this.players.values()) {
      try {
        p.sock.close(1000, reason);
      } catch {
        // Gone.
      }
    }
    this.players.clear();
  }

  /** The API's calls (through the bridge). */
  call(op: string, arg: unknown): unknown {
    if (op === 'targets') {
      const a = (arg ?? {}) as { mode?: unknown; count?: unknown };
      return this.targets(a.mode === 'random' ? 'random' : 'all', Number(a.count) || 1);
    }
    if (op === 'stats') return { online: this.size };
    if (op === 'close') {
      this.broadcast({ t: 'end' });
      this.closeAll();
      return true;
    }
    return null;
  }
}
