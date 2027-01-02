// Cloudflare Workers entry: /api/* goes to the router, everything else to the built app (static assets),
// the cron trigger runs the minute tick, /api/live is the live-updates WebSocket (one LiveHub for every open app) and
// /api/room a multiplayer room (one GameRoom per «Небо Meowl» run).
import { DurableObject } from 'cloudflare:workers';
import pg from 'pg';
// @ts-expect-error pg ships no types for its crypto helpers.
import pgCrypto from 'pg/lib/crypto/utils';
import { runWithPool, type PoolLike } from '../server/db';
import { useEnv } from '../server/env';
import { useOnline, verifyLiveTicket, withLiveScope, type LivePush, type LiveTopic } from '../server/live';
import { dropsByIds, type LiveDrop } from '../server/liveDrops';
import { handle } from '../server/router';
import { useRooms, verifyRoomTicket } from '../server/rooms/bridge';
import { SkyRoom } from '../server/rooms/sky';
import { ArenaRoom } from '../server/rooms/arena';
import { SquidRoom } from '../server/rooms/squid';
import type { JoinOpts, RoomLogic, RoomSocket } from '../server/rooms/types';
import { useImageStore } from '../server/storage';
import { useProdService } from '../server/stage';
import { runTick } from '../server/tick';

interface KV {
  getWithMetadata<M>(key: string, type: 'arrayBuffer'): Promise<{ value: ArrayBuffer | null; metadata: M | null }>;
  put(key: string, value: ArrayBuffer, options?: { metadata?: unknown }): Promise<void>;
}

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  UPLOADS: KV;
  /** Hyperdrive in front of Supabase (optional: not bound in wrangler.jsonc while DATABASE_URL is set). */
  HYPERDRIVE?: { connectionString: string };
  /**
   * Secret: Supabase's transaction pooler (port 6543) straight, without Hyperdrive. Wins when set — Hyperdrive's
   * free plan stops answering after 100 000 queries a day (the launch evening ran into it). Plain TCP: Workers
   * can't verify Supabase's own CA, so this hop is not encrypted (SCRAM keeps the password off the wire).
   * To use Hyperdrive instead: bind HYPERDRIVE in wrangler.jsonc and delete this secret.
   */
  DATABASE_URL?: string;
  LIVE: DurableObjectNamespace<LiveHub>;
  ROOMS: DurableObjectNamespace<GameRoom>;
  [key: string]: unknown;
}

const room = (env: Env, name: string) => env.ROOMS.get(env.ROOMS.idFromName(name));

function setup(env: Env) {
  useEnv(env);
  // Тест-сервер: production as a service binding (wrangler.test.jsonc), for the catalog and LIVE mirror.
  useProdService((env.PROD as { fetch(req: Request): Promise<Response> } | undefined) ?? null);
  useOnline(() => hub(env).online());
  useRooms({
    send: (name, msg) => room(env, name).send(name, msg),
    call: (name, op, arg) => room(env, name).call(name, op, arg),
  });
  useImageStore({
    async put(key, image) {
      await env.UPLOADS.put(key, new Uint8Array(image.bytes).buffer, { metadata: { type: image.type } });
    },
    async get(key) {
      const r = await env.UPLOADS.getWithMetadata<{ type?: string }>(key, 'arrayBuffer');
      if (!r.value) return null;
      return { bytes: new Uint8Array(r.value), type: r.metadata?.type ?? 'application/octet-stream' };
    },
  });
}

// Every new database connection signs in with SCRAM: PBKDF2 over the password, a few ms of CPU each time (the
// free plan has ~10 ms per request). Password, salt and iteration count don't change, so derive once per isolate.
type DeriveKey = (password: string, salt: Uint8Array, iterations: number) => Promise<ArrayBuffer>;
const pbkdf2 = pgCrypto.deriveKey as DeriveKey;
const derived = new Map<string, Promise<ArrayBuffer>>();
pgCrypto.deriveKey = ((password, salt, iterations) => {
  const key = `${iterations}:${Buffer.from(salt).toString('base64')}:${password}`;
  let k = derived.get(key);
  if (!k) {
    k = pbkdf2(password, salt, iterations);
    k.catch(() => derived.delete(key));
    derived.set(key, k);
  }
  return k;
}) satisfies DeriveKey;

/** One hub for every open app: sockets are tagged with their player, so it can ping one player or everyone. */
const hub = (env: Env) => env.LIVE.get(env.LIVE.idFromName('all'));

