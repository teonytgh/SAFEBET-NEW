// Cloudflare Workers entry: /api/* goes to the router, everything else to the built app (static assets),
// and the cron trigger runs the minute tick.
import pg from 'pg';
import { runWithPool, type PoolLike } from '../server/db';
import { useEnv } from '../server/env';
import { handle } from '../server/router';
import { useImageStore } from '../server/storage';
import { runTick } from '../server/tick';

interface KV {
  get(key: string, type: 'arrayBuffer'): Promise<ArrayBuffer | null>;
  getWithMetadata<M>(key: string, type: 'arrayBuffer'): Promise<{ value: ArrayBuffer | null; metadata: M | null }>;
  put(key: string, value: ArrayBuffer, options?: { metadata?: unknown }): Promise<void>;
}

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  UPLOADS: KV;
  /** Hyperdrive in front of Supabase: it pools connections and encrypts the hop to the database. */
  HYPERDRIVE: { connectionString: string };
  [key: string]: unknown;
}

interface Ctx {
  waitUntil(p: Promise<unknown>): void;
}

function setup(env: Env) {
  useEnv(env);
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

/** A pool for one request: Workers can't keep sockets between requests (Hyperdrive keeps the real ones). */
async function withDb<T>(env: Env, ctx: Ctx, fn: () => Promise<T>): Promise<T> {
  const pool = new pg.Pool({ connectionString: env.HYPERDRIVE.connectionString, max: 4 });
  try {
    return await runWithPool(pool as unknown as PoolLike, fn);
  } finally {
    ctx.waitUntil(pool.end().catch(() => {}));
  }
}

export default {
  async fetch(req: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    setup(env);
    return withDb(env, ctx, () => handle(req));
  },

  async scheduled(_event: unknown, env: Env, ctx: Ctx): Promise<void> {
    setup(env);
    console.log('tick', JSON.stringify(await withDb(env, ctx, () => runTick())));
  },
};
