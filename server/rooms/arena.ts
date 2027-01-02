import { advance, ArenaError, clearScene, command, enter, newArena, pullBack, WINNER_ITEM, type ArenaPlayer, type ArenaState, type HostRole } from './arena-rules';
import type { JoinOpts, RoomLogic, RoomSocket } from './types';

/** Who the signed pass says came to the island. */
export interface ArenaGuest { role?: HostRole; photo?: string; bag?: number[] }
/** A line for the site's journal (server/arena.ts stores it once by `key`, then acknowledges). */
export interface ArenaEntry { key: string; kind: 'gift' | 'win' | 'mute' | 'kick' | 'ban'; user: number; item: number | null; by: number | null; at: number }

export const ARENA_MAX = 60;
/** A dropped player stays on their place this long, so a broken connection comes back to it. */
const GRACE_MS = 25_000;
const SPEED = 7;
const CHAT_GAP_MS = 900;
const VOICE_BYTES_PER_S = 48_000;

interface Seat { sock: RoomSocket | null; goneAt: number; budget: number; at: number; msgs: number; msgsAt: number; chatAt: number; voice: number; voiceAt: number; airSince: number }

export class ArenaRoom implements RoomLogic {
  readonly tickMs = 110;
  private s: ArenaState = newArena();
  private seats = new Map<string, Seat>();
  private banned = new Set<number>();
  /** Muted until: leaving and coming back doesn't lift it. */
  private mutes = new Map<string, number>();
  private journal: ArenaEntry[] = [];
  private sentKeys = new Map<string, string>();
  private sentPlayers = new Map<string, string>();
  private emptySince = 0;
  /** Something worth keeping changed since the last `dump`. */
  dirty = false;

  get size() {
    let n = 0;
    for (const x of this.seats.values()) if (x.sock) n++;
    return n;
  }

  join(id: number, name: string, sock: RoomSocket, opts: JoinOpts = {}): boolean {
    const now = Date.now(), key = String(id), guest = opts.arena ?? {}, admin = !!guest.role;
    const no = (code: number, why: string) => { sock.close(code, why); return false; };
    if (this.size === 0 && this.emptySince && now - this.emptySince > 300_000) this.fresh(now);
    this.prune(now);
    if (this.banned.has(id) && !admin) return no(4004, 'banned');
    const old = this.seats.get(key);
    if (!old && this.size >= ARENA_MAX && !admin) return no(4005, 'full');
    let p = this.s.players[key];
    // A host's rights may have been given or taken since: then they come in anew.
    if (p && (p.admin !== admin || p.role !== guest.role)) { delete this.s.players[key]; p = undefined; }
    if (!p) {
      try {
        p = enter(this.s, { id: key, name, photo: guest.photo, admin, role: guest.role, face: guest.role === 'owner' ? 1 : guest.role === 'mouse' ? 2 : undefined, bag: guest.bag });
      } catch {
        return no(4003, 'closed');
      }
    } else for (const item of guest.bag ?? []) if (!p.bag.includes(item)) p.bag.push(item);
    const mute = this.mutes.get(key) ?? 0;
    if (mute > now && !p.mods.mute) p.mods.mute = mute;
    old?.sock?.close(4009, 'elsewhere');
    this.seats.delete(key);
    // The others hear of the newcomer now; the newcomer gets the whole picture below.
    this.flush(now);
    this.seats.set(key, { sock, goneAt: 0, budget: SPEED, at: now, msgs: 0, msgsAt: now, chatAt: 0, voice: VOICE_BYTES_PER_S, voiceAt: now, airSince: 0 });
    this.emptySince = 0;
    sock.send(JSON.stringify({ id: key, name: 'main' }));
    sock.send(JSON.stringify({ s: wire(this.s), now, online: this.size, rooms: 1 }));
    return true;
  }

