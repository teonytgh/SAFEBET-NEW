import { createHash, randomBytes } from 'node:crypto';
import {
  MACHINE_COUNTS,
  MACHINE_REFILL_MS,
  MACHINE_TONES,
  MAX_MACHINE_CAPSULES,
  MAX_MACHINE_PRICE,
  MIN_MACHINE_CAPSULES,
  MIN_MACHINE_PRICE,
  composePool,
  machineMessage,
  orderFromDigests,
  prizeIndexOf,
  type MachineCard,
  type MachineDrop,
  type MachinePastPool,
  type MachinePrize,
  type MachineProof,
  type MachinePull,
  type MachineTone,
  type MachineView,
} from '../shared/machines';
import { round2 } from '../shared/money';
import { secureRandom } from '../shared/random';
import { assertActive, type Viewer } from './auth';
import { activeBrainrots } from './catalog';
import { db, ms, num, one, q, tx, type Queryable } from './db';
import { addCoins, giveItems, recordDrop, spendRealCoins } from './economy';
import { bad, forbidden, notFound } from './errors';
import { broadcast } from './live';
import { int, money, oneOf, str, type Body } from './validate';

/**
 * «Автоматы» (rules and the honesty in shared/machines.ts). A pool's order comes from its key alone and is worked out again on
 * every pull; nothing that leaves this file (not even to owners) tells the key or the order of a running pool.
 */
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

/** The prize list as stored: with the catalog prices of the moment it was filled. */
interface StoredPrize extends MachinePrize {
  value: number;
}

interface MachineRow {
  id: string;
  name: string;
  tone: MachineTone;
  art: string;
  price: string;
  capsules: number;
  enabled: boolean;
  sort: number;
}

interface PoolRow {
  id: string;
  machine_id: string;
  no: number;
  price: string;
  total: number;
  prizes: StoredPrize[];
  lefts: number[];
  taken: number;
  seed: string;
  hash: string;
  value: string;
  taken_in: string;
  paid_out: string;
  status: 'open' | 'empty' | 'closed';
  finished_at: string | null;
}

const orderOf = (seed: string, total: number) =>
  orderFromDigests(
    total,
    Array.from({ length: total - 1 }, (_, i) => sha256(machineMessage(seed, i))),
  );

function viewOf(m: MachineRow, p: PoolRow | null, past: MachinePastPool[]): MachineView {
  const open = p?.status === 'open';
  return {
    id: m.id,
    name: m.name,
    tone: m.tone,
    art: m.art,
    price: open ? num(p.price) : num(m.price),
    total: open ? p.total : m.capsules,
    left: open ? p.total - p.taken : 0,
    state: open ? 'open' : 'refill',
    poolId: open ? num(p.id) : null,
    no: p?.no ?? 0,
    hash: open ? p.hash : null,
    prizes: open ? p.prizes.map((x, i) => ({ brainrotId: x.brainrotId, coins: x.coins, total: x.total, left: p.lefts[i] ?? 0 })) : [],
    ratio: open ? Math.round((num(p.value) / (num(p.price) * p.total)) * 1000) / 1000 : 0,
    past,
  };
}

// ---------- Filling ----------

/** Machines this isolate couldn't fill from today's catalog: not tried again on every read. */
const failedAt = new Map<string, number>();
const FAILED_PAUSE_MS = 60_000;

/** Fills one machine inside a transaction that holds its row. False when this catalog can't make 84–88 %. */
async function fill(c: Queryable, m: MachineRow): Promise<boolean> {
  const catalog = (await activeBrainrots(c)).filter((b) => b.price > 0);
  const price = num(m.price);
  const list = composePool(price, m.capsules, catalog, secureRandom);
  if (!list) {
    failedAt.set(m.id, Date.now());
    console.error('machines: no pool for', m.id, price, m.capsules);
    return false;
  }
  failedAt.delete(m.id);
  const priceOf = new Map(catalog.map((b) => [b.id, b.price]));
  const prizes: StoredPrize[] = list.map((p) => ({ ...p, value: p.brainrotId ? priceOf.get(p.brainrotId)! : p.coins }));
  const value = round2(prizes.reduce((s, p) => s + p.value * p.total, 0));
  const seed = randomBytes(32).toString('hex');
  await c.query(
    `INSERT INTO machine_pools (machine_id, no, price, total, prizes, lefts, seed, hash, value)
     SELECT $1, coalesce(max(no), 0) + 1, $2, $3, $4::jsonb, $5::int[], $6, $7, $8 FROM machine_pools WHERE machine_id = $1`,
    [m.id, price, m.capsules, JSON.stringify(prizes), prizes.map((p) => p.total), seed, sha256(seed), value],
  );
  return true;
}

