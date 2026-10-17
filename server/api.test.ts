import { createHmac } from 'node:crypto';
import { NetlifyDB } from '@netlify/database-dev';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { usePool, type PoolLike } from './db';
import { handle } from './router';
import { useImageStore, type StoredImage } from './storage';
import { useBotApi, useNotifier } from './telegram';
import { currentPromo } from '../shared/promo';

const TOKEN = '777000:TEST-TOKEN';
const OWNER = 7263901569;
const OWNER2 = 5283820522;
const ALICE = 1001;
const BOB = 1002;
const CAROL = 1003;
const DAVE = 1004;
const EVE = 1005;
const FRANK = 1006;
const WEBHOOK_SECRET = createHmac('sha256', TOKEN).update('ggbrainx-webhook').digest('hex');

let db: NetlifyDB;
let pool: pg.Pool;
const sent: { chatId: number; html: string }[] = [];
/** Every Bot API call the server made (sendMessage, editMessageText, createInvoiceLink…). */
const botCalls: { method: string; params: Record<string, unknown> }[] = [];
let messageId = 0;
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

const NAMES: Record<number, string> = { [OWNER]: 'owner', [OWNER2]: 'owner2', [ALICE]: 'alice', [BOB]: 'bob', [CAROL]: 'carol', [DAVE]: 'dave' };

async function call(as: number | null, method: string, path: string, body?: unknown) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (as !== null) headers.authorization = `tma ${initData(as, NAMES[as] ?? `u${as}`)}`;
  const res = await handle(new Request(`http://local${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }));
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
}

async function hook(update: unknown, secret: string | null = WEBHOOK_SECRET) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (secret !== null) headers['x-telegram-bot-api-secret-token'] = secret;
  const res = await handle(new Request('http://local/api/telegram/webhook', { method: 'POST', headers, body: JSON.stringify(update) }));
  const text = await res.text();
  return { status: res.status, data: res.headers.get('content-type')?.includes('json') ? JSON.parse(text) : text };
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
  useBotApi(async (method, params) => {
    botCalls.push({ method, params });
    if (method === 'createInvoiceLink') return `https://t.me/$invoice${botCalls.length}`;
    if (method === 'sendMessage') return { message_id: ++messageId };
    return true;
  });
}, 60_000);

