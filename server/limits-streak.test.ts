import { createHmac } from 'node:crypto';
import { copyFileSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { NetlifyDB } from '@netlify/database-dev';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { FRAMES, nextFrame } from '../shared/frames';
import { TERMS_VERSION } from '../shared/legal';
import { ensureSchema } from './autoMigrate';
import { healCases } from './caseHealth';
import { usePool, type PoolLike } from './db';
import { useFairOverride } from './fair';
import { tellLimits } from './limits';
import { withLiveScope } from './live';
import { handle } from './router';
import { importCasesFromTest } from './stage';
import { useBotApi, useNotifier } from './telegram';
import { secureRandom } from '../shared/random';

/** Limited cases, the day streak and avatar frames (2027-01), in the style of api.test.ts but on a database of their own. */
process.env.RATE_LIMIT = 'off';
process.env.PIN_CHECK = 'off';
vi.mock('./env', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./env')>();
  return { ...actual, OWNER_IDS: [7263901569], isOwnerId: (id: number) => id === 7263901569 };
});

vi.setConfig({ testTimeout: 60_000 });

const TOKEN = '777000:TEST-TOKEN';
const OWNER = 7263901569;
const ALICE = 1001;
const BOB = 1002;
const CASE = 'noobini';

let db: NetlifyDB;
let pool: pg.Pool;
let queries: string[] = [];

function initData(id: number) {
  const fields: Record<string, string> = { auth_date: String(Math.floor(Date.now() / 1000)), query_id: 'Q', user: JSON.stringify({ id, first_name: `u${id}`, username: `u${id}` }) };
  const check = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('\n');
  fields.hash = createHmac('sha256', createHmac('sha256', 'WebAppData').update(TOKEN).digest()).update(check).digest('hex');
  return new URLSearchParams(fields).toString();
}
async function call(as: number, method: string, url: string, body?: unknown) {
  const res = await handle(
    new Request(`http://local${url}`, { method, headers: { 'content-type': 'application/json', authorization: `tma ${initData(as)}` }, body: body === undefined ? undefined : JSON.stringify(body) }),
  );
  return { status: res.status, data: await res.json() };
}
const ok = async (as: number, method: string, url: string, body?: unknown) => {
  const r = await call(as, method, url, body);
  if (r.status !== 200) throw new Error(`${method} ${url} -> ${r.status} ${JSON.stringify(r.data)}`);
  return r.data;
};
const open = (as: number, body: Record<string, unknown> = {}) => call(as, 'POST', '/api/case/open', { caseId: CASE, ...body });
const balance = async (id: number) => Number((await pool.query('SELECT balance FROM users WHERE id = $1', [id])).rows[0].balance);
const limitRow = async (id = CASE) => (await pool.query('SELECT limit_total AS total, limit_left AS left FROM cases WHERE id = $1', [id])).rows[0] as { total: number | null; left: number | null };
const inCatalog = async (id = CASE) => (await ok(ALICE, 'GET', '/api/catalog')).cases.find((c: { id: string }) => c.id === id)?.limit;
/** Each step is its own live scope, as one request on the Worker: what would go to the open apps afterwards. */
const told = async (fn: () => Promise<unknown>) => (await withLiveScope(fn)).takeLimits();

beforeAll(async () => {
  process.env.BOT_TOKEN = TOKEN;
  db = new NetlifyDB();
  const cs = await db.start();
  const dir = mkdtempSync(path.join(tmpdir(), 'brc-limits-'));
  for (const f of readdirSync('./netlify/database/migrations')) if (!f.endsWith('_admin_snapshot.sql') && !f.endsWith('_case_mutants.sql')) copyFileSync(path.join('./netlify/database/migrations', f), path.join(dir, f));
  await db.applyMigrations(dir);
  pool = new pg.Pool({ connectionString: cs, max: 1 });
  const query = pool.query.bind(pool) as (...a: unknown[]) => unknown;
  const counted = { query: (...a: unknown[]) => (queries.push(String(a[0])), query(...a)), connect: pool.connect.bind(pool) };
  usePool(counted as unknown as PoolLike);
  await pool.query(`ALTER TABLE users ALTER COLUMN terms_version SET DEFAULT ${TERMS_VERSION}`);
  for (const key of ['case_mutants_swap', 'case_swap_garama', 'case_unmutate']) await pool.query(`INSERT INTO settings (key, value) VALUES ($1, '"tests"') ON CONFLICT DO NOTHING`, [key]);
  await pool.query('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ DEFAULT now())');
  await pool.query(`INSERT INTO _migrations (name) VALUES ('20261214100000_meme_cases_admin_snapshot.sql'), ('20261216100000_games_live.sql') ON CONFLICT DO NOTHING`);
  await ensureSchema();
  await pool.query(`DELETE FROM settings WHERE key = 'okup_cut'`);
  await pool.query(`UPDATE settings SET value = jsonb_set(value, '{bf,enabled}', 'false') WHERE key = 'winter'`);
  useFairOverride(() => secureRandom());
  useNotifier(async () => true);
  useBotApi(async () => true);
  await healCases();
  for (const id of [OWNER, ALICE, BOB]) await ok(id, 'GET', '/api/me');
  await pool.query('UPDATE users SET balance = 100000 WHERE id = ANY($1::bigint[])', [[OWNER, ALICE, BOB]]);
}, 90_000);