/**
 * One request or tick with its own database pool (Workers can't keep sockets between requests; Hyperdrive
 * keeps the real ones). Bot messages queued with afterResponse and the live pushes run after the answer.
 */
async function run<T>(env: Env, ctx: ExecutionContext, fn: () => Promise<T>, timing?: Timing): Promise<T> {
  // 2026-11-20 outage: Cloudflare's connect() to the Supabase pooler sometimes hung ~20 s and failed («proxy request
  // failed, cannot connect»), a quarter to two thirds of requests for hours. A connection that isn't up in 3 s is
  // abandoned and the request starts over with a fresh pool — safe because nothing reached the database yet.
  for (let attempt = 1; ; attempt++) {
    try {
      return await runOnce(env, ctx, fn, timing);
    } catch (e) {
      if (!(e instanceof NotConnected)) throw e;
      if (attempt >= CONNECT_ATTEMPTS) {
        if (e.hasResult) return e.result as T; // the request's own answer (a 500 from handle)
        throw e.cause;
      }
      console.warn('db connect retry', attempt, String(e.cause));
    }
  }
}

const CONNECT_ATTEMPTS = 3;
const CONNECT_TIMEOUT_MS = 3_000;

/** The pool never got a connection: the request did nothing in the database and can be run again. */
class NotConnected extends Error {
  constructor(
    public override cause: unknown,
    public hasResult = false,
    public result?: unknown,
  ) {
    super('not connected');
  }
}
const connectFailure = (e: unknown) =>
  /cannot connect|timeout exceeded when trying to connect|Connection terminated due to connection timeout|ECONNREFUSED|ETIMEDOUT/i.test(String((e as Error)?.message ?? e));

async function runOnce<T>(env: Env, ctx: ExecutionContext, fn: () => Promise<T>, timing?: Timing): Promise<T> {
  const pool = new pg.Pool(
    env.DATABASE_URL
      ? { connectionString: env.DATABASE_URL, ssl: false, max: 3, connectionTimeoutMillis: CONNECT_TIMEOUT_MS }
      : { connectionString: env.HYPERDRIVE?.connectionString, max: 4, connectionTimeoutMillis: CONNECT_TIMEOUT_MS },
  );
  let connected = false;
  let connectFailed = false;
  pool.on('connect', () => {
    connected = true;
  });
  pool.on('error', () => {}); // an idle client's late socket error must not crash the isolate
  // pg's own connectionTimeoutMillis doesn't fire on Workers sockets: every new connection races our own timer
  // (lazily — requests that never touch the database, like pictures, open none).
  const connect = pool.connect.bind(pool) as () => Promise<pg.PoolClient>;
  type Done = (err?: Error) => void;
  type Cb = (err: Error | undefined, client?: pg.PoolClient, done?: Done) => void;
  (pool as unknown as { connect: (cb?: Cb) => Promise<pg.PoolClient> | undefined }).connect = (cb?: Cb) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const p = Promise.race([
      connect(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('timeout exceeded when trying to connect')), CONNECT_TIMEOUT_MS);
      }),
    ]).finally(() => clearTimeout(timer));
    p.catch(() => {
      connectFailed = true;
    });
    if (!cb) return p;
    // pool.query() uses the callback form
    p.then((c) => cb(undefined, c, (err?: Error) => c.release(err)), (e) => cb(e as Error));
    return undefined;
  };
  const db = <R>(f: () => Promise<R>) => runWithPool((timing ? timed(pool, timing) : pool) as unknown as PoolLike, f);
  const scoped = await withLiveScope(() => db(fn)).catch((e) => {
    // Never wait for a hung connect to close: end the pool in the background.
    pool.end().catch(() => {});
    throw !connected && connectFailure(e) ? new NotConnected(e) : e;
  });
  // handle() turns errors into a 500 answer, so look at the pool itself: it never reached the database and a connect
  // failed → nothing happened there, run the request again.
  if (!connected && connectFailed) {
    pool.end().catch(() => {});
    throw new NotConnected(new Error('db connect failed'), true, scoped.result);
  }
  ctx.waitUntil(
    (async () => {
      const publish = (pushes: LivePush[]) => (pushes.length ? hub(env).publish(pushes) : Promise.resolve());
      await Promise.all([publish(scoped.pending()), scoped.settle().then(publish)]);
      // New winning drops go to every open app's «LIVE» feed (read back now that the request has committed).
      const ids = scoped.takeDrops();
      if (ids.length) {
        const drops = await db(() => dropsByIds(ids)).catch(() => []);
        if (drops.length) await hub(env).publishDrops(drops);
      }
      // Limited cases: the new «осталось N» itself, so no app refetches the catalog for it.
      const limits = scoped.takeLimits();
      if (limits) await hub(env).publishLimits(limits);
      await pool.end().catch(() => {});
    })(),
  );
  return scoped.result;
}

