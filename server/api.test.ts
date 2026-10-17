import { createHmac } from 'node:crypto';
import { NetlifyDB } from '@netlify/database-dev';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { usePool, type PoolLike } from './db';
import { handle } from './router';
import { useImageStore, type StoredImage } from './storage';
import { useNotifier } from './telegram';
import { currentPromo } from '../shared/promo';

const TOKEN = '777000:TEST-TOKEN';
const OWNER = 7263901569;
const OWNER2 = 5283820522;
const ALICE = 1001;
const BOB = 1002;
const CAROL = 1003;

let db: NetlifyDB;
let pool: pg.Pool;
const sent: { chatId: number; html: string }[] = [];
const images = new Map<string, StoredImage>();

function initData(id: number, username: string) {
  const fields: Record<string, string> = {
    auth_date: String(Math.floor(Date.now() / 1000)),
    query_id: 'Q',
    user: JSON.stringify({ id, first_name: username, username }),
  };
  const check = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(TOKEN).digest();
  fields.hash = createHmac('sha256', secret).update(check).digest('hex');
  return new URLSearchParams(fields).toString();
}

const NAMES: Record<number, string> = { [OWNER]: 'owner', [OWNER2]: 'owner2', [ALICE]: 'alice', [BOB]: 'bob', [CAROL]: 'carol' };