afterAll(async () => {
  useBotApi(null);
  usePool(null);
  await pool?.end();
  await db?.stop();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('limited cases', () => {
  it('an admin sets the limit; it rides with the catalog and is logged', async () => {
    expect(await inCatalog()).toBeNull();
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: 10 });
    expect(await inCatalog()).toEqual({ total: 10, left: 10 });
    for (const limit of [0, -3, 1.5, 'x']) expect((await call(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit })).status).toBe(400);
    const log = (await pool.query(`SELECT details FROM admin_log WHERE action = 'case_limit' ORDER BY id DESC LIMIT 1`)).rows[0];
    expect(log.details).toMatchObject({ id: CASE, total: 10, left: 10 });
    // Another edit of the case leaves the limit alone.
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { mystery: false });
    expect(await limitRow()).toEqual({ total: 10, left: 10 });
  });

  it('each opening takes stock with its payment; the answer and the next catalog carry the new number', async () => {
    const one = await open(ALICE);
    expect(one.data.result.left).toBe(9);
    const five = await open(ALICE, { count: 5 });
    expect(five.data.result.left).toBe(4);
    expect(five.data.result.drops).toHaveLength(5);
    // From the isolate's cached copy, without a version bump.
    expect(await inCatalog()).toEqual({ total: 10, left: 4 });
  });

  it('fewer left than asked for → refused, nothing paid and nothing taken', async () => {
    const before = await balance(ALICE);
    const r = await open(ALICE, { count: 5 });
    expect(r.data).toMatchObject({ error: 'sold_out', left: 4 });
    expect(r.data.message).toContain('Осталось только 4');
    expect(await balance(ALICE)).toBe(before);
    expect((await limitRow()).left).toBe(4);
    // No money: the stock stays too.
    await pool.query('UPDATE users SET balance = 0 WHERE id = $1', [BOB]);
    expect((await open(BOB)).data.error).not.toBe('sold_out');
    expect((await limitRow()).left).toBe(4);
    await pool.query('UPDATE users SET balance = 100000 WHERE id = $1', [BOB]);
  });

  it('a repeated press is the same opening: no second payment, no second piece of stock', async () => {
    const before = await balance(ALICE);
    const a = await open(ALICE, { requestId: 'limit-req-0001' });
    const again = await open(ALICE, { requestId: 'limit-req-0001' });
    expect(again.data.result).toEqual(a.data.result);
    expect((await limitRow()).left).toBe(3);
    expect(await balance(ALICE)).toBe(before - 55);
  });

  it('gift keys take stock, battles and players’ promo codes refuse such a case', async () => {
    await pool.query(`INSERT INTO case_keys (user_id, case_id, count) VALUES ($1, $2, 1) ON CONFLICT (user_id, case_id) DO UPDATE SET count = 1`, [BOB, CASE]);
    expect((await open(BOB, { useKey: true })).data.result.left).toBe(2);
    expect((await call(ALICE, 'POST', '/api/battles', { caseId: CASE })).data.error).toBe('limited_case');
    await pool.query(`INSERT INTO star_payments (charge_id, order_id, user_id, stars, credited) VALUES ('crypto:lim-1', NULL, $1, 0, 10)`, [ALICE]);
    expect((await call(ALICE, 'POST', '/api/referrals/promos', { type: 'case', caseId: CASE, uses: 1 })).data.error).toBe('limited_case');
  });

  it('a battle waiting on a case that became limited gives the stake back', async () => {
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: null });
    expect(await limitRow()).toEqual({ total: null, left: null });
    const before = await balance(ALICE);
    const battle = await ok(ALICE, 'POST', '/api/battles', { caseId: CASE });
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: 2 });
    expect((await call(BOB, 'POST', `/api/battles/${battle.result.id}/join`)).data.error).toBe('case_changed');
    expect(await balance(ALICE)).toBe(before);
    expect((await limitRow()).left).toBe(2);
  });

  it('the last one: «Кейс разобрали», the case stays on the site, the key stays with the player', async () => {
    await pool.query(`UPDATE case_keys SET count = 1 WHERE user_id = $1 AND case_id = $2`, [BOB, CASE]);
    // Two presses for the last opening at once: one gets it.
    await pool.query('UPDATE cases SET limit_left = 1 WHERE id = $1', [CASE]);
    const both = await Promise.all([open(ALICE), open(BOB)]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 400]);
    expect((await limitRow()).left).toBe(0);
    const r = await open(BOB, { useKey: true });
    expect(r.data).toMatchObject({ error: 'sold_out', left: 0 });
    expect(r.data.message).toContain('разобрали');
    expect((await pool.query('SELECT count FROM case_keys WHERE user_id = $1 AND case_id = $2', [BOB, CASE])).rows[0].count).toBe(1);
    expect(await inCatalog()).toEqual({ total: 2, left: 0 });
  });

  it('a new total keeps what was opened counted; «Пополнить» fills the run again', async () => {
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: 5 });
    expect(await limitRow()).toEqual({ total: 5, left: 3 });
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: 1 });
    expect(await limitRow()).toEqual({ total: 1, left: 0 });
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: 200, refill: true });
    expect(await limitRow()).toEqual({ total: 200, left: 200 });
    await open(ALICE);
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { refill: true });
    expect(await limitRow()).toEqual({ total: 200, left: 200 });
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: null });
    expect((await call(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { refill: true })).status).toBe(400);
  });

  it('open apps are told the number at most once in 25 s a case, at once when it runs out, the rest by the tick', async () => {
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: 4 });
    const version = (await pool.query(`SELECT value FROM settings WHERE key = 'catalog_version'`)).rows[0].value;
    expect(await told(() => open(ALICE))).toEqual({ [CASE]: 3 });
    expect(await told(() => open(BOB))).toBeNull(); // within the 25 seconds
    expect(await told(tellLimits)).toEqual({ [CASE]: 2 });
    expect(await told(tellLimits)).toBeNull(); // nothing new
    await pool.query(`UPDATE cases SET limit_told_at = now() - interval '26 seconds' WHERE id = $1`, [CASE]);
    expect(await told(() => open(ALICE))).toEqual({ [CASE]: 1 });
    expect(await told(() => open(ALICE))).toEqual({ [CASE]: 0 }); // the last one, at once
    expect(await told(() => open(ALICE))).toBeNull();
    // Openings never made the apps refetch the catalog.
    expect((await pool.query(`SELECT value FROM settings WHERE key = 'catalog_version'`)).rows[0].value).toBe(version);
  });

  it('a case config keeps the limit, not the stock: the same limit isn’t refilled, another one moves by the difference', async () => {
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: 10, refill: true });
    await pool.query('UPDATE cases SET limit_left = 2 WHERE id = $1', [CASE]);
    const saved = await ok(OWNER, 'POST', '/api/admin/case-configs', { name: 'С лимитом' });
    await open(ALICE);
    await ok(OWNER, 'POST', `/api/admin/case-configs/${saved.id}/load`, {});
    expect(await limitRow()).toEqual({ total: 10, left: 1 });
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: 30 }); // 21 left
    await ok(OWNER, 'POST', `/api/admin/case-configs/${saved.id}/load`, {});
    expect(await limitRow()).toEqual({ total: 10, left: 1 });
    await ok(OWNER, 'PATCH', `/api/admin/cases/${CASE}`, { limit: null });
    await ok(OWNER, 'POST', `/api/admin/case-configs/${saved.id}/load`, {});
    expect(await limitRow()).toEqual({ total: 10, left: 10 });
    // A config from before limits existed leaves them alone.
    await pool.query(`UPDATE case_configs SET data = jsonb_set(data, '{cases}', (SELECT jsonb_agg(x - 'limit_total') FROM jsonb_array_elements(data->'cases') x)) WHERE id = $1`, [saved.id]);
    await ok(OWNER, 'POST', `/api/admin/case-configs/${saved.id}/load`, {});
    expect(await limitRow()).toEqual({ total: 10, left: 10 });
  });

  it('cases carried from the test server bring their limits, never the testers’ stock', async () => {
    const dump = async () => ({
      case_sections: (await pool.query('SELECT to_jsonb(s) AS j FROM case_sections s')).rows.map((r) => r.j),
      cases: (await pool.query('SELECT to_jsonb(c) AS j FROM cases c')).rows.map((r) => r.j),
      case_items: (await pool.query('SELECT to_jsonb(i) AS j FROM case_items i')).rows.map((r) => r.j),
    });
    const from = await dump();
    const mine = from.cases.find((c: { id: string }) => c.id === CASE);
    Object.assign(mine, { limit_total: 10, limit_left: 3, limit_told: 3 });
    const fresh = { ...mine, id: 'from-test', name: 'С теста', limit_total: 50, limit_left: 7 };
    from.cases.push(fresh);
    await pool.query('UPDATE cases SET limit_left = 8 WHERE id = $1', [CASE]);
    await importCasesFromTest(JSON.stringify(from));
    expect(await limitRow()).toEqual({ total: 10, left: 8 });
    expect(await limitRow('from-test')).toEqual({ total: 50, left: 50 });
    await pool.query(`DELETE FROM cases WHERE id = 'from-test'`);
  });
});