/** Where a request's time went, for the Server-Timing header: database round trips and new connections. */
interface Timing {
  queries: number;
  db: number;
  connect: number;
}

type Query = (text: string, params?: unknown[]) => Promise<unknown>;

function timed(pool: pg.Pool, t: Timing) {
  const query =
    (f: Query): Query =>
    async (text, params) => {
      const start = performance.now();
      try {
        return await f(text, params);
      } finally {
        t.queries++;
        t.db += performance.now() - start;
      }
    };
  return {
    query: query(pool.query.bind(pool) as Query),
    async connect() {
      const start = performance.now();
      const client = await pool.connect();
      t.connect += performance.now() - start;
      return { query: query(client.query.bind(client) as Query), release: () => client.release() };
    },
  };
}

const serverTiming = (t: Timing, total: number) =>
  `app;dur=${Math.round(total)}, db;dur=${Math.round(t.db)};desc="${t.queries} queries", connect;dur=${Math.round(t.connect)}`;

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/live') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
      setup(env);
      const userId = verifyLiveTicket(url.searchParams.get('t') ?? '');
      if (!userId) return new Response('Bad ticket', { status: 401 });
      const forward = new Request(req.url, req);
      forward.headers.set('x-live-user', String(userId));
      return hub(env).fetch(forward);
    }
    if (url.pathname === '/api/room') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
      setup(env);
      const pass = verifyRoomTicket(url.searchParams.get('t') ?? '');
      if (!pass) return new Response('Bad ticket', { status: 401 });
      const forward = new Request(req.url, req);
      // Only the signed pass says who this is: a hand-made request can't bring these along.
      for (const h of ['x-room-god', 'x-room-arena']) forward.headers.delete(h);
      forward.headers.set('x-room-user', String(pass.userId));
      forward.headers.set('x-room-name', encodeURIComponent(pass.name));
      forward.headers.set('x-room', pass.room);
      if (pass.god) forward.headers.set('x-room-god', '1');
      if (pass.arena) forward.headers.set('x-room-arena', encodeURIComponent(JSON.stringify(pass.arena)));
      return room(env, pass.room).fetch(forward);
    }
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    setup(env);
    const timing: Timing = { queries: 0, db: 0, connect: 0 };
    const start = performance.now();
    const res = await run(env, ctx, () => handle(req), timing);
    const out = new Response(res.body, res);
    out.headers.set('Server-Timing', serverTiming(timing, performance.now() - start));
    return out;
  },

  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    setup(env);
    console.log('tick', JSON.stringify(await run(env, ctx, () => runTick())));
  },
} satisfies ExportedHandler<Env>;

/**
 * Every open app. Sockets hibernate between messages (no cost while idle) and carry their player's tag; the
 * client's keep-alive «ping» is answered without waking the object.
 */
const MAX_SOCKETS_PER_PLAYER = 4;

export class LiveHub extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(req: Request): Promise<Response> {
    const tag = `u:${req.headers.get('x-live-user') ?? '0'}`;
    // A few open apps per player (phone, desktop, a reconnect in flight); more are closed oldest first, so one
    // account can't fill the hub with sockets.
    const mine = this.ctx.getWebSockets(tag);
    for (const old of mine.slice(0, Math.max(0, mine.length - (MAX_SOCKETS_PER_PLAYER - 1)))) {
      try {
        old.close(4000, 'too many');
      } catch {
        // Already closing.
      }
    }
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1], [tag]);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  async publish(pushes: LivePush[]): Promise<void> {
    for (const p of pushes) {
      const msg = JSON.stringify({ type: 'refresh', topics: p.topics satisfies LiveTopic[] });
      for (const ws of this.ctx.getWebSockets(p.userId === null ? undefined : `u:${p.userId}`)) {
        try {
          ws.send(msg);
        } catch {
          // A socket that is already closing; the client reconnects by itself.
        }
      }
    }
  }

  /** The «LIVE» feed: the drops themselves, so no app has to ask the server for them. */
  async publishDrops(drops: LiveDrop[]): Promise<void> {
    const msg = JSON.stringify({ type: 'drops', drops });
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.send(msg);
      } catch {
        // Closing socket.
      }
    }
  }

  /** «Осталось N» of limited cases (server/limits.ts). */
  async publishLimits(limits: Record<string, number>): Promise<void> {
    const msg = JSON.stringify({ type: 'limits', limits });
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.send(msg);
      } catch {
        // Closing socket.
      }
    }
  }

  /** Leftover alarms of the removed «Лифт» (2026-11-14) only clear their storage. */
  async alarm(): Promise<void> {
    await this.ctx.storage.delete('scheduled');
  }

  /** The admin's «Онлайн сейчас»: distinct players with an open app, and the open sockets. */
  async online(): Promise<{ players: number; sockets: number }> {
    const players = new Set<string>();
    let sockets = 0;
    for (const ws of this.ctx.getWebSockets()) {
      sockets++;
      for (const tag of this.ctx.getTags(ws)) if (tag.startsWith('u:') && tag !== 'u:0') players.add(tag);
    }
    return { players: players.size, sockets };
  }

  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    ws.close(code === 1005 ? 1000 : code, 'bye');
  }
}

