import { createHash, createHmac } from 'node:crypto';
import { copyFileSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { NetlifyDB } from '@netlify/database-dev';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { TERMS_VERSION } from '../shared/legal';
import { MACHINE_RTP_MAX, MACHINE_RTP_MIN, capsulesOf, composePool, machineMessage, orderFromDigests, prizeIndexOf, type MachineProof, type MachinePull, type MachineView } from '../shared/machines';
import { seededRandom } from '../shared/random';
import { ensureSchema } from './autoMigrate';
import { activeBrainrots } from './catalog';
import { usePool, type PoolLike, type Queryable } from './db';
import { machinesTick } from './machines';
import { handle } from './router';
import { useImageStore } from './storage';
import { useBotApi, useNotifier } from './telegram';

/** «Автоматы»: the pool's sum, no capsule twice, the money, the repeats and the key that reproduces the order. */
process.env.RATE_LIMIT = 'off';
process.env.PIN_CHECK = 'off';
vi.mock('./env', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./env')>();
  const OWNER_IDS: readonly number[] = [7263901569];
  return { ...actual, OWNER_IDS, isOwnerId: (id: number) => OWNER_IDS.includes(id) };
});

const TOKEN = '777000:TEST-TOKEN';
const OWNER = 7263901569;
const ALICE = 1001;
const BOB = 1002;
const POOR = 1003;
const DEMO = 1004;

let db: NetlifyDB;
let pool: pg.Pool;
let n = 0;
const rid = () => `test-request-${++n}`;

function initData(id: number) {
  const fields: Record<string, string> = { auth_date: String(Math.floor(Date.now() / 1000)), query_id: 'Q', user: JSON.stringify({ id, first_name: `u${id}`, username: `u${id}` }) };
  const check = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(TOKEN).digest();
  fields.hash = createHmac('sha256', secret).update(check).digest('hex');
  return new URLSearchParams(fields).toString();
}
async function call(as: number, method: string, url: string, body?: unknown) {
  const res = await handle(
    new Request(`http://local${url}`, { method, headers: { 'content-type': 'application/json', authorization: `tma ${initData(as)}` }, body: body === undefined ? undefined : JSON.stringify(body) }),
  );
  return { status: res.status, data: JSON.parse((await res.text()) || 'null') };
}
const ok = async (as: number, method: string, url: string, body?: unknown) => {
  const r = await call(as, method, url, body);
  if (r.status !== 200) throw new Error(`${method} ${url} -> ${r.status} ${JSON.stringify(r.data)}`);
  return r.data;
};
const machines = async (as = ALICE): Promise<MachineView[]> => (await ok(as, 'GET', '/api/machines')).machines;
const machine = async (id: string) => (await machines()).find((m) => m.id === id)!;
const pull = (as: number, m: MachineView, count = 1, requestId = rid()) => call(as, 'POST', '/api/machines/pull', { id: m.id, count, requestId, expectedPrice: m.price });
const setBalance = (id: number, coins: number) => pool.query('UPDATE users SET balance = $2 WHERE id = $1', [id, coins]);
const balance = async (id: number) => Number((await pool.query('SELECT balance FROM users WHERE id = $1', [id])).rows[0].balance);
const sha = (s: string) => createHash('sha256').update(s).digest('hex');