  message(id: number, sock: RoomSocket, raw: string): void {
    const key = String(id), seat = this.seats.get(key), p = this.s.players[key], now = Date.now();
    if (!seat || seat.sock !== sock || !p || raw.length > 20_000) return;
    if (now - seat.msgsAt > 1000) { seat.msgs = 0; seat.msgsAt = now; }
    if (++seat.msgs > 40) return;
    let e: Record<string, unknown>;
    try {
      e = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return;
    }
    if (!e || typeof e !== 'object') return;
    try {
      if (e.type === 'move' && !this.canMove(seat, p, e, now)) return;
      if (e.type === 'chat' && !p.admin) {
        if (now - seat.chatAt < CHAT_GAP_MS) throw new ArenaError('Не так быстро');
        if (typeof e.text === 'string' && /(https?:\/\/|www\.|t\.me\/|\b[a-z0-9-]{2,}\.(ru|com|net|org|me|gg|io|xyz|dev|app)\b)/i.test(e.text)) throw new ArenaError('Ссылки в чате отключены');
        seat.chatAt = now;
      }
      const r = command(this.s, p, e, now);
      this.win(r.won, now);
      if (r.gift) for (const to of r.gift.to) this.note('gift', to, r.gift.item, id, now);
      if (e.type === 'player' && typeof e.target === 'string') {
        const until = this.s.players[e.target]?.mods.mute;
        if (until) this.mutes.set(e.target, until);
        else if (e.key === 'mute' || e.key === 'reset') this.mutes.delete(e.target);
      }
      if (r.mute) this.note('mute', r.mute, null, id, now);
      if (r.disconnect) {
        this.note(r.ban ? 'ban' : 'kick', r.disconnect, null, id, now);
        if (r.ban) this.banned.add(Number(r.disconnect));
        this.seats.get(r.disconnect)?.sock?.close(4004, 'removed');
        this.seats.delete(r.disconnect);
      }
      if (e.type !== 'move') this.dirty = true;
    } catch (err) {
      if (!(err instanceof ArenaError)) throw err;
      sock.send(JSON.stringify({ error: err.message }));
    }
  }

  /** The host's voice: 16-bit PCM, 16 kHz, passed on to everybody else. Nobody else is heard. */
  audio(id: number, sock: RoomSocket, data: ArrayBuffer): void {
    const key = String(id), seat = this.seats.get(key), now = Date.now();
    if (!seat || seat.sock !== sock || !this.s.players[key]?.admin || data.byteLength < 2 || data.byteLength > 16_384 || data.byteLength % 2) return;
    seat.voice = Math.min(VOICE_BYTES_PER_S, seat.voice + ((now - seat.voiceAt) / 1000) * VOICE_BYTES_PER_S);
    seat.voiceAt = now;
    if (seat.voice < data.byteLength) return;
    seat.voice -= data.byteLength;
    for (const [other, x] of this.seats) if (other !== key) send(x.sock, data);
  }

  leave(id: number, sock: RoomSocket): void {
    const seat = this.seats.get(String(id));
    if (!seat || seat.sock !== sock) return;
    seat.sock = null;
    seat.goneAt = Date.now();
    if (this.size === 0) this.emptySince = seat.goneAt;
  }

  tick(): void {
    const now = Date.now();
    this.prune(now);
    this.win(advance(this.s, now), now);
    this.flush(now);
  }

  broadcast(msg: unknown): void {
    const d = JSON.stringify(msg);
    for (const x of this.seats.values()) send(x.sock, d);
  }

  call(op: string, arg?: unknown): unknown {
    switch (op) {
      case 'info':
        return { online: this.size, phase: this.s.phase };
      case 'journal':
        return this.journal.slice(0, 200);
      case 'ack': {
        const keys = new Set(Array.isArray(arg) ? (arg as string[]) : []);
        this.journal = this.journal.filter((e) => !keys.has(e.key));
        this.dirty = true;
        return this.journal.length;
      }
      case 'unban':
        return this.banned.delete(Number(arg));
      case 'reopen':
        if (this.s.phase !== 'open') this.s.phase = 'open';
        return true;
      case 'remove':
        return this.out(String(arg), 4001);
      case 'hosts': {
        const h = (arg ?? {}) as { owner?: number | null; mouse?: number | null };
        for (const p of Object.values(this.s.players)) {
          const role = Number(p.id) === h.owner ? 'owner' : Number(p.id) === h.mouse ? 'mouse' : undefined;
          if (p.role !== role) this.out(p.id, 1012);
        }
        return true;
      }
      case 'drop':
        for (const x of this.seats.values()) x.sock?.close(4003, 'closed');
        this.s.phase = 'ended';
        clearScene(this.s);
        return true;
      default:
        return null;
    }
  }