/** Switched-on machines with no pool, empty for MACHINE_REFILL_MS: filled (each once, under its row's lock). */
export async function refillMachines(now = Date.now()): Promise<number> {
  const due = await q<{ id: string }>(
    `SELECT m.id FROM machines m WHERE m.enabled AND NOT EXISTS (
       SELECT 1 FROM machine_pools p WHERE p.machine_id = m.id AND (p.status = 'open' OR p.finished_at > $1))`,
    [new Date(now - MACHINE_REFILL_MS)],
  );
  let filled = 0;
  for (const { id } of due) {
    if (now - (failedAt.get(id) ?? 0) < FAILED_PAUSE_MS) continue;
    const done = await tx(async (c) => {
      const m = (await c.query<MachineRow>('SELECT * FROM machines WHERE id = $1 AND enabled FOR UPDATE', [id])).rows[0];
      if (!m) return false;
      if ((await c.query(`SELECT 1 FROM machine_pools WHERE machine_id = $1 AND status = 'open'`, [id])).rows[0]) return false;
      return fill(c, m);
    });
    if (done) filled++;
  }
  if (filled) broadcast('machines');
  return filled;
}

/** Today's price of each brainrot of a pool (absent = taken out of the game). */
async function pricesOf(c: Queryable, prizes: readonly StoredPrize[]): Promise<Map<string, number>> {
  const ids = prizes.flatMap((p) => (p.brainrotId ? [p.brainrotId] : []));
  const { rows } = await c.query<{ id: string; price: string }>(`SELECT id, price FROM brainrots WHERE id = ANY($1) AND status <> 'deleted'`, [ids]);
  return new Map(rows.map((r) => [r.id, num(r.price)]));
}

/**
 * Did the catalog move under a running pool? Only price edits count: a pool whose rest became worth more than it costs because
 * the cheap capsules went first is the players' luck and runs on. It stops when the edits alone lifted the rest above its
 * price, or would make the whole pool lose, or a prize was deleted.
 */
function moved(p: PoolRow, priceOf: ReadonlyMap<string, number>): boolean {
  const left = p.total - p.taken;
  if (!left) return false;
  let now = 0;
  let filled = 0;
  for (const [i, x] of p.prizes.entries()) {
    const n = p.lefts[i] ?? 0;
    if (!n) continue;
    const price = x.brainrotId ? priceOf.get(x.brainrotId) : x.coins;
    if (price === undefined) return true;
    now += price * n;
    filled += x.value * n;
  }
  const cost = num(p.price) * left;
  if (now <= cost || now <= filled) return false;
  return filled <= cost || num(p.paid_out) + now > num(p.price) * p.total;
}

const close = (c: Queryable, poolId: string, status: 'empty' | 'closed') =>
  c.query(`UPDATE machine_pools SET status = $2, finished_at = now() WHERE id = $1 AND status = 'open'`, [poolId, status]);

/** The minute's job: pools whose prices moved are closed, empty machines get new capsules. */
export async function machinesTick(): Promise<{ closed: number; filled: number }> {
  const open = await q<PoolRow>(`SELECT p.* FROM machine_pools p JOIN machines m ON m.id = p.machine_id WHERE p.status = 'open' AND m.enabled`);
  let closed = 0;
  if (open.length) {
    const priceOf = await pricesOf(db, open.flatMap((p) => p.prizes));
    for (const p of open) {
      if (!moved(p, priceOf)) continue;
      // Looked at again under the lock: capsules may have gone meanwhile.
      closed += await tx(async (c) => {
        const now = (await c.query<PoolRow>(`SELECT * FROM machine_pools WHERE id = $1 AND status = 'open' FOR UPDATE`, [p.id])).rows[0];
        if (!now || !moved(now, priceOf)) return 0;
        await close(c, now.id, 'closed');
        return 1;
      });
    }
    if (closed) broadcast('machines');
  }
  return { closed, filled: await refillMachines() };
}

// ---------- What players see ----------

const PAST_POOLS = 3;