beforeAll(async () => {
  process.env.BOT_TOKEN = TOKEN;
  db = new NetlifyDB();
  const cs = await db.start();
  const dir = mkdtempSync(path.join(tmpdir(), 'brc-machines-'));
  const from = './netlify/database/migrations';
  for (const f of readdirSync(from)) if (!f.endsWith('_admin_snapshot.sql') && !f.endsWith('_case_mutants.sql')) copyFileSync(path.join(from, f), path.join(dir, f));
  await db.applyMigrations(dir);
  pool = new pg.Pool({ connectionString: cs, max: 1 });
  await pool.query(`ALTER TABLE users ALTER COLUMN terms_version SET DEFAULT ${TERMS_VERSION}`);
  usePool(pool as unknown as PoolLike);
  for (const key of ['case_mutants_swap', 'case_swap_garama', 'case_unmutate']) await pool.query(`INSERT INTO settings (key, value) VALUES ($1, '"tests"') ON CONFLICT DO NOTHING`, [key]);
  await pool.query('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ DEFAULT now())');
  await pool.query(`INSERT INTO _migrations (name) VALUES ('20261214100000_meme_cases_admin_snapshot.sql'), ('20261216100000_games_live.sql') ON CONFLICT DO NOTHING`);
  await ensureSchema();
  await pool.query(`UPDATE settings SET value = jsonb_set(value, '{bf,enabled}', 'false') WHERE key = 'winter'`);
  useNotifier(async () => true);
  useImageStore({ put: async () => undefined, get: async () => null });
  useBotApi(async () => true);
  for (const id of [OWNER, ALICE, BOB, POOR, DEMO]) await ok(id, 'GET', '/api/me');
  await setBalance(ALICE, 100_000);
  await setBalance(BOB, 100_000);
}, 60_000);

afterAll(async () => {
  useBotApi(null);
  usePool(null);
  await pool?.end();
  await db?.stop();
});

describe('the filling', () => {
  it('makes pools worth 84–88 % of their price, whatever the dice say', async () => {
    const catalog = (await activeBrainrots(pool as unknown as Queryable)).filter((b) => b.price > 0);
    const priceOf = new Map(catalog.map((b) => [b.id, b.price]));
    for (const [price, total] of [[15, 60], [50, 50], [150, 50], [500, 40], [75, 20]] as const) {
      for (let seed = 1; seed <= 60; seed++) {
        const prizes = composePool(price, total, catalog, seededRandom(seed * 7919 + price));
        expect(prizes, `${price} × ${total}`).not.toBeNull();
        const value = prizes!.reduce((s, p) => s + (p.brainrotId ? priceOf.get(p.brainrotId)! : p.coins) * p.total, 0);
        expect(capsulesOf(prizes!)).toBe(total);
        expect(value / (price * total)).toBeGreaterThanOrEqual(MACHINE_RTP_MIN);
        expect(value / (price * total)).toBeLessThanOrEqual(MACHINE_RTP_MAX);
        expect(prizes!.every((p) => p.total >= 1 && (p.brainrotId ? p.coins === 0 : p.coins > 0))).toBe(true);
        // Something worth pulling for, and never one prize that fills the machine.
        const values = prizes!.map((p) => (p.brainrotId ? priceOf.get(p.brainrotId)! : p.coins) / price);
        expect(values.filter((v) => v >= 1.5).length).toBeGreaterThanOrEqual(2);
        expect(Math.max(...prizes!.map((p) => p.total))).toBeLessThanOrEqual(total * 0.36);
      }
    }
  });

  it('refuses when the catalog has nothing for the price', () => {
    expect(composePool(50, 50, [], seededRandom(1))).toBeNull();
    expect(composePool(50, 50, [{ id: 'a', price: 4000 }, { id: 'b', price: 5000 }], seededRandom(1))).toBeNull();
  });

  it('the order is a shuffle: every capsule once', () => {
    const order = orderFromDigests(50, Array.from({ length: 49 }, (_, i) => sha(machineMessage('key', i))));
    expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: 50 }, (_, i) => i));
    expect(order).not.toEqual(Array.from({ length: 50 }, (_, i) => i));
  });
});