  /** What outlives a restart of the room's machine: a show runs by absolute time, so it goes on where it should be. */
  dump(): unknown {
    this.dirty = false;
    return { at: Date.now(), s: this.s, banned: [...this.banned], mutes: [...this.mutes], journal: this.journal };
  }
  restore(saved: unknown): void {
    const d = saved as { at: number; s: ArenaState; banned: number[]; mutes?: [string, number][]; journal: ArenaEntry[] } | null;
    if (!d?.s) return;
    this.journal = d.journal ?? [];
    this.banned = new Set(d.banned ?? []);
    this.mutes = new Map((d.mutes ?? []).filter(([, until]) => until > Date.now()));
    if (Date.now() - d.at > 300_000) return;
    this.s = d.s;
    const now = Date.now();
    for (const id of Object.keys(this.s.players)) this.seats.set(id, { sock: null, goneAt: now, budget: SPEED, at: now, msgs: 0, msgsAt: now, chatAt: 0, voice: 0, voiceAt: now, airSince: 0 });
  }

  // ---------- inside ----------

  private fresh(now: number) {
    this.s = newArena();
    this.seats.clear();
    this.sentKeys.clear();
    this.sentPlayers.clear();
    this.emptySince = now;
  }

  private prune(now: number) {
    for (const [id, x] of this.seats) if (!x.sock && now - x.goneAt > GRACE_MS) { this.seats.delete(id); delete this.s.players[id]; }
  }

  /**
   * The server walks along: a place further than the legs could carry since the last one is refused and the player is put
   * back; a flight longer than a jump can be counts as standing (the milk waves ask for a jump).
   */
  private canMove(seat: Seat, p: ArenaPlayer, e: Record<string, unknown>, now: number): boolean {
    if (e.warp !== p.warp) return false;
    const speed = SPEED * Number(this.s.world.speed || 1) * 1.3;
    seat.budget = Math.min(Math.max(speed, 3), seat.budget + ((now - seat.at) / 1000) * speed);
    seat.at = now;
    const dist = Math.hypot(Number(e.x) - p.x, Number(e.z) - p.z);
    if (!Number.isFinite(dist)) return false;
    if (dist > seat.budget + 0.4) { pullBack(this.s, p); return false; }
    seat.budget = Math.max(0, seat.budget - dist);
    const longest = ((26 * Math.sqrt(Number(this.s.world.jump || 1))) / (21 * Number(this.s.world.gravity || 1))) * 1000 + 500;
    if (Number(e.air) > 0) {
      seat.airSince ||= now;
      if (now - seat.airSince > longest) e.air = 0;
    } else seat.airSince = 0;
    return true;
  }

  /** Off the island: 4001 = for good (the next pass decides), 1012 = come back with a new pass. */
  private out(id: string, code: number): boolean {
    const seat = this.seats.get(id);
    if (!seat) return false;
    this.seats.delete(id);
    delete this.s.players[id];
    seat.sock?.close(code, 'out');
    return true;
  }

  private win(ids: string[], now: number) {
    for (const id of ids) this.note('win', id, WINNER_ITEM, null, now);
  }
  private note(kind: ArenaEntry['kind'], user: string, item: number | null, by: number | null, now: number) {
    this.journal.push({ key: crypto.randomUUID(), kind, user: Number(user), item, by, at: now });
    if (this.journal.length > 5000) this.journal.shift();
    this.dirty = true;
  }

  /** Sends only what changed since the last time. */
  private flush(now: number) {
    const changed: Record<string, unknown> = {}, updates: Record<string, unknown> = {};
    let any = false;
    const view = wire(this.s) as unknown as Record<string, unknown>;
    for (const [k, v] of Object.entries(view)) {
      if (k === 'players' || k === 'seq') continue;
      const j = JSON.stringify(v) ?? 'null';
      if (this.sentKeys.get(k) !== j) { this.sentKeys.set(k, j); changed[k] = v; any = true; }
    }
    for (const [id, p] of Object.entries(this.s.players)) {
      const j = JSON.stringify(p);
      if (this.sentPlayers.get(id) !== j) { this.sentPlayers.set(id, j); updates[id] = p; any = true; }
    }
    for (const id of this.sentPlayers.keys()) if (!this.s.players[id]) { this.sentPlayers.delete(id); updates[id] = null; any = true; }
    if (any) this.broadcast({ changed, updates, now, online: this.size, rooms: 1 });
  }
}

function send(sock: RoomSocket | null, d: string | ArrayBuffer) {
  try {
    sock?.send(d);
  } catch {
    /* closing */
  }
}
/** The state as the players get it: without the quiz's right answer. */
function wire(s: ArenaState): Omit<ArenaState, 'answer'> {
  const { answer: _secret, ...rest } = s;
  return rest;
}
