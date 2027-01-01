/**
 * Тест-сервер (2026-11-13, the owner: «другой сервер, но связки одни — дропы живые, а деньги другие и вся эко»).
 *
 * The same code runs as a second Worker (`wrangler.test.jsonc`: `safebet-test`, STAGE=test) with its OWN database and
 * its OWN bot. Balances, inventories, history and every game there are test-only. Shared with production, read-only:
 * the catalog (brainrots, cases with their chances, themes, the deposit list) is copied from production by the tick
 * (`mirrorCatalog`), and the LIVE strip / «Топ дроп дня» show production's real drops (`prodLiveDrops`).
 * Production answers both through `/api/mirror/*` with the shared secret MIRROR_KEY; without it they don't exist.
 *
 * Only testers get in (owners, admins, setting `testers`), money never moves for real: Stars/crypto/brainrot deposits,
 * withdrawals and BPlus are refused, and a tester takes test coins with one button (`/api/test/coins`).
 */
import { env } from './env';
import { HttpError, forbidden } from './errors';
import { limitLeftSql } from './limits';
import { ms, num, one, q, tx } from './db';
import type { LiveDrop } from './liveDrops';

export const isTestStage = () => env('STAGE') === 'test';

/** Real money paths: none of them may run on the test server. */
const MONEY_ROUTES = [
  /^\/api\/stars\/invoice$/,
  /^\/api\/crypto\/invoice$/,
  /^\/api\/item-deposits$/,
  /^\/api\/withdrawals$/,
  /^\/api\/withdrawals\/exchange$/,
  /^\/api\/pass\/buy$/,
];

export function assertTestRoute(path: string, method: string) {
  if (method !== 'GET' && MONEY_ROUTES.some((r) => r.test(path))) {
    throw new HttpError(403, 'test_server', 'Это тест-сервер: пополнения и выводы тут выключены — бери тестовые монеты кнопкой сверху');
  }
}

// ---------- Who may come in ----------

let testersCache: { at: number; ids: Set<number> } | null = null;

export async function testerIds(): Promise<Set<number>> {
  if (testersCache && Date.now() - testersCache.at < 30_000) return testersCache.ids;
  const row = await one<{ v: unknown }>(`SELECT value AS v FROM settings WHERE key = 'testers'`);
  const ids = new Set(Array.isArray(row?.v) ? (row.v as unknown[]).map(Number).filter((n) => Number.isSafeInteger(n) && n > 0) : []);
  testersCache = { at: Date.now(), ids };
  return ids;
}

export async function assertTester(v: { id: number; isAdmin: boolean }) {
  if (v.isAdmin) return;
  if ((await testerIds()).has(v.id)) return;
  throw forbidden('Это тест-сервер BrainrotCrash — вход только для тестеров. Попроси владельца добавить тебя.');
}

export async function listTesters() {
  const ids = [...(await testerIds())];
  const rows = ids.length
    ? await q<{ id: string; username: string | null; first_name: string | null }>('SELECT id, username, first_name FROM users WHERE id = ANY($1::bigint[])', [ids])
    : [];
  const known = new Map(rows.map((r) => [num(r.id), r]));
  return ids.map((id) => ({ id, username: known.get(id)?.username ?? null, name: known.get(id)?.first_name ?? null }));
}