describe('the machines', () => {
  it('four starter machines fill themselves; the page gets the truth and never the key', async () => {
    const list = await machines();
    expect(list.map((m) => [m.name, m.price])).toEqual([['Мелочёвка', 15], ['Слаймохват', 50], ['Большой куш', 150], ['Золотая клешня', 500]]);
    for (const m of list) {
      expect(m.state).toBe('open');
      expect(m.left).toBe(m.total);
      expect(m.prizes.reduce((s, p) => s + p.left, 0)).toBe(m.left);
      expect(m.hash).toMatch(/^[0-9a-f]{64}$/);
      expect(m.ratio).toBeGreaterThanOrEqual(0.84);
      expect(m.ratio).toBeLessThanOrEqual(0.88);
    }
    const seeds = (await pool.query(`SELECT seed FROM machine_pools WHERE status = 'open'`)).rows.map((r) => r.seed as string);
    const seen = JSON.stringify([list, (await call(OWNER, 'GET', '/api/admin/machines')).data, (await call(ALICE, 'GET', '/api/catalog')).data.machines]);
    for (const s of seeds) expect(seen).not.toContain(s);
    // A running pool has no proof yet.
    expect((await call(ALICE, 'GET', `/api/machines/pools/${list[0]!.poolId}`)).status).toBe(404);
    const cards = (await ok(ALICE, 'GET', '/api/catalog')).machines;
    expect(cards).toHaveLength(4);
    expect(cards[0].top.length).toBeGreaterThan(0);
  });

  it('a pull pays, hands out its capsule and lowers what is left', async () => {
    const before = await machine('slime');
    const coins = await balance(ALICE);
    const r = await pull(ALICE, before, 3);
    expect(r.status).toBe(200);
    const result = r.data.result as MachinePull;
    expect(result.drops.map((d) => d.position)).toEqual([1, 2, 3]);
    expect(result.machine.left).toBe(before.left - 3);
    const won = result.drops.reduce((s, d) => s + d.coins, 0);
    expect(r.data.me.user.balance).toBeCloseTo(coins - 150 + won, 2);
    for (const d of result.drops) {
      if (!d.brainrotId) continue;
      const item = (await pool.query('SELECT user_id, brainrot_id, source FROM inventory WHERE id = $1', [d.itemId])).rows[0];
      expect([Number(item.user_id), item.brainrot_id, item.source]).toEqual([ALICE, d.brainrotId, 'machine']);
    }
    const after = await machine('slime');
    for (const [i, p] of after.prizes.entries()) {
      const got = result.drops.filter((d) => d.brainrotId === p.brainrotId && d.coins === p.coins).length;
      expect(p.left).toBe(before.prizes[i]!.left - got);
    }
    // History, wagering and LIVE read the drops like any other game's.
    const rows = (await pool.query(`SELECT stake_value, payout_value, demo FROM drops WHERE user_id = $1 AND game = 'machine'`, [ALICE])).rows;
    expect(rows).toHaveLength(3);
    expect(rows.every((x) => Number(x.stake_value) === 50 && !x.demo)).toBe(true);
  });

  it('the same request twice pays once and answers the same', async () => {
    const m = await machine('slime');
    const coins = await balance(ALICE);
    const requestId = rid();
    const first = await pull(ALICE, m, 1, requestId);
    const again = await pull(ALICE, m, 1, requestId);
    expect(again.status).toBe(200);
    expect(again.data.result.drops).toEqual(first.data.result.drops);
    expect(await balance(ALICE)).toBeCloseTo(coins - 50 + first.data.result.drops[0].coins, 2);
    expect((await machine('slime')).left).toBe(m.left - 1);
    // A lost answer is found where the cases' are.
    expect((await ok(ALICE, 'GET', `/api/case/opened/${requestId}`)).result.drops).toEqual(first.data.result.drops);
  });

  it('refuses without coins, with demo coins, at another price and for odd counts', async () => {
    const m = await machine('slime');
    await setBalance(POOR, 49.99);
    expect((await pull(POOR, m)).data.error).toBe('no_money');
    await pool.query('UPDATE users SET balance = 5000, demo_balance = 5000 WHERE id = $1', [DEMO]);
    const demo = await pull(DEMO, m);
    expect([demo.status, demo.data.error]).toEqual([400, 'demo_coins']);
    expect((await call(ALICE, 'POST', '/api/machines/pull', { id: m.id, count: 1, requestId: rid(), expectedPrice: 1 })).data.error).toBe('price_changed');
    expect((await call(ALICE, 'POST', '/api/machines/pull', { id: m.id, count: 1, requestId: rid() })).data.error).toBe('price_changed');
    expect((await pull(ALICE, m, 2)).status).toBe(400);
    expect((await pull(ALICE, m, 10)).status).toBe(400);
    expect((await call(ALICE, 'POST', '/api/machines/pull', { id: 'nope', count: 1, requestId: rid(), expectedPrice: 50 })).status).toBe(404);
    expect((await machine('slime')).left).toBe(m.left);
  });

  it('two players at once until the last capsule: nothing twice, the sums add up, the key proves the order', async () => {
    const start = await machine('slime');
    const poolId = start.poolId!;
    let answers: { data: { result?: MachinePull; error?: string } }[] = [];
    for (let guard = 0; guard < 60; guard++) {
      const batch = await Promise.all([pull(ALICE, start, 5), pull(BOB, start, 3), pull(ALICE, start, 1), pull(BOB, start, 1)]);
      answers = answers.concat(batch);
      if (batch.every((b) => b.data.error === 'machine_empty')) break;
    }
    const codes = new Set(answers.flatMap((a) => (a.data.error ? [a.data.error] : [])));
    for (const c of codes) expect(['machine_empty', 'machine_few']).toContain(c);

    const pulls = (await pool.query('SELECT * FROM machine_pulls WHERE pool_id = $1 ORDER BY position', [poolId])).rows;
    expect(pulls.map((p) => p.position)).toEqual(Array.from({ length: start.total }, (_, i) => i + 1));
    expect(new Set(pulls.map((p) => p.capsule)).size).toBe(start.total);
    const row = (await pool.query('SELECT * FROM machine_pools WHERE id = $1', [poolId])).rows[0];
    expect([row.status, row.taken, row.lefts.every((x: number) => x === 0)]).toEqual(['empty', start.total, true]);
    expect(Number(row.taken_in)).toBe(start.total * 50);
    expect(Number(row.paid_out)).toBeCloseTo(pulls.reduce((s, p) => s + Number(p.value), 0), 2);
    expect(Number(row.paid_out) / Number(row.taken_in)).toBeLessThanOrEqual(0.88);
    expect(Number(row.paid_out) / Number(row.taken_in)).toBeGreaterThanOrEqual(0.84);
    // Every brainrot handed out is its own inventory row.
    const items = (await pool.query(`SELECT count(*)::int AS n FROM inventory WHERE source = 'machine'`)).rows[0].n;
    expect(items).toBe(pulls.filter((p) => p.brainrot_id).length);

    // Empty for a moment, its key is public, and it rebuilds exactly what was handed out.
    const empty = await machine('slime');
    expect([empty.state, empty.left, empty.hash]).toEqual(['refill', 0, null]);
    expect(empty.past[0]!.id).toBe(poolId);
    const proof = (await ok(ALICE, 'GET', `/api/machines/pools/${poolId}`)) as MachineProof;
    expect(sha(proof.seed)).toBe(start.hash);
    const order = orderFromDigests(proof.total, Array.from({ length: proof.total - 1 }, (_, i) => sha(machineMessage(proof.seed, i))));
    expect(proof.pulls).toEqual(order);
    for (const p of pulls) {
      const prize = proof.prizes[prizeIndexOf(proof.prizes, order[p.position - 1]!)]!;
      expect([p.brainrot_id, Number(p.coins)]).toEqual([prize.brainrotId, prize.coins]);
    }
    expect(proof.mine).toEqual(pulls.filter((p) => Number(p.user_id) === ALICE).map((p) => p.position));

    // And then new capsules come by themselves.
    await pool.query(`UPDATE machine_pools SET finished_at = now() - interval '1 minute' WHERE id = $1`, [poolId]);
    await machinesTick();
    const next = await machine('slime');
    expect([next.state, next.no, next.left]).toEqual(['open', start.no + 1, next.total]);
    expect(next.hash).not.toBe(start.hash);
  }, 30_000);

  it('closes a pool whose prices an admin lifted — without taking coins', async () => {
    const m = await machine('jackpot');
    const dear = m.prizes.find((p) => p.brainrotId)!;
    const old = (await pool.query('SELECT price FROM brainrots WHERE id = $1', [dear.brainrotId])).rows[0].price;
    await pool.query('UPDATE brainrots SET price = price * 20 WHERE id = $1', [dear.brainrotId]);
    const coins = await balance(ALICE);
    expect((await pull(ALICE, m)).data.error).toBe('machine_moved');
    expect(await balance(ALICE)).toBe(coins);
    expect((await machine('jackpot')).state).toBe('refill');
    await pool.query('UPDATE brainrots SET price = $2 WHERE id = $1', [dear.brainrotId, old]);
    await pool.query(`UPDATE machine_pools SET finished_at = now() - interval '1 minute' WHERE status <> 'open'`);
    expect((await machine('jackpot')).no).toBe(m.no + 1);
  });

  it('the rest getting dear because cheap capsules went first is no reason to stop', async () => {
    const m = await machine('penny');
    // As if every cheap capsule had gone: only the dear prizes are left.
    const lefts = m.prizes.map((_, i) => (i < 3 ? 1 : 0));
    const taken = m.total - lefts.reduce<number>((a, b) => a + b, 0);
    await pool.query('UPDATE machine_pools SET lefts = $2, taken = $3, paid_out = $4 WHERE id = $1', [m.poolId, lefts, taken, 300]);
    await machinesTick();
    expect((await machine('penny')).poolId).toBe(m.poolId);
  });
});