async function readMachines(): Promise<{ views: MachineView[]; due: boolean }> {
  const [machines, pools] = await Promise.all([
    q<MachineRow>('SELECT * FROM machines WHERE enabled ORDER BY sort, id'),
    // The running pool and the last finished ones of every machine.
    q<PoolRow & { n: string }>(
      `SELECT * FROM (SELECT p.*, row_number() OVER (PARTITION BY machine_id, status = 'open' ORDER BY no DESC) AS n FROM machine_pools p) x
       WHERE n <= ${PAST_POOLS} ORDER BY machine_id, no DESC`,
    ),
  ]);
  let due = false;
  const views = machines.map((m) => {
    const own = pools.filter((p) => p.machine_id === m.id);
    const open = own.find((p) => p.status === 'open') ?? null;
    const past = own.filter((p) => p.status !== 'open');
    if (!open && Date.now() - (ms(past[0]?.finished_at) ?? 0) >= MACHINE_REFILL_MS) due = true;
    return viewOf(
      m,
      open ?? past[0] ?? null,
      past.map((p) => ({ id: num(p.id), no: p.no, hash: p.hash, seed: p.seed, price: num(p.price), total: p.total, taken: p.taken, at: ms(p.finished_at)! })),
    );
  });
  return { views, due };
}

export async function machinesState(): Promise<{ machines: MachineView[] }> {
  const first = await readMachines();
  // Nobody has to wait for the tick: whoever looks at a machine that has been empty long enough gets it filled.
  if (first.due && (await refillMachines())) return { machines: (await readMachines()).views };
  return { machines: first.views };
}

/** The running machines in short form for the catalog (home page). Empty while the tables don't exist yet. */
export async function machineCards(): Promise<MachineCard[]> {
  const rows = await q<PoolRow & { name: string }>(
    `SELECT p.*, m.name FROM machine_pools p JOIN machines m ON m.id = p.machine_id WHERE p.status = 'open' AND m.enabled ORDER BY m.sort, m.id`,
  ).catch(() => []);
  return rows.map((p) => ({
    id: p.machine_id,
    name: p.name,
    price: num(p.price),
    left: p.total - p.taken,
    total: p.total,
    top: p.prizes.flatMap((x, i) => (x.brainrotId && p.lefts[i]! > 0 ? [{ brainrotId: x.brainrotId, left: p.lefts[i]! }] : [])).slice(0, 3),
  }));
}

/** A finished pool in full: the key, the prize list and what was handed out in which order. */
export async function machineProof(v: Viewer, idParam: string): Promise<MachineProof> {
  const id = int(idParam, 'загрузка');
  const p = await one<PoolRow & { name: string }>(
    `SELECT p.*, m.name FROM machine_pools p JOIN machines m ON m.id = p.machine_id WHERE p.id = $1 AND p.status <> 'open'`,
    [id],
  );
  if (!p) throw notFound('Ключ покажем, когда капсулы в автомате закончатся');
  const pulls = await q<{ position: number; capsule: number; user_id: string }>('SELECT position, capsule, user_id FROM machine_pulls WHERE pool_id = $1 ORDER BY position', [id]);
  return {
    id,
    no: p.no,
    name: p.name,
    hash: p.hash,
    seed: p.seed,
    total: p.total,
    prizes: p.prizes.map(({ brainrotId, coins, total }) => ({ brainrotId, coins, total })),
    pulls: pulls.map((x) => x.capsule),
    mine: pulls.filter((x) => num(x.user_id) === v.id).map((x) => x.position),
  };
}

// ---------- A pull ----------

function requestIdOf(raw: unknown): string {
  const id = str(raw, 'запрос', 8, 64);
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw bad('invalid', 'Неверный запрос');
  return id;
}

/** Results are kept with the case openings' (`case_open_results`): GET /api/case/opened/:requestId finds a lost answer too. */
const storedPull = async (userId: number, requestId: string) =>
  (await one<{ result: MachinePull }>('SELECT result FROM case_open_results WHERE user_id = $1 AND request_id = $2', [userId, requestId]))?.result ?? null;

/** Takes 1 / 3 / 5 capsules for own coins. The same requestId never pays or pulls twice: it gets the first result back. */
export async function pullMachine(v: Viewer, body: Body): Promise<MachinePull> {
  assertActive(v);
  const requestId = requestIdOf(body.requestId);
  try {
    return await pullOnce(v, body, requestId);
  } catch (e) {
    const done = await storedPull(v.id, requestId);
    if (done?.machineId) return done;
    throw e;
  }
}