/**
 * One multiplayer room (iteration 35): a «Небо Meowl» run (`sky:<runId>`) or an «Игра Кальмара» game
 * (`squid:<gameId>`). The logic lives in server/rooms/*.ts; this only wires WebSockets and the room's timer to it. The
 * timer runs while somebody is connected (the object stays awake for the event, then empties and sleeps). The API
 * reaches it through `send` (broadcasts) and `call` (the room's state, results, `init`, `close`).
 */
export class GameRoom extends DurableObject<Env> {
  private logic: RoomLogic | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  private savedAt = 0;
  private loading: Promise<void> | null = null;

  /** The room's logic; a room that keeps its state (the island) gets it back from the object's storage first. */
  private async ensure(name: string): Promise<RoomLogic> {
    if (!this.logic) {
      this.logic = name.startsWith('arena:') ? new ArenaRoom() : name.startsWith('squid:') ? new SquidRoom() : new SkyRoom();
      const logic = this.logic;
      if (logic.restore) this.loading = this.ctx.storage.get<string>('room').then((s) => void (s && logic.restore!(JSON.parse(s))), (e) => console.error('room restore failed', e));
    }
    await this.loading;
    return this.logic;
  }

  /** At most every 15 s (the free plan counts written rows), and at once when everybody left or the journal was read. */
  private save(now = false) {
    const logic = this.logic;
    if (!logic?.dump || !logic.dirty || (!now && Date.now() - this.savedAt < 15_000)) return;
    this.savedAt = Date.now();
    this.ctx.waitUntil(this.ctx.storage.put('room', JSON.stringify(logic.dump())).catch((e) => console.error('room save failed', e)));
  }

  async fetch(req: Request): Promise<Response> {
    const logic = await this.ensure(req.headers.get('x-room') ?? 'sky:0');
    const id = Number(req.headers.get('x-room-user'));
    const name = decodeURIComponent(req.headers.get('x-room-name') ?? '') || 'Игрок';
    const pair = new WebSocketPair();
    const server = pair[1];
    server.accept();
    server.binaryType = 'arraybuffer';
    const extra = req.headers.get('x-room-arena');
    const sock: RoomSocket = { send: (d) => server.send(d), close: (code, reason) => server.close(code, reason) };
    if (logic.join(id, name, sock, { god: req.headers.get('x-room-god') === '1', ...(extra ? { arena: JSON.parse(decodeURIComponent(extra)) as JoinOpts['arena'] } : {}) })) {
      server.addEventListener('message', (ev) => {
        if (typeof ev.data === 'string') logic.message(id, sock, ev.data);
        else logic.audio?.(id, sock, ev.data as ArrayBuffer);
      });
      const bye = () => {
        logic.leave(id, sock);
        this.idle();
      };
      server.addEventListener('close', bye);
      server.addEventListener('error', bye);
      this.timer ??= setInterval(() => {
        logic.tick();
        this.save();
      }, logic.tickMs);
    }
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  private idle() {
    if (this.logic && this.logic.size === 0 && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      this.save(true);
    }
  }

  async send(name: string, msg: unknown): Promise<void> {
    (await this.ensure(name)).broadcast(msg);
  }

  async call(name: string, op: string, arg?: unknown): Promise<unknown> {
    const result = (await this.ensure(name)).call(op, arg);
    this.save(true);
    this.idle();
    return result;
  }
}