afterAll(async () => {
  useBotApi(null);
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

  it('upgrade at 50% wins Burguro and Fryuro (90) for Garama (45) on a low roll', async () => {
    const item = await buy(ALICE, 'garama-and-madundung');
    fixRandom(0.1);
    const r = await ok(ALICE, 'POST', '/api/upgrade', { itemId: item, targetId: 'burguro-and-fryuro' });
    expect(r.result).toMatchObject({ win: true, chance: 0.5, targetId: 'burguro-and-fryuro' });
    expect(r.me.inventory.map((i: { brainrotId: string }) => i.brainrotId)).toEqual(['burguro-and-fryuro']);
    expect(r.me.user.stats.upgrades).toBe(1);
  });

  it('upgrade loses the stake on a high roll and refuses cheaper targets', async () => {
    const item = await buy(ALICE, 'garama-and-madundung');
    expect((await call(ALICE, 'POST', '/api/upgrade', { itemId: item, targetId: 'fishino-clownino' })).data.error).toBe('bad_target');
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
    expect(r.result.payout.brainrotId).toBe('burguro-and-fryuro');
  });

  it('opens a paid case and enforces the free-case cooldown', async () => {
    const before = (await ok(ALICE, 'GET', '/api/me')).user.balance;
    const r = await ok(ALICE, 'POST', '/api/case/open', { caseId: 'noobini' });
    expect(r.me.user.balance).toBe(before - 32);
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

  it('crash auto cash-out at x2 pays Burguro and Fryuro', async () => {
    const item = await buy(ALICE, 'garama-and-madundung');
    fixRandom(0.9); // crash point 0.96 / 0.1 → 9.59 after 32-bit rounding
    const start = await ok(ALICE, 'POST', '/api/crash/start', { itemId: item, auto: 2 });
    vi.restoreAllMocks();
    await pool.query(`UPDATE crash_rounds SET started_at = now() - interval '7 seconds' WHERE id = $1`, [start.result.roundId]);
    const r = await ok(ALICE, 'POST', '/api/crash/wait', { roundId: start.result.roundId });
    expect(r.result).toMatchObject({ status: 'cashed', cashedAt: 2, crashPoint: 9.59 });
    expect(r.result.payout.brainrotId).toBe('burguro-and-fryuro');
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

describe('telegram stars', () => {
  const invoices = { at: (i: number) => botCalls.filter((c) => c.method === 'createInvoiceLink').map((c) => c.params).at(i) };
  const checkout = (from: number, payload: string, amount: number, id = 'pcq') =>
    hook({ update_id: 1, pre_checkout_query: { id, from: { id: from, first_name: 'x' }, currency: 'XTR', total_amount: amount, invoice_payload: payload } });
  const paid = (from: number, payload: string, amount: number, charge: string) =>
    hook({
      update_id: 2,
      message: {
        message_id: 1,
        from: { id: from, first_name: 'x' },
        chat: { id: from, type: 'private' },
        successful_payment: { currency: 'XTR', total_amount: amount, invoice_payload: payload, telegram_payment_charge_id: charge, provider_payment_charge_id: '' },
      },
    });
  const say = (from: number, text: string) => hook({ update_id: 3, message: { message_id: 2, from: { id: from, first_name: 'dave' }, chat: { id: from, type: 'private' }, text } });

  it('rejects webhook calls without the secret', async () => {
    expect((await hook({ update_id: 9 }, null)).status).toBe(403);
    expect((await hook({ update_id: 9 }, 'nope')).status).toBe(403);
    expect((await hook({ update_id: 9 })).data).toEqual({});
  });

  it('invoice → checkout → payment credits coins and the promo bonus exactly once', async () => {
    const promo = currentPromo();
    const before = (await ok(DAVE, 'GET', '/api/me')).user.balance;
    expect((await call(DAVE, 'POST', '/api/stars/invoice', { stars: 5 })).status).toBe(400);
    expect((await call(DAVE, 'POST', '/api/stars/invoice', { stars: 100, promo: 'NOT-A-CODE' })).data.error).toBe('promo_invalid');

    const inv = await ok(DAVE, 'POST', '/api/stars/invoice', { stars: 100, promo: ` ${promo.code.toLowerCase()} ` });
    const bonus = Math.floor((135 * promo.percent) / 100);
    expect(inv).toMatchObject({ stars: 100, coins: 135, bonus, percent: promo.percent, link: expect.stringContaining('t.me') });
    const sentInvoice = invoices.at(-1)!;
    expect(sentInvoice).toMatchObject({ currency: 'XTR', provider_token: '', payload: `stars:${inv.orderId}`, prices: [{ amount: 100 }] });
    expect(String(sentInvoice.title).length).toBeLessThanOrEqual(32);
    const payload = `stars:${inv.orderId}`;

    expect((await call(BOB, 'GET', `/api/stars/orders/${inv.orderId}`)).status).toBe(404);
    expect((await checkout(BOB, payload, 100)).data).toMatchObject({ method: 'answerPreCheckoutQuery', ok: false });
    expect((await checkout(DAVE, payload, 99)).data).toMatchObject({ ok: false });
    expect((await checkout(DAVE, 'stars:999999', 100)).data).toMatchObject({ ok: false });
    expect((await checkout(DAVE, payload, 100)).data).toEqual({ method: 'answerPreCheckoutQuery', pre_checkout_query_id: 'pcq', ok: true });
    expect((await ok(DAVE, 'GET', `/api/stars/orders/${inv.orderId}`)).status).toBe('pending');

    const r = await paid(DAVE, payload, 100, 'charge-1');
    expect(r.data).toMatchObject({ method: 'sendMessage', chat_id: DAVE, reply_markup: { inline_keyboard: [[{ web_app: { url: 'http://local/' } }]] } });
    expect(r.data.text).toContain(`${135 + bonus} B`);
    const me = await ok(DAVE, 'GET', '/api/me');
    expect(me.user.balance).toBe(before + 135 + bonus);
    expect(me.promo.bonus).toMatchObject({ status: 'used' });

    expect((await paid(DAVE, payload, 100, 'charge-1')).data).toEqual({});
    expect((await ok(DAVE, 'GET', '/api/me')).user.balance).toBe(before + 135 + bonus);
    expect((await checkout(DAVE, payload, 100, 'pcq2')).data).toMatchObject({ ok: false, error_message: expect.stringContaining('оплачен') });
    expect(await ok(DAVE, 'GET', `/api/stars/orders/${inv.orderId}`)).toMatchObject({ status: 'paid', coins: 135, bonus });
    expect((await call(DAVE, 'POST', '/api/stars/invoice', { stars: 100, promo: promo.code })).data.error).toBe('promo_used');
  });

  it('admins set the rate and see payments', async () => {
    expect((await call(OWNER, 'POST', '/api/admin/settings', { starRate: 1.234 })).status).toBe(400);
    expect((await call(ALICE, 'GET', '/api/admin/payments')).status).toBe(403);
    await ok(OWNER, 'POST', '/api/admin/settings', { starRate: 2 });
    expect((await ok(DAVE, 'GET', '/api/me')).starRate).toBe(2);
    expect(await ok(DAVE, 'POST', '/api/stars/invoice', { stars: 50 })).toMatchObject({ coins: 100, bonus: 0 });
    await ok(OWNER, 'POST', '/api/admin/settings', { starRate: 1.35 });
    const list = await ok(OWNER, 'GET', '/api/admin/payments');
    expect(list.totals).toMatchObject({ stars: 100, count: 1 });
    expect(list.payments[0]).toMatchObject({ userId: DAVE, stars: 100, user: '@dave' });
    expect((await ok(OWNER, 'GET', '/api/admin/stats')).stars).toBe(100);
  });

  it('bot answers /start, /terms and forwards /paysupport to owners once per 10 minutes', async () => {
    expect((await say(DAVE, '/start')).data).toMatchObject({ method: 'sendMessage', chat_id: DAVE, reply_markup: { inline_keyboard: [[{ text: '🎮 Играть' }]] } });
    expect((await say(DAVE, '/terms@ggbrainx_bot')).data.text).toContain('Условия');
    expect((await say(DAVE, '/paysupport')).data.text).toContain('Опиши проблему');
    sent.length = 0;
    expect((await say(DAVE, '/paysupport монеты не пришли')).data.text).toContain('Передали');
    expect(sent.filter((m) => m.html.includes('монеты не пришли')).map((m) => m.chatId).sort()).toEqual([OWNER2, OWNER].sort());
    expect((await say(DAVE, '/paysupport ещё раз')).data.text).toContain('уже получили');
    expect((await say(DAVE, 'привет')).data).toEqual({});
  });
});

describe('public profiles', () => {
  it('top drop links to the player, whose profile hides the balance', async () => {
    const cat = await ok(BOB, 'GET', '/api/catalog');
    expect(cat.topDrop.playerId).toMatch(/^[A-Z2-9]{10}$/);
    const p = await ok(BOB, 'GET', `/api/players/${cat.topDrop.playerId}`);
    expect(p).toMatchObject({ publicId: cat.topDrop.playerId, stats: expect.any(Object), inventory: expect.any(Array) });
    expect(p).not.toHaveProperty('balance');
    expect(p).not.toHaveProperty('id');
    expect((await call(BOB, 'GET', '/api/players/NOPE')).status).toBe(404);
    expect((await call(BOB, 'GET', '/api/players/ZZZZZZZZZZ')).status).toBe(404);
  });
});

describe('kopecks', () => {
  it('keeps two decimals through buy, sell and admin prices', async () => {
    await ok(OWNER, 'POST', '/api/admin/give', { user: '@dave', type: 'coins', amount: '500,5' });
    const before = (await ok(DAVE, 'GET', '/api/me')).user.balance;
    const item = await buy(DAVE, 'guest-666');
    expect((await ok(DAVE, 'GET', '/api/me')).user.balance).toBeCloseTo(before - 188.1, 2);
    const sold = await ok(DAVE, 'POST', '/api/inventory/sell', { itemIds: [item] });
    expect(sold.result.coins).toBe(188.1);
    expect(sold.me.user.balance).toBe(before);
    expect((await call(OWNER, 'PATCH', '/api/admin/brainrots/guest-666', { price: '1,234' })).status).toBe(400);
    await ok(OWNER, 'PATCH', '/api/admin/brainrots/guest-666', { price: '199,99' });
    const cat = await ok(DAVE, 'GET', '/api/catalog');
    expect(cat.brainrots.find((b: { id: string }) => b.id === 'guest-666').price).toBe(199.99);
  });
});

const tap = (from: number, data: string) => hook({ update_id: 10, callback_query: { id: `cb${Date.now()}`, from: { id: from, first_name: 'x' }, data } });
const lastCall = (method: string, chatId?: number) => [...botCalls].reverse().find((c) => c.method === method && (chatId === undefined || c.params.chat_id === chatId));

describe('cases follow prices', () => {
  it('chances come from prices, average 88% and react to catalog edits', async () => {
    const cat = await ok(EVE, 'GET', '/api/catalog');
    const moon = cat.cases.find((c: { id: string }) => c.id === 'moon');
    const priceOf = (id: string) => cat.brainrots.find((b: { id: string }) => b.id === id).price;
    const sum = moon.items.reduce((s: number, i: { weight: number }) => s + i.weight, 0);
    expect(sum).toBeCloseTo(1, 9);
    expect(moon.items.reduce((s: number, i: { brainrotId: string; weight: number }) => s + priceOf(i.brainrotId) * i.weight, 0)).toBeCloseTo(99 * 0.88, 1);
    const top = [...moon.items].sort((a: { brainrotId: string }, b: { brainrotId: string }) => priceOf(b.brainrotId) - priceOf(a.brainrotId))[0];
    await ok(OWNER, 'PATCH', `/api/admin/brainrots/${top.brainrotId}`, { price: priceOf(top.brainrotId) * 3 });
    const after = (await ok(EVE, 'GET', '/api/catalog')).cases.find((c: { id: string }) => c.id === 'moon');
    expect(after.items.find((i: { brainrotId: string }) => i.brainrotId === top.brainrotId).weight).toBeLessThan(top.weight);
    expect(moon.mystery).toBe(false);
    expect(cat.cases.find((c: { id: string }) => c.id === 'mystery').mystery).toBe(true);
  });

  it('x2 luck doubles the odds of profitable drops while it runs', async () => {
    const profitShare = (k: { price: number; items: { brainrotId: string; weight: number }[] }, prices: Map<string, number>) =>
      k.items.reduce((s, i) => s + (prices.get(i.brainrotId)! > k.price ? i.weight : 0), 0);
    const read = async () => {
      const cat = await ok(EVE, 'GET', '/api/catalog');
      const prices = new Map<string, number>(cat.brainrots.map((b: { id: string; price: number }) => [b.id, b.price]));
      return profitShare(cat.cases.find((c: { id: string }) => c.id === 'lavaka'), prices);
    };
    const base = await read();
    await ok(OWNER, 'POST', '/api/admin/settings', { luck: { minutes: 30 } });
    expect((await ok(EVE, 'GET', '/api/me')).luckUntil).toBeGreaterThan(Date.now() + 29 * 60_000);
    const lucky = await read();
    expect(lucky / (1 - lucky) / (base / (1 - base))).toBeCloseTo(2, 4);
    await ok(OWNER, 'POST', '/api/admin/settings', { luck: { minutes: 0 } });
    expect((await ok(EVE, 'GET', '/api/me')).luckUntil).toBeNull();
  });

  it('admins give free case openings', async () => {
    const r = await ok(OWNER, 'POST', '/api/admin/give', { user: String(EVE), type: 'case', caseId: 'og', amount: 2 });
    expect(r.given).toContain('OG');
    expect((await ok(EVE, 'GET', '/api/me')).caseKeys).toEqual({ og: 2 });
    const before = (await ok(EVE, 'GET', '/api/me')).user.balance;
    const open = await ok(EVE, 'POST', '/api/case/open', { caseId: 'og', useKey: true });
    expect(open.me.user.balance).toBe(before);
    expect(open.me.caseKeys).toEqual({ og: 1 });
    await ok(EVE, 'POST', '/api/case/open', { caseId: 'og', useKey: true });
    expect((await call(EVE, 'POST', '/api/case/open', { caseId: 'og', useKey: true })).data.error).toBe('no_key');
  });
});

describe('brainrot deposits', () => {
  let depositId = 0;

  it('validates the basket and opens one request at a time', async () => {
    expect((await call(FRANK, 'POST', '/api/item-deposits', { items: [], robloxNick: 'Frank_1' })).status).toBe(400);
    expect((await call(FRANK, 'POST', '/api/item-deposits', { items: [{ brainrotId: 'meowl', count: 11 }], robloxNick: 'Frank_1' })).status).toBe(400);
    expect((await call(FRANK, 'POST', '/api/item-deposits', { items: [{ brainrotId: 'meowl', count: 6 }, { brainrotId: 'garama-and-madundung', count: 5 }], robloxNick: 'Frank_1' })).data.error).toBe('too_many');
    expect((await call(FRANK, 'POST', '/api/item-deposits', { items: [{ brainrotId: 'meowl' }], robloxNick: 'bad nick!' })).status).toBe(400);
    botCalls.length = 0;
    const d = await ok(FRANK, 'POST', '/api/item-deposits', {
      items: [{ brainrotId: 'garama-and-madundung', count: 2 }, { brainrotId: 'guest-666' }],
      robloxNick: 'Frank_1',
    });
    depositId = d.id;
    expect(d).toMatchObject({ status: 'searching', value: 45 * 2 + 199.99, total: 45 * 2 + 199.99, robloxNick: 'Frank_1' });
    const toAdmins = botCalls.filter((c) => c.method === 'sendMessage' && String(c.params.text).includes(`#${d.id}`));
    expect(toAdmins.map((c) => c.params.chat_id).sort()).toEqual([OWNER, OWNER2].sort());
    const keyboard = JSON.stringify(toAdmins[0]!.params.reply_markup);
    expect(keyboard).toContain(`d:${d.id}:c`);
    expect(keyboard).toContain(`d:${d.id}:n`);
    expect((await call(FRANK, 'POST', '/api/item-deposits', { items: [{ brainrotId: 'meowl' }], robloxNick: 'Frank_1' })).data.error).toBe('already_open');
  });

  it('only admins can press the buttons', async () => {
    expect((await tap(FRANK, `d:${depositId}:c`)).data).toMatchObject({ method: 'answerCallbackQuery', show_alert: true });
    expect((await ok(FRANK, 'GET', '/api/item-deposits/current')).status).toBe('searching');
  });

  it('a new bot nick sent as a reply is saved and shown to the player with a 5 minute timer', async () => {
    expect((await tap(OWNER, `d:${depositId}:n`)).data.method).toBe('answerCallbackQuery');
    const prompt = lastCall('sendMessage', OWNER)!;
    expect(prompt.params.reply_markup).toMatchObject({ force_reply: true });
    const r = await hook({
      update_id: 11,
      message: { message_id: 5, from: { id: OWNER, first_name: 'o' }, chat: { id: OWNER, type: 'private' }, text: 'GG_TradeBot', reply_to_message: { text: prompt.params.text } },
    });
    expect(r.data.text).toContain('GG_TradeBot');
    const cur = await ok(FRANK, 'GET', '/api/item-deposits/current');
    expect(cur).toMatchObject({ status: 'trading', botNick: 'GG_TradeBot' });
    expect(cur.deadline - Date.now()).toBeGreaterThan(4.5 * 60_000);
    expect(String(lastCall('sendMessage', FRANK)!.params.text)).toContain('Твоя очередь');
    expect((await ok(OWNER, 'GET', '/api/admin/settings')).tradeBots).toEqual(['GG_TradeBot']);
    expect(botCalls.some((c) => c.method === 'editMessageText' && String(c.params.text).includes('GG_TradeBot'))).toBe(true);
  });

  it('an overdue trade expires, then an admin can still credit it', async () => {
    await pool.query(`UPDATE item_deposits SET trade_deadline = now() - interval '1 second' WHERE id = $1`, [depositId]);
    expect((await ok(FRANK, 'GET', '/api/item-deposits/current')).status).toBe('expired');
    expect(sent.some((m) => m.chatId === FRANK && m.html.includes('вышло'))).toBe(true);
    const before = (await ok(FRANK, 'GET', '/api/me')).user.balance;
    expect((await tap(OWNER2, `d:${depositId}:c`)).data).toMatchObject({ text: 'Зачислено' });
    const after = await ok(FRANK, 'GET', '/api/me');
    expect(after.user.balance).toBeCloseTo(before + 45 * 2 + 199.99, 2);
    expect((await ok(FRANK, 'GET', '/api/item-deposits/current')).status).toBe('credited');
    expect((await tap(OWNER, `d:${depositId}:r`)).data).toMatchObject({ show_alert: true });
  });

  it('saved bots appear as buttons; reject and cancel close requests', async () => {
    const d = await ok(FRANK, 'POST', '/api/item-deposits', { items: [{ brainrotId: 'meowl' }], robloxNick: 'Frank_1' });
    const msg = botCalls.find((c) => c.method === 'sendMessage' && String(c.params.text).includes(`#${d.id}`) && c.params.chat_id === OWNER)!;
    expect(JSON.stringify(msg.params.reply_markup)).toContain(`d:${d.id}:b:GG_TradeBot`);
    await tap(OWNER, `d:${d.id}:r`);
    expect((await ok(FRANK, 'GET', '/api/item-deposits/current')).status).toBe('rejected');
    const d2 = await ok(FRANK, 'POST', '/api/item-deposits', { items: [{ brainrotId: 'meowl' }], robloxNick: 'Frank_1' });
    await ok(FRANK, 'POST', `/api/item-deposits/${d2.id}/cancel`);
    expect((await ok(FRANK, 'GET', '/api/item-deposits/current')).status).toBe('cancelled');
    const list = await ok(OWNER, 'GET', '/api/admin/item-deposits?status=closed');
    expect(list.map((x: { id: number }) => x.id)).toEqual(expect.arrayContaining([d.id, d2.id, depositId]));
  });
});

describe('battles', () => {
  it('creator pays, joiner pays, the pricier drop takes both', async () => {
    await ok(OWNER, 'POST', '/api/admin/give', { user: String(EVE), type: 'coins', amount: 1000 });
    await ok(OWNER, 'POST', '/api/admin/give', { user: String(FRANK), type: 'coins', amount: 1000 });
    expect((await call(EVE, 'POST', '/api/battles', { caseId: 'free' })).data.error).toBe('free_case');
    const eve0 = (await ok(EVE, 'GET', '/api/me')).user.balance;
    const created = await ok(EVE, 'POST', '/api/battles', { caseId: 'lavaka' });
    expect(created.me.user.balance).toBeCloseTo(eve0 - 149, 2);
    expect(created.result).toMatchObject({ status: 'waiting', you: 'creator', opponent: null });
    const list = await ok(FRANK, 'GET', '/api/battles');
    expect(list.waiting.map((b: { id: number }) => b.id)).toContain(created.result.id);
    expect((await call(EVE, 'POST', `/api/battles/${created.result.id}/join`)).data.error).toBe('own_battle');

    fixRandom(0.0, 0.999999);
    const joined = await ok(FRANK, 'POST', `/api/battles/${created.result.id}/join`);
    vi.restoreAllMocks();
    const b = joined.result;
    expect(b).toMatchObject({ status: 'finished', you: 'opponent', winner: 'opponent' });
    expect(b.rounds).toHaveLength(1);
    const won = joined.me.inventory.map((i: { brainrotId: string }) => i.brainrotId);
    expect(won).toEqual(expect.arrayContaining([b.rounds[0].creator, b.rounds[0].opponent]));
    expect((await call(FRANK, 'POST', `/api/battles/${b.id}/join`)).data.error).toBe('taken');
    expect(String(lastCall('sendMessage', EVE)!.params.text)).toContain('зашёл в твой батл');
  });

  it('a tie rerolls until someone wins', async () => {
    const created = await ok(EVE, 'POST', '/api/battles', { caseId: 'lavaka' });
    fixRandom(0.0, 0.0, 0.0, 0.999999);
    const joined = await ok(FRANK, 'POST', `/api/battles/${created.result.id}/join`);
    vi.restoreAllMocks();
    expect(joined.result.rounds).toHaveLength(2);
    expect(joined.result.winner).toBe('opponent');
  });

  it('cancel refunds; nobody joining in 5 minutes opens the case for the creator', async () => {
    const before = (await ok(EVE, 'GET', '/api/me')).user.balance;
    const a = await ok(EVE, 'POST', '/api/battles', { caseId: 'lavaka' });
    await ok(EVE, 'POST', `/api/battles/${a.result.id}/cancel`);
    expect((await ok(EVE, 'GET', '/api/me')).user.balance).toBeCloseTo(before, 2);
    const s = await ok(EVE, 'POST', '/api/battles', { caseId: 'lavaka' });
    const items = s.me.inventory.length;
    await pool.query(`UPDATE battles SET created_at = now() - interval '6 minutes' WHERE id = $1`, [s.result.id]);
    const { runTick } = await import('./tick');
    expect((await runTick()).soloBattles).toBe(1);
    const solo = await ok(EVE, 'GET', `/api/battles/${s.result.id}`);
    expect(solo).toMatchObject({ status: 'solo', winner: 'creator' });
    expect((await ok(EVE, 'GET', '/api/me')).inventory).toHaveLength(items + 1);
  });
});