async function call(as: number | null, method: string, path: string, body?: unknown) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (as !== null) headers.authorization = `tma ${initData(as, NAMES[as] ?? `u${as}`)}`;
  const res = await handle(new Request(`http://local${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }));
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
}

const ok = async (as: number, method: string, path: string, body?: unknown) => {
  const r = await call(as, method, path, body);
  if (r.status !== 200) throw new Error(`${method} ${path} -> ${r.status} ${JSON.stringify(r.data)}`);
  return r.data;
};

/** Pins crypto.getRandomValues so the next server rolls are deterministic. */
function fixRandom(...values: number[]) {
  let i = 0;
  vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation(<T extends ArrayBufferView | null>(arr: T): T => {
    const a = arr as unknown as Uint32Array;
    for (let k = 0; k < a.length; k++) a[k] = Math.floor((values[Math.min(i++, values.length - 1)] ?? 0) * 4294967296);
    return arr;
  });
}

async function buy(as: number, brainrotId: string) {
  const r = await ok(as, 'POST', '/api/shop/buy', { brainrotId });
  return r.result.itemId as number;
}

beforeAll(async () => {
  process.env.BOT_TOKEN = TOKEN;
  db = new NetlifyDB();
  const cs = await db.start();
  await db.applyMigrations('./netlify/database/migrations');
  pool = new pg.Pool({ connectionString: cs, max: 1 });
  usePool(pool as unknown as PoolLike);
  useNotifier(async (chatId, html) => {
    sent.push({ chatId, html });
    return true;
  });
  useImageStore({ put: async (k, img) => void images.set(k, img), get: async (k) => images.get(k) ?? null });
}, 60_000);

afterAll(async () => {
  usePool(null);
  await pool?.end();
  await db?.stop();
});

afterEach(() => vi.restoreAllMocks());

describe('auth', () => {
  it('rejects missing and forged initData', async () => {
    expect((await call(null, 'GET', '/api/me')).status).toBe(401);
    const res = await handle(new Request('http://local/api/me', { headers: { authorization: `tma ${initData(ALICE, 'alice').replace('alice', 'admin')}` } }));
    expect(res.status).toBe(401);
  });

  it('creates players on first visit; owners are admins', async () => {
    const me = await ok(ALICE, 'GET', '/api/me');
    expect(me.user).toMatchObject({ id: ALICE, username: 'alice', balance: 0, isAdmin: false });
    expect(me.user.publicId).toMatch(/^[A-Z2-9]{10}$/);
    const owner = await ok(OWNER, 'GET', '/api/me');
    expect(owner.user).toMatchObject({ isAdmin: true, isOwner: true });
    await ok(BOB, 'GET', '/api/me');
    await ok(CAROL, 'GET', '/api/me');
    await ok(OWNER2, 'GET', '/api/me');
  });

  it('keeps players out of admin routes', async () => {
    expect((await call(ALICE, 'GET', '/api/admin/stats')).status).toBe(403);
  });
});

describe('economy and games', () => {
  it('demo deposit applies the auto-promo bonus once', async () => {
    const promo = currentPromo();
    await ok(ALICE, 'POST', '/api/promo', { code: promo.code.toLowerCase() });
    const r = await ok(ALICE, 'POST', '/api/deposit', { amount: 1000 });
    expect(r.result.bonus).toBe(Math.floor((1000 * promo.percent) / 100));
    expect((await call(ALICE, 'POST', '/api/promo', { code: promo.code })).status).toBe(400);
    const again = await ok(ALICE, 'POST', '/api/deposit', { amount: 1000 });
    expect(again.result.bonus).toBe(0);
    expect(again.me.user.balance).toBe(2000 + r.result.bonus);
  });

  it('upgrade at 50% wins Capitano Moby for Garama on a low roll', async () => {
    const item = await buy(ALICE, 'garama-and-madundung');
    fixRandom(0.1);
    const r = await ok(ALICE, 'POST', '/api/upgrade', { itemId: item, targetId: 'capitano-moby' });
    expect(r.result).toMatchObject({ win: true, chance: 0.5, targetId: 'capitano-moby' });
    expect(r.me.inventory.map((i: { brainrotId: string }) => i.brainrotId)).toEqual(['capitano-moby']);
    expect(r.me.user.stats.upgrades).toBe(1);
  });

  it('upgrade loses the stake on a high roll and refuses cheaper targets', async () => {
    const item = await buy(ALICE, 'garama-and-madundung');
    expect((await call(ALICE, 'POST', '/api/upgrade', { itemId: item, targetId: 'love-love-bear' })).data.error).toBe('bad_target');
    fixRandom(0.9);
    const r = await ok(ALICE, 'POST', '/api/upgrade', { itemId: item, targetId: 'capitano-moby' });
    expect(r.result.win).toBe(false);
    expect(r.me.inventory).toHaveLength(1);
    expect((await call(ALICE, 'POST', '/api/upgrade', { itemId: item, targetId: 'capitano-moby' })).data.error).toBe('no_item');
  });

  it('dice pays x2 for exactly one match', async () => {
    const item = await buy(ALICE, 'garama-and-madundung');
    // colors index = floor(r * 6): 0.0 → red, 0.5 → green
    fixRandom(0.0, 0.5, 0.5, 0.5);
    const r = await ok(ALICE, 'POST', '/api/dice', { itemId: item, color: 'red' });
    expect(r.result).toMatchObject({ faces: ['red', 'green', 'green', 'green'], matches: 1, multiplier: 2 });
    expect(r.result.payout.brainrotId).toBe('capitano-moby');
  });

  it('opens a paid case and enforces the free-case cooldown', async () => {
    const before = (await ok(ALICE, 'GET', '/api/me')).user.balance;
    const r = await ok(ALICE, 'POST', '/api/case/open', { caseId: 'noobini' });
    expect(r.me.user.balance).toBe(before - 19);
    const catalog = await ok(ALICE, 'GET', '/api/catalog');
    const noobini = catalog.cases.find((c: { id: string }) => c.id === 'noobini');
    expect(noobini.items.map((i: { brainrotId: string }) => i.brainrotId)).toContain(r.result.brainrotId);
    await ok(ALICE, 'POST', '/api/case/open', { caseId: 'free' });
    const again = await call(ALICE, 'POST', '/api/case/open', { caseId: 'free' });
    expect(again.data.error).toBe('cooldown');
    expect(again.data.nextAt).toBeGreaterThan(Date.now());
  });

  it('sells one item and then everything', async () => {
    const me = await ok(ALICE, 'GET', '/api/me');
    const first = me.inventory[0];
    const r = await ok(ALICE, 'POST', '/api/inventory/sell', { itemIds: [first.id] });
    expect(r.result.sold).toBe(1);
    const all = await ok(ALICE, 'POST', '/api/inventory/sell', { all: true });
    expect(all.me.inventory).toHaveLength(0);
    expect((await call(ALICE, 'POST', '/api/inventory/sell', { all: true })).data.error).toBe('no_item');
  });

  it('crash auto cash-out at x2 pays Capitano Moby', async () => {
    const item = await buy(ALICE, 'garama-and-madundung');
    fixRandom(0.9); // crash point 0.96 / 0.1 → 9.59 after 32-bit rounding
    const start = await ok(ALICE, 'POST', '/api/crash/start', { itemId: item, auto: 2 });
    vi.restoreAllMocks();
    await pool.query(`UPDATE crash_rounds SET started_at = now() - interval '7 seconds' WHERE id = $1`, [start.result.roundId]);
    const r = await ok(ALICE, 'POST', '/api/crash/wait', { roundId: start.result.roundId });
    expect(r.result).toMatchObject({ status: 'cashed', cashedAt: 2, crashPoint: 9.59 });
    expect(r.result.payout.brainrotId).toBe('capitano-moby');
  });

  it('crash ends a round that blows up before the auto cash-out', async () => {
    const item = await buy(ALICE, 'garama-and-madundung');
    fixRandom(0.0); // 0.96 → floored to 1.00, instant crash
    const start = await ok(ALICE, 'POST', '/api/crash/start', { itemId: item, auto: 2 });
    vi.restoreAllMocks();
    const r = await ok(ALICE, 'POST', '/api/crash/wait', { roundId: start.result.roundId });
    expect(r.result).toMatchObject({ status: 'crashed', crashPoint: 1 });
    expect(r.me.crash).toBeNull();
  });

  it('manual cash-out uses the server clock', async () => {
    const item = await buy(ALICE, 'capitano-moby');
    fixRandom(0.9);
    const start = await ok(ALICE, 'POST', '/api/crash/start', { itemId: item, auto: null });
    vi.restoreAllMocks();
    expect((await call(ALICE, 'POST', '/api/crash/start', { itemId: item, auto: null })).data.error).toBe('active_round');
    await pool.query(`UPDATE crash_rounds SET started_at = now() - interval '3 seconds' WHERE id = $1`, [start.result.roundId]);
    const r = await ok(ALICE, 'POST', '/api/crash/cashout', { roundId: start.result.roundId });
    expect(r.result.status).toBe('cashed');
    expect(r.result.cashedAt).toBeGreaterThan(1.4);
    expect(r.result.cashedAt).toBeLessThan(1.5);
  });

  it('withdraw request can be rejected back into the inventory', async () => {
    const item = await buy(ALICE, 'capitano-moby');
    expect((await call(ALICE, 'POST', '/api/inventory/withdraw', { itemId: item, robloxNick: 'bad nick!' })).status).toBe(400);
    const w = await ok(ALICE, 'POST', '/api/inventory/withdraw', { itemId: item, robloxNick: 'Alice_Rbx' });
    expect(w.me.inventory.some((i: { id: number }) => i.id === item)).toBe(false);
    const list = await ok(OWNER, 'GET', '/api/admin/withdrawals');
    expect(list[0]).toMatchObject({ robloxNick: 'Alice_Rbx', brainrotId: 'capitano-moby' });
    await ok(OWNER, 'POST', `/api/admin/withdrawals/${w.result.withdrawalId}`, { action: 'reject', note: 'тест' });
    const me = await ok(ALICE, 'GET', '/api/me');
    expect(me.inventory.some((i: { brainrotId: string }) => i.brainrotId === 'capitano-moby')).toBe(true);
  });
});

describe('admin', () => {
  it('gives coins by @username and brainrots by ID', async () => {
    sent.length = 0;
    const r = await ok(OWNER, 'POST', '/api/admin/give', { user: '@bob', type: 'coins', amount: 500 });
    expect(r.notified).toBe(true);
    await ok(OWNER, 'POST', '/api/admin/give', { user: String(BOB), type: 'brainrot', brainrotId: 'meowl', amount: 2 });
    const me = await ok(BOB, 'GET', '/api/me');
    expect(me.user.balance).toBe(500);
    expect(me.inventory.filter((i: { brainrotId: string }) => i.brainrotId === 'meowl')).toHaveLength(2);
    expect(sent.map((s) => s.chatId)).toEqual([BOB, BOB]);
  });

  it('bans with a bot message and lifts the ban', async () => {
    sent.length = 0;
    const r = await ok(OWNER, 'POST', '/api/admin/punish', { user: '@carol', kind: 'ban', amount: 3, unit: 'day', reason: 'спам' });
    expect(sent[0]?.html).toContain('заблокирован');
    const banned = await call(CAROL, 'GET', '/api/me');
    expect(banned.status).toBe(403);
    expect(banned.data).toMatchObject({ error: 'banned', reason: 'спам' });
    expect(banned.data.until).toBeGreaterThan(Date.now() + 2.9 * 86400_000);
    const list = await ok(OWNER, 'GET', '/api/admin/punishments');
    expect(list[0]).toMatchObject({ kind: 'ban', active: true });
    await ok(OWNER, 'POST', `/api/admin/punishments/${r.id}/revoke`);
    expect((await call(CAROL, 'GET', '/api/me')).status).toBe(200);
  });

  it('freezes players into spectators', async () => {
    const r = await ok(OWNER, 'POST', '/api/admin/punish', { user: String(BOB), kind: 'freeze', amount: 1, unit: 'month' });
    const me = await ok(BOB, 'GET', '/api/me');
    expect(me.user.frozen).toMatchObject({ id: r.id });
    expect((await call(BOB, 'POST', '/api/case/open', { caseId: 'noobini' })).data.error).toBe('frozen');
    expect((await call(BOB, 'POST', '/api/inventory/sell', { all: true })).data.error).toBe('frozen');
    await ok(OWNER, 'POST', `/api/admin/punishments/${r.id}/revoke`);
    await ok(BOB, 'POST', '/api/case/open', { caseId: 'noobini' });
  });

  it('nobody can punish an owner, and only owners can punish admins', async () => {
    expect((await call(OWNER, 'POST', '/api/admin/punish', { user: String(OWNER2), kind: 'ban', unit: 'forever' })).status).toBe(403);
    await ok(OWNER, 'POST', '/api/admin/admins', { user: '@carol' });
    expect((await call(CAROL, 'POST', '/api/admin/punish', { user: String(OWNER), kind: 'ban', unit: 'forever' })).status).toBe(403);
    expect((await call(CAROL, 'POST', '/api/admin/admins', { user: '@bob' })).status).toBe(403);
    await ok(CAROL, 'GET', '/api/admin/stats');
    await ok(OWNER, 'DELETE', `/api/admin/admins/${CAROL}`);
    expect((await call(CAROL, 'GET', '/api/admin/stats')).status).toBe(403);
    expect((await call(OWNER, 'DELETE', `/api/admin/admins/${OWNER2}`)).status).toBe(403);
  });

  it('maintenance closes the app for players only', async () => {
    await ok(OWNER, 'POST', '/api/admin/settings', { maintenance: { enabled: true, message: 'Обновляем кейсы' } });
    const r = await call(ALICE, 'GET', '/api/me');
    expect(r.status).toBe(503);
    expect(r.data.message).toBe('Обновляем кейсы');
    expect((await ok(OWNER, 'GET', '/api/me')).maintenance.enabled).toBe(true);
    await ok(OWNER, 'POST', '/api/admin/settings', { maintenance: { enabled: false, message: '' } });
    expect((await call(ALICE, 'GET', '/api/me')).status).toBe(200);
  });

  it('promo codes: any language, spaces, limited activations', async () => {
    const created = await ok(OWNER, 'POST', '/api/admin/promos', { code: 'Летний Бонус', maxUses: 1, rewardType: 'coins', amount: 300 });
    expect((await call(OWNER, 'POST', '/api/admin/promos', { code: 'летний  бонус', maxUses: 1, rewardType: 'coins', amount: 1 })).status).toBe(409);
    const before = (await ok(BOB, 'GET', '/api/me')).user.balance;
    const r = await ok(BOB, 'POST', '/api/promo', { code: '  летний   бонус ' });
    expect(r.me.user.balance).toBe(before + 300);
    expect((await call(ALICE, 'POST', '/api/promo', { code: 'Летний Бонус' })).data.error).toBe('promo_exhausted');
    const list = await ok(OWNER, 'GET', '/api/admin/promos');
    expect(list.codes[0]).toMatchObject({ code: 'Летний Бонус', uses: 1, maxUses: 1 });
    await ok(OWNER, 'POST', '/api/admin/promos', { code: 'Brain Drop', maxUses: 5, rewardType: 'brainrot', brainrotId: 'meowl', amount: 1 });
    const br = await ok(ALICE, 'POST', '/api/promo', { code: 'brain drop' });
    expect(br.result).toMatchObject({ type: 'brainrot', brainrotId: 'meowl' });
    await ok(OWNER, 'DELETE', `/api/admin/promos/${created.id}`);
    expect((await ok(OWNER, 'GET', '/api/admin/promos')).codes).toHaveLength(1);
  });

  it('catalog edits apply everywhere; new brainrots use uploaded images', async () => {
    await ok(OWNER, 'PATCH', '/api/admin/brainrots/capitano-moby', { price: 120, name: 'Capitano Moby X' });
    const cat = await ok(ALICE, 'GET', '/api/catalog');
    expect(cat.brainrots.find((b: { id: string }) => b.id === 'capitano-moby')).toMatchObject({ price: 120, name: 'Capitano Moby X' });
    const png = Buffer.from('89504e470d0a1a0a0000000d4948445200000001000000010806000000', 'hex').toString('base64');
    expect((await call(OWNER, 'POST', '/api/admin/upload', { dataUrl: 'data:image/svg+xml;base64,PHN2Zz4=' })).status).toBe(400);
    const { url } = await ok(OWNER, 'POST', '/api/admin/upload', { dataUrl: `data:image/png;base64,${png}` });
    expect(url).toMatch(/^\/api\/img\/[a-f0-9]{24}$/);
    const img = await handle(new Request(`http://local${url}`));
    expect(img.headers.get('content-type')).toBe('image/png');
    const created = await ok(OWNER, 'POST', '/api/admin/brainrots', { name: 'Gg Brainx Hero', price: 777, image: url });
    await ok(OWNER, 'PATCH', `/api/admin/brainrots/${created.id}`, { status: 'hidden' });
    expect((await call(ALICE, 'POST', '/api/shop/buy', { brainrotId: created.id })).data.error).toBe('unavailable');
    await ok(OWNER, 'DELETE', `/api/admin/brainrots/${created.id}`);
    expect((await ok(OWNER, 'GET', '/api/admin/brainrots')).some((b: { id: string }) => b.id === created.id)).toBe(false);
  });

  it('titles can be created, granted and revoked', async () => {
    const t = await ok(OWNER, 'POST', '/api/admin/titles', { name: 'Герой', description: 'За тесты', icon: '/brainrots/meowl.webp', color: '#ffcc00' });
    await ok(OWNER, 'POST', `/api/admin/titles/${t.id}/grant`, { user: '@alice' });
    expect((await call(OWNER, 'POST', `/api/admin/titles/${t.id}/grant`, { user: '@alice' })).data.error).toBe('exists');
    const me = await ok(ALICE, 'GET', '/api/me');
    expect(me.user.titles[0]).toMatchObject({ name: 'Герой', holders: 1, color: '#ffcc00' });
    await ok(OWNER, 'POST', `/api/admin/titles/${t.id}/revoke`, { userId: ALICE });
    expect((await ok(ALICE, 'GET', '/api/me')).user.titles).toHaveLength(0);
  });

  it('media partners get a platform badge', async () => {
    await ok(OWNER, 'POST', '/api/admin/media', { user: '@alice', platform: 'youtube' });
    expect((await ok(ALICE, 'GET', '/api/me')).user.media).toBe('youtube');
    await ok(OWNER, 'DELETE', `/api/admin/media/${ALICE}`);
    expect((await ok(ALICE, 'GET', '/api/me')).user.media).toBeNull();
  });

  it('case editor replaces items and the log records admin actions', async () => {
    await ok(OWNER, 'PATCH', '/api/admin/cases/noobini', { price: 25, items: [{ brainrotId: 'love-love-bear', weight: 10 }, { brainrotId: 'meowl', weight: 1 }] });
    const cat = await ok(ALICE, 'GET', '/api/catalog');
    const c = cat.cases.find((x: { id: string }) => x.id === 'noobini');
    expect(c.price).toBe(25);
    expect(c.items).toHaveLength(2);
    const logs = await ok(OWNER, 'GET', '/api/admin/logs');
    expect(logs[0]).toMatchObject({ action: 'case_update', admin: '@owner' });
    const stats = await ok(OWNER, 'GET', '/api/admin/stats');
    expect(stats.users).toBe(5);
  });
});