async function pullOnce(v: Viewer, body: Body, requestId: string): Promise<MachinePull> {
  const id = str(body.id, 'автомат', 1, 40);
  const count = int(body.count ?? 1, 'количество', 1, MACHINE_COUNTS.at(-1)!);
  if (!(MACHINE_COUNTS as readonly number[]).includes(count)) throw bad('invalid', `За раз — ${MACHINE_COUNTS.slice(0, -1).join(', ')} или ${MACHINE_COUNTS.at(-1)} капсул`);
  const expectedPrice = Number(body.expectedPrice);
  const result = await tx(async (c): Promise<MachinePull | 'moved'> => {
    const m = (await c.query<MachineRow>('SELECT * FROM machines WHERE id = $1', [id])).rows[0];
    if (!m) throw notFound('Такого автомата нет');
    if (!m.enabled) throw bad('machine_off', 'Этот автомат сейчас выключен');
    // The pool's row lock queues everybody pulling this machine: one capsule after another.
    const p = (await c.query<PoolRow>(`SELECT * FROM machine_pools WHERE machine_id = $1 AND status = 'open' FOR UPDATE`, [id])).rows[0];
    const left = p ? p.total - p.taken : 0;
    if (!p || !left) throw bad('machine_empty', 'Капсулы закончились — засыпаем новые');
    const price = num(p.price);
    if (!(Math.abs(expectedPrice - price) < 0.001)) throw bad('price_changed', `Цена изменилась — теперь ${price.toLocaleString('ru-RU')} B`, { price });
    if (count > left) throw bad('machine_few', `Осталось только ${left} — возьми меньше капсул`, { left });
    const priceOf = await pricesOf(c, p.prizes);
    if (moved(p, priceOf)) {
      await close(c, p.id, 'closed');
      return 'moved';
    }
    await spendRealCoins(c, v.id, round2(price * count));

    const order = orderOf(p.seed, p.total);
    const lefts = [...p.lefts];
    const drops: MachineDrop[] = [];
    for (let k = 0; k < count; k++) {
      const position = p.taken + k + 1;
      const capsule = order[position - 1]!;
      const at = prizeIndexOf(p.prizes, capsule);
      const prize = p.prizes[at]!;
      lefts[at]!--;
      const value = prize.brainrotId ? priceOf.get(prize.brainrotId)! : prize.coins;
      const itemId = prize.brainrotId ? (await giveItems(c, v.id, prize.brainrotId, 'machine'))[0]! : null;
      if (!prize.brainrotId) await addCoins(c, v.id, prize.coins);
      await recordDrop(c, {
        userId: v.id,
        game: 'machine',
        win: true,
        stakeValue: price,
        brainrotId: prize.brainrotId,
        coins: prize.coins,
        payoutValue: value,
        meta: { machineId: id, poolId: num(p.id), position, capsule, hash: p.hash, of: count > 1 ? count : undefined },
      });
      await c.query('INSERT INTO machine_pulls (pool_id, position, capsule, user_id, brainrot_id, coins, value) VALUES ($1, $2, $3, $4, $5, $6, $7)', [
        p.id,
        position,
        capsule,
        v.id,
        prize.brainrotId,
        prize.coins,
        value,
      ]);
      drops.push({ brainrotId: prize.brainrotId, itemId, coins: prize.coins, value, position });
    }
    const { rows } = await c.query<PoolRow>(
      `UPDATE machine_pools SET taken = taken + $2, lefts = $3::int[], taken_in = taken_in + $4, paid_out = paid_out + $5,
         status = CASE WHEN taken + $2 >= total THEN 'empty' ELSE 'open' END, finished_at = CASE WHEN taken + $2 >= total THEN now() END
       WHERE id = $1 RETURNING *`,
      [p.id, count, lefts, round2(price * count), round2(drops.reduce((s, d) => s + d.value, 0))],
    );
    const pull: MachinePull = { machineId: id, poolId: num(p.id), drops, machine: viewOf(m, rows[0]!, []) };
    // Committed together with the pull, or not at all.
    await c.query('INSERT INTO case_open_results (user_id, request_id, result) VALUES ($1, $2, $3::jsonb)', [v.id, requestId, JSON.stringify(pull)]);
    return pull;
  });
  // Everybody looking at the machines sees the new numbers (a tiny push; only open «Автоматы» pages read them again).
  broadcast('machines');
  if (result === 'moved') throw bad('machine_moved', 'Цены брейнротов изменились — пересыпаем капсулы. Монеты не списаны');
  return result;
}

// ---------- Admin «Автоматы» (owners) ----------

const assertOwner = (v: Viewer) => {
  if (!v.isOwner) throw forbidden('Автоматы настраивают только владельцы');
};
const log = (c: Queryable, v: Viewer, action: string, details: unknown) =>
  c.query('INSERT INTO admin_log (admin_id, action, details) VALUES ($1, $2, $3::jsonb)', [v.id, action, JSON.stringify(details)]);