describe('day streak and avatar frames', () => {
  const day = (d: number, h = 12) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.UTC(2027, 1, d, h));
  };
  const P = 2001;
  const streak = async (id = P) => (await ok(id, 'GET', '/api/me')).streak;

  it('counts one MSK day per day, resets to 1 after a missed one, and keeps the best', async () => {
    day(1);
    expect(await streak()).toEqual({ days: 1, best: 1 });
    queries = [];
    expect(await streak()).toEqual({ days: 1, best: 1 });
    expect(queries.some((s) => s.includes('streak_last ='))).toBe(false); // already counted: no extra round trip
    day(1, 20);
    expect(await streak()).toEqual({ days: 1, best: 1 }); // 23:00 MSK, the same day
    day(1, 21);
    expect(await streak()).toEqual({ days: 2, best: 2 }); // 00:00 MSK of the 2nd
    day(3);
    expect(await streak()).toEqual({ days: 3, best: 3 });
    // Two phones at once count one day.
    day(4);
    await Promise.all([streak(), streak()]);
    expect(await streak()).toEqual({ days: 4, best: 4 });
    day(6);
    expect(await streak()).toEqual({ days: 1, best: 4 });
  });

  it('only opening the app counts, and only past the 18+ screen', async () => {
    day(7);
    const r = await ok(P, 'POST', '/api/frame', { id: null });
    expect(r.me.streak).toEqual({ days: 1, best: 4 }); // an action is not a visit
    expect(await streak()).toEqual({ days: 2, best: 4 });
    await ok(2002, 'GET', '/api/me');
    await pool.query('UPDATE users SET terms_version = NULL, streak_days = 0, streak_best = 0, streak_last = NULL WHERE id = 2002');
    expect(await streak(2002)).toEqual({ days: 0, best: 0 });
  });

  it('a frame opens by the best run, is worn and taken off, and others see it', async () => {
    expect(FRAMES.map((f) => f.days)).toEqual([1, 3, 5, 7, 10, 14, 21, 30]);
    expect(new Set(FRAMES.map((f) => f.id)).size).toBe(FRAMES.length);
    expect(nextFrame(4)?.days).toBe(5);
    expect(nextFrame(30)).toBeNull();
    day(7);
    expect((await call(P, 'POST', '/api/frame', { id: 'crown' })).data).toMatchObject({ error: 'frame_locked' });
    expect((await call(P, 'POST', '/api/frame', { id: 'nope' })).status).toBe(400);
    const r = await ok(P, 'POST', '/api/frame', { id: 'popcorn' });
    expect(r.me.frame).toBe('popcorn');
    expect(r.me.user.frame).toBe('popcorn');
    // The run broke, the best (4 days) still holds it open.
    day(20);
    const me = await ok(P, 'GET', '/api/me');
    expect(me).toMatchObject({ streak: { days: 1, best: 4 }, frame: 'popcorn' });
    expect((await ok(ALICE, 'GET', `/api/players/${me.user.publicId}`)).frame).toBe('popcorn');
    expect((await ok(P, 'POST', '/api/frame', { id: null })).me.frame).toBeNull();
  });

  it('pays nothing: coins, tickets and mail don’t move with the days', async () => {
    const row = async () => (await pool.query('SELECT balance, tickets FROM users WHERE id = $1', [P])).rows[0];
    const before = await row();
    for (const d of [21, 22, 23]) {
      day(d);
      await streak();
    }
    expect(await row()).toEqual(before);
    expect((await pool.query('SELECT count(*)::int AS n FROM mail WHERE user_id = $1', [P])).rows[0].n).toBe(0);
  });
});