describe('owners', () => {
  it('only owners see and change the machines; price and size wait for the next filling', async () => {
    expect((await call(ALICE, 'GET', '/api/admin/machines')).status).toBe(403);
    await pool.query('INSERT INTO admins (user_id, added_by) VALUES ($1, $2) ON CONFLICT DO NOTHING', [BOB, OWNER]);
    expect((await call(BOB, 'GET', '/api/admin/machines')).status).toBe(403);
    expect((await call(BOB, 'POST', '/api/admin/machines/gold/refill', {})).status).toBe(403);

    const gold = await machine('gold');
    await ok(OWNER, 'POST', '/api/admin/machines/gold', { name: 'Клешня', tone: 'grape', price: 400, capsules: 30 });
    const same = await machine('gold');
    expect([same.name, same.tone, same.price, same.total, same.poolId]).toEqual(['Клешня', 'grape', 500, 40, gold.poolId]);
    await ok(OWNER, 'POST', '/api/admin/machines/gold/refill', {});
    const next = await machine('gold');
    expect([next.price, next.total, next.left, next.no]).toEqual([400, 30, 30, gold.no + 1]);
    expect(next.past[0]!.id).toBe(gold.poolId);

    expect((await call(OWNER, 'POST', '/api/admin/machines/gold', { capsules: 500 })).status).toBe(400);
    expect((await call(OWNER, 'POST', '/api/admin/machines/gold', { price: 50_000 })).status).toBe(200);
    expect((await call(OWNER, 'POST', '/api/admin/machines/gold/refill', {})).data.error).toBe('machine_unfillable');
    expect((await machine('gold')).poolId).toBe(next.poolId);

    await ok(OWNER, 'POST', '/api/admin/machines/gold', { enabled: false });
    expect(await machine('gold')).toBeUndefined();
    expect((await pull(ALICE, next)).data.error).toBe('machine_off');
    const stats = (await ok(OWNER, 'GET', '/api/admin/machines')).find((x: { id: string }) => x.id === 'slime').stats;
    expect(stats.pulled).toBe(50);
    expect(stats.takenIn).toBe(2500);
    expect(stats.house).toBeCloseTo(2500 - stats.paidOut, 2);
  });
});