/** Settings, what is left (the same numbers players see) and the money. Never the key or the order of a running pool. */
export async function adminMachines(v: Viewer) {
  assertOwner(v);
  const rows = await q<MachineRow & { pool_price: string | null; pool_total: number | null; pool_taken: number | null; pool_no: number | null; pool_value: string | null; pulled: string; taken_in: string; paid_out: string; pools: string; players: string }>(
    `SELECT m.*, o.price AS pool_price, o.total AS pool_total, o.taken AS pool_taken, o.no AS pool_no, o.value AS pool_value,
       coalesce(s.pulled, 0) AS pulled, coalesce(s.taken_in, 0) AS taken_in, coalesce(s.paid_out, 0) AS paid_out, coalesce(s.pools, 0) AS pools,
       (SELECT count(DISTINCT t.user_id) FROM machine_pulls t JOIN machine_pools tp ON tp.id = t.pool_id WHERE tp.machine_id = m.id) AS players
     FROM machines m
     LEFT JOIN machine_pools o ON o.machine_id = m.id AND o.status = 'open'
     LEFT JOIN (SELECT machine_id, sum(taken) AS pulled, sum(taken_in) AS taken_in, sum(paid_out) AS paid_out, count(*) AS pools FROM machine_pools GROUP BY machine_id) s
       ON s.machine_id = m.id
     ORDER BY m.sort, m.id`,
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    tone: r.tone,
    price: num(r.price),
    capsules: r.capsules,
    enabled: r.enabled,
    /** The running pool (null = empty): its own price and size, which an edit doesn't touch. */
    pool: r.pool_no === null ? null : { no: r.pool_no, price: num(r.pool_price), total: r.pool_total!, left: r.pool_total! - r.pool_taken!, ratio: Math.round((num(r.pool_value) / (num(r.pool_price) * r.pool_total!)) * 1000) / 1000 },
    /** The catalog has no prizes for this price (tried within the last minute). */
    unfillable: r.enabled && r.pool_no === null && failedAt.has(r.id),
    stats: { pools: num(r.pools), pulled: num(r.pulled), players: num(r.players), takenIn: num(r.taken_in), paidOut: num(r.paid_out), house: round2(num(r.taken_in) - num(r.paid_out)) },
  }));
}

/** On/off and the look apply at once; the price and the number of capsules to the next filling. */
export async function setMachine(v: Viewer, idParam: string, body: Body) {
  assertOwner(v);
  await tx(async (c) => {
    const m = (await c.query<MachineRow>('SELECT * FROM machines WHERE id = $1 FOR UPDATE', [idParam])).rows[0];
    if (!m) throw notFound('Такого автомата нет');
    const next = {
      name: body.name === undefined ? m.name : str(body.name, 'название', 2, 18),
      tone: body.tone === undefined ? m.tone : oneOf(body.tone, 'цвет', MACHINE_TONES),
      price: body.price === undefined ? num(m.price) : money(body.price, 'цена', MIN_MACHINE_PRICE, MAX_MACHINE_PRICE),
      capsules: body.capsules === undefined ? m.capsules : int(body.capsules, 'капсулы', MIN_MACHINE_CAPSULES, MAX_MACHINE_CAPSULES),
      enabled: body.enabled === undefined ? m.enabled : body.enabled === true,
    };
    await c.query('UPDATE machines SET name = $2, tone = $3, price = $4, capsules = $5, enabled = $6, updated_at = now() WHERE id = $1', [
      m.id,
      next.name,
      next.tone,
      next.price,
      next.capsules,
      next.enabled,
    ]);
    await log(c, v, 'machine_set', { id: m.id, ...next });
  });
  failedAt.delete(idParam);
  await refillMachines();
  broadcast('machines');
  return adminMachines(v);
}

/** «Засыпать заново»: the running pool is closed (its key becomes public) and a new one is filled at once. */
export async function refillMachine(v: Viewer, idParam: string) {
  assertOwner(v);
  failedAt.delete(idParam);
  await tx(async (c) => {
    const m = (await c.query<MachineRow>('SELECT * FROM machines WHERE id = $1 FOR UPDATE', [idParam])).rows[0];
    if (!m) throw notFound('Такого автомата нет');
    const old = (await c.query<PoolRow>(`SELECT * FROM machine_pools WHERE machine_id = $1 AND status = 'open' FOR UPDATE`, [idParam])).rows[0];
    if (old) await close(c, old.id, 'closed');
    // Nothing to put in → everything stays as it was, the running pool too.
    if (!(await fill(c, m))) throw bad('machine_unfillable', 'В каталоге не хватает брейнротов под эту цену: призы не складываются в 84–88%. Поменяй цену или число капсул');
    await log(c, v, 'machine_refill', { id: m.id, no: old?.no ?? null, left: old ? old.total - old.taken : 0 });
  });
  broadcast('machines');
  return adminMachines(v);
}