export async function setTester(id: number, on: boolean) {
  const ids = await testerIds();
  if (on) ids.add(id);
  else ids.delete(id);
  await q(`INSERT INTO settings (key, value) VALUES ('testers', $1::jsonb) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [JSON.stringify([...ids])]);
  testersCache = null;
  return listTesters();
}

// ---------- Test coins ----------

export const TEST_COINS = 10_000;
const TEST_COINS_CAP = 1_000_000;

/** +10 000 own (not demo) coins, no wagering; a balance can't grow past a million this way. */
export async function takeTestCoins(userId: number) {
  return tx(async (c) => {
    const { rows } = await c.query<{ balance: string }>('SELECT balance FROM users WHERE id = $1 FOR UPDATE', [userId]);
    const balance = num(rows[0]?.balance ?? 0);
    if (balance >= TEST_COINS_CAP) throw new HttpError(400, 'enough', 'Хватит монет — сначала потрать эти');
    await c.query('UPDATE users SET balance = balance + $2, wallet_mode = $3 WHERE id = $1', [userId, TEST_COINS, 'real']);
    return { added: TEST_COINS };
  });
}

// ---------- Production → test ----------

const prodUrl = () => (env('PROD_URL') ?? 'https://safebet.teonytofficial.workers.dev').replace(/\/$/, '');

/**
 * Production as a service binding (wrangler.test.jsonc `services` → PROD): a Worker can't fetch another Worker of
 * the same account over its workers.dev address (Cloudflare refuses it), so the test Worker calls production directly.
 */
let prodService: { fetch(req: Request): Promise<Response> } | null = null;
export function useProdService(s: { fetch(req: Request): Promise<Response> } | null) {
  prodService = s;
}

async function prodFetch(path: string): Promise<Response | null> {
  const key = env('MIRROR_KEY');
  if (!key) {
    console.error('mirror: no MIRROR_KEY on this Worker');
    return null;
  }
  try {
    const req = new Request(`${prodUrl()}${path}`, { headers: { 'x-mirror-key': key } });
    const r = prodService ? await prodService.fetch(req) : await fetch(req);
    if (!r.ok) console.error('mirror: production answered', r.status, path);
    return r.ok ? r : null;
  } catch (e) {
    console.error('mirror: production unreachable', e);
    return null;
  }
}

let liveCache: { at: number; data: { drops: LiveDrop[]; topDrop: unknown } } | null = null;

/** Production's LIVE strip and «Топ дроп дня», cached 15 s per isolate (a few testers, a light read). */
export async function prodLive(): Promise<{ drops: LiveDrop[]; topDrop: unknown } | null> {
  if (liveCache && Date.now() - liveCache.at < 15_000) return liveCache.data;
  const r = await prodFetch('/api/mirror/live');
  if (!r) return liveCache?.data ?? null;
  const data = (await r.json()) as { drops: LiveDrop[]; topDrop: unknown };
  liveCache = { at: Date.now(), data };
  return data;
}

/**
 * How a catalog table's columns travel between the servers: everything as it is, except a limited case's stock. The limit
 * (`limit_total`) is copied, but what is left is each server's own — testers' openings never eat production's run and the
 * other way round: the same total keeps its `left`, a new one starts full (server/limits.ts).
 */
function copyColumns(table: string, cols: string[], keys: string[]) {
  const own: Record<string, [insert: string, update: string]> =
    table === 'cases' ? { limit_left: ['"limit_total"', limitLeftSql('EXCLUDED.limit_total')], limit_told: ['NULL', 'NULL'], limit_told_at: ['NULL', 'NULL'] } : {};
  return {
    list: cols.map((x) => `"${x}"`).join(', '),
    select: cols.map((x) => own[x]?.[0] ?? `"${x}"`).join(', '),
    set: cols.filter((x) => !keys.includes(x)).map((x) => `"${x}" = ${own[x]?.[1] ?? `EXCLUDED."${x}"`}`).join(', '),
  };
}

/** Catalog tables copied from production, parents first. */
export const MIRROR_TABLES = ['case_sections', 'brainrots', 'cases', 'case_items', 'deposit_items'] as const;

/**
 * Copies production's catalog when its version moved (checked by the test tick every 5 minutes). The JSON is passed
 * to Postgres as text and unpacked there (`jsonb_populate_recordset`), so the Worker never parses it — its CPU stays
 * within the free plan's budget. Rows are upserted by primary key; case compositions are replaced per case.
 */
export async function mirrorCatalog(force = false): Promise<string | null> {
  const last = await one<{ v: string | null }>(`SELECT value #>> '{}' AS v FROM settings WHERE key = 'mirror_version'`);
  const head = await prodFetch(`/api/mirror/catalog?since=${encodeURIComponent(force ? '' : (last?.v ?? ''))}`);
  if (!head) return null;
  if (head.status === 204) return 'same';
  const version = head.headers.get('x-catalog-version') ?? '';
  const text = await head.text();
  // In 64 KB pieces into a plain staging table (Supabase's pooler dropped the connection both on one ~900 KB
  // message and on a temporary table), each piece its own statement outside the transaction.
  let step = 'stage';
  try {
    await q('CREATE TABLE IF NOT EXISTS mirror_parts (i int PRIMARY KEY, t text NOT NULL)');
    await q('DELETE FROM mirror_parts');
    const PART = 64_000;
    for (let i = 0, n = 0; i < text.length; i += PART, n++) {
      step = `part ${n}`;
      await q('INSERT INTO mirror_parts VALUES ($1, $2)', [n, text.slice(i, i + PART)]);
    }
  } catch (e) {
    console.error('mirror: staging failed at', step, e);
    throw e;
  }
  await tx(async (c) => {
    await c.query(`CREATE TABLE IF NOT EXISTS mirror_json (id int PRIMARY KEY, j jsonb NOT NULL)`);
    await c.query(`INSERT INTO mirror_json (id, j) SELECT 1, string_agg(t, '' ORDER BY i)::jsonb FROM mirror_parts
                   ON CONFLICT (id) DO UPDATE SET j = EXCLUDED.j`);
    for (const table of MIRROR_TABLES) {
      const cols = (
        await c.query<{ column_name: string }>(
          `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 ORDER BY ordinal_position`,
          [table],
        )
      ).rows.map((r) => r.column_name);
      const keys = (
        await c.query<{ attname: string }>(
          `SELECT a.attname FROM pg_index i JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
            WHERE i.indrelid = $1::regclass AND i.indisprimary`,
          [table],
        )
      ).rows.map((r) => r.attname);
      const { list, select, set } = copyColumns(table, cols, keys);
      const src = `jsonb_populate_recordset(NULL::${table}, (SELECT j -> '${table}' FROM mirror_json WHERE id = 1))`;
      if (table === 'case_items') {
        await c.query(`DELETE FROM case_items WHERE case_id IN (SELECT DISTINCT case_id FROM ${src})`);
        await c.query(`INSERT INTO case_items (${list}) SELECT ${list} FROM ${src} ON CONFLICT DO NOTHING`);
        continue;
      }
      if (!keys.length) continue;
      await c.query(
        `INSERT INTO ${table} (${list}) SELECT ${select} FROM ${src}
         ON CONFLICT (${keys.map((k) => `"${k}"`).join(', ')}) DO ${set ? `UPDATE SET ${set}` : 'NOTHING'}`,
      );
    }
    await c.query(`INSERT INTO settings (key, value) VALUES ('mirror_version', to_jsonb($1::text)) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [version]);
    await c.query(`INSERT INTO settings (key, value) VALUES ('mirror_at', to_jsonb($1::bigint)) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [Date.now()]);
  });
  return version;
}

let prodCopy: { stamp: string; settings: Record<string, unknown> } | null = null;
export function useProdCopy(x: { stamp: string; settings: Record<string, unknown> }) {
  prodCopy = x;
}

/**
 * Once per stamp (worker/test.ts), from the test tick: this server becomes a copy of production — catalog, cases with
 * their chances, themes, the deposit list and the game settings. Players are never copied. The test server's own cases
 * are saved first in «Конфиги кейсов»; cases production doesn't have are hidden, not deleted.
 */
export async function copyProdOnce(): Promise<string | null> {
  if (!prodCopy || !isTestStage()) return null;
  const done = await one<{ v: string | null }>(`SELECT value #>> '{}' AS v FROM settings WHERE key = 'prod_copy'`);
  if (done?.v === prodCopy.stamp) return null;
  const { stamp, settings } = prodCopy;
  const { snapshotCases } = await import('./caseConfigs');
  await tx((c) => snapshotCases(c, `Автокопия перед копией прода ${stamp}`));
  const version = await mirrorCatalog(true);
  if (!version) return 'production unreachable'; // tried again at the next tick
  await tx(async (c) => {
    await c.query(
      `UPDATE cases SET status = 'hidden' WHERE status <> 'hidden'
          AND id NOT IN (SELECT x ->> 'id' FROM mirror_json m, jsonb_array_elements(m.j -> 'cases') x WHERE m.id = 1)`,
    );
    await c.query(
      `INSERT INTO settings (key, value) SELECT key, value FROM jsonb_each($1::jsonb)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [JSON.stringify({ ...settings, prod_copy: stamp })],
    );
  });
  const { bumpCatalogVersion } = await import('./catalog');
  await bumpCatalogVersion();
  return version;
}

// ---------- Production side ----------

/** `/api/mirror/*` exist only when MIRROR_KEY is set, and answer only that key. */
export function mirrorAllowed(req: Request): boolean {
  const key = env('MIRROR_KEY');
  if (!key || isTestStage()) return false;
  const got = req.headers.get('x-mirror-key') ?? '';
  if (got.length !== key.length) return false;
  let diff = 0;
  for (let i = 0; i < key.length; i++) diff |= got.charCodeAt(i) ^ key.charCodeAt(i);
  return diff === 0;
}

/** Production: the catalog tables as one JSON text built by Postgres (204 when the version hasn't moved). */
export async function mirrorCatalogResponse(since: string): Promise<Response> {
  const v = await one<{ v: string | null }>(`SELECT value #>> '{}' AS v FROM settings WHERE key = 'catalog_version'`);
  const version = v?.v ?? '0';
  if (since && since === version) return new Response(null, { status: 204 });
  const parts = MIRROR_TABLES.map((t) => `'${t}', coalesce((SELECT jsonb_agg(x) FROM ${t} x), '[]'::jsonb)`).join(', ');
  const row = await one<{ j: string }>(`SELECT jsonb_build_object(${parts})::text AS j`);
  return new Response(row?.j ?? '{}', { headers: { 'content-type': 'application/json', 'x-catalog-version': version, 'cache-control': 'no-store' } });
}

export const mirrorStamp = async () => {
  const r = await one<{ v: unknown }>(`SELECT value AS v FROM settings WHERE key = 'mirror_at'`);
  return typeof r?.v === 'number' ? ms(new Date(r.v).toISOString()) : null;
};

// ---------- Games still in early access ----------

/** New games, open on the test server and — on production — only once listed in the setting `games_live`. */
export const EARLY_GAMES = ['chests'] as const;

export async function liveGames(): Promise<string[]> {
  const r = await one<{ v: unknown }>(`SELECT value AS v FROM settings WHERE key = 'games_live'`);
  return Array.isArray(r?.v) ? (r.v as unknown[]).filter((x): x is string => typeof x === 'string') : [];
}

export async function assertGameOpen(id: (typeof EARLY_GAMES)[number], v: { isAdmin: boolean }) {
  if (isTestStage() || v.isAdmin) return;
  if ((await liveGames()).includes(id)) return;
  throw new HttpError(403, 'game_closed', 'Эта игра скоро откроется');
}

// ---------- Cases: test → production (2026-11-18, the owner: «перенеси» — cases set up on the test server go live) ----------

const PUSH_TABLES = ['case_sections', 'cases', 'case_items'] as const;

/** Test side: send this server's themes, cases and compositions (with chances) to production. */
export async function pushCasesToProd(): Promise<{ cases: number; items: number; skipped: number; backup: number } | null> {
  const key = env('MIRROR_KEY');
  if (!key || !isTestStage()) return null;
  const parts = PUSH_TABLES.map((t) => `'${t}', coalesce((SELECT jsonb_agg(x) FROM ${t} x), '[]'::jsonb)`).join(', ');
  const row = await one<{ j: string }>(`SELECT jsonb_build_object(${parts})::text AS j`);
  const req = new Request(`${prodUrl()}/api/mirror/import`, { method: 'POST', headers: { 'x-mirror-key': key, 'content-type': 'application/json' }, body: row?.j ?? '{}' });
  const r = prodService ? await prodService.fetch(req) : await fetch(req);
  if (!r.ok) {
    console.error('push: production answered', r.status, await r.text().catch(() => ''));
    return null;
  }
  return (await r.json()) as { cases: number; items: number; skipped: number; backup: number };
}

/** Production side: save an automatic case config, then take the test server's themes, cases and compositions. */
export async function importCasesFromTest(text: string): Promise<{ cases: number; items: number; skipped: number; backup: number }> {
  const { snapshotCases } = await import('./caseConfigs');
  const res = await tx(async (c) => {
    await c.query('SELECT pg_advisory_xact_lock(4207011)');
    const backup = await snapshotCases(c, 'Автокопия перед переносом с теста');
    const src = (t: string) => `jsonb_populate_recordset(NULL::${t}, $1::jsonb -> '${t}')`;
    let cases = 0, items = 0, skipped = 0;
    for (const table of PUSH_TABLES) {
      const cols = (await c.query<{ column_name: string }>(`SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 ORDER BY ordinal_position`, [table])).rows.map((r) => r.column_name);
      const list = cols.map((x) => `"${x}"`).join(', ');
      if (table === 'case_items') {
        const { rows: cnt } = await c.query<{ all: string; ok: string }>(
          `SELECT count(*) AS all, count(*) FILTER (WHERE EXISTS (SELECT 1 FROM brainrots b WHERE b.id = s.brainrot_id) AND EXISTS (SELECT 1 FROM cases k WHERE k.id = s.case_id)) AS ok FROM ${src(table)} s`, [text]);
        await c.query(`DELETE FROM case_items WHERE case_id IN (SELECT DISTINCT case_id FROM ${src(table)})`, [text]);
        const ins = await c.query(
          `INSERT INTO case_items (${list}) SELECT ${list} FROM ${src(table)} s
           WHERE EXISTS (SELECT 1 FROM brainrots b WHERE b.id = s.brainrot_id) AND EXISTS (SELECT 1 FROM cases k WHERE k.id = s.case_id)
           ON CONFLICT DO NOTHING`, [text]);
        items = ins.rowCount ?? 0;
        skipped = num(cnt[0]?.all) - num(cnt[0]?.ok);
        continue;
      }
      const keys = (await c.query<{ attname: string }>(`SELECT a.attname FROM pg_index i JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey) WHERE i.indrelid = $1::regclass AND i.indisprimary`, [table])).rows.map((r) => r.attname);
      const { select, set } = copyColumns(table, cols, keys);
      const r = await c.query(`INSERT INTO ${table} (${list}) SELECT ${select} FROM ${src(table)} ON CONFLICT (${keys.map((k) => `"${k}"`).join(', ')}) DO ${set ? `UPDATE SET ${set}` : 'NOTHING'}`, [text]);
      if (table === 'cases') cases = r.rowCount ?? 0;
    }
    const { bumpCatalogVersion } = await import('./catalog');
    await bumpCatalogVersion(c);
    return { cases, items, skipped, backup };
  });
  const { broadcast } = await import('./live');
  broadcast('catalog');
  return res;
}
