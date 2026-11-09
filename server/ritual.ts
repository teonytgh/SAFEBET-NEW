/**
 * «Ритуал» (rules in shared/ritual.ts). One row in `settings` (key 'ritual') holds the secret, the circle and the last
 * ritual; every write takes that row's lock, so two players closing the circle at once can't both start it.
 */
import { randomInt } from 'node:crypto';
import {
  RITUAL_COOLDOWN_MS,
  RITUAL_LUCK_MINUTES,
  RITUAL_SLOTS,
  RITUAL_WINDOW_MS,
  nextHintAt,
  ritualHints,
  type RitualSlot,
  type RitualView,
} from '../shared/ritual';
import type { Viewer } from './auth';
import { assertActive } from './auth';
import { bumpCatalogVersion, publicName } from './catalog';
import { num, q, tx, type Queryable } from './db';
import { bad } from './errors';
import { broadcast } from './live';
import { getSettings, setSetting } from './settings';
import { bool, int, type Body } from './validate';

interface Stored {
  enabled: boolean;
  /** The secret: a regular (base) brainrot id; any mutated copy of it counts. */
  secret: string | null;
  slots: (RitualSlot & { userId: number; itemId: number })[];
  openedAt: number | null;
  fails: number;
  sleepUntil: number | null;
  last: RitualView['last'];
  done: number;
}

const EMPTY: Stored = { enabled: true, secret: null, slots: [], openedAt: null, fails: 0, sleepUntil: null, last: null, done: 0 };

async function load(c: Queryable, lock: boolean): Promise<Stored> {
  const { rows } = await c.query<{ value: Partial<Stored> }>(`SELECT value FROM settings WHERE key = 'ritual'${lock ? ' FOR UPDATE' : ''}`);
  const v = { ...EMPTY, ...(rows[0]?.value ?? {}) } as Stored;
  // Slots that waited too long burn out.
  if (v.openedAt && Date.now() - v.openedAt > RITUAL_WINDOW_MS) {
    v.slots = [];
    v.openedAt = null;
  }
  if (v.sleepUntil && v.sleepUntil <= Date.now()) v.sleepUntil = null;
  return v;
}

/**
 * A new secret: a regular brainrot of 5…200 B that really drops from an active paid case (so players have it), never
 * the one just solved.
 */
async function pickSecret(c: Queryable, not: string | null): Promise<string | null> {
  const { rows } = await c.query<{ id: string }>(
    `SELECT DISTINCT b.id FROM brainrots b
     JOIN case_items ci ON ci.brainrot_id = b.id
     JOIN cases k ON k.id = ci.case_id AND k.kind = 'paid' AND k.status = 'active' AND k.price > 0
     WHERE b.status = 'active' AND b.kind = 'brainrot' AND b.base_id IS NULL AND b.price BETWEEN 5 AND 200
       AND ($1::text IS NULL OR b.id <> $1)
     ORDER BY b.id`,
    [not],
  );
  return rows.length ? rows[randomInt(rows.length)]!.id : null;
}

async function save(c: Queryable, v: Stored) {
  await setSetting(c, 'ritual', v);
  await bumpCatalogVersion(c);
  broadcast('catalog');
}

/** What every app sees (rides with the catalog). The secret itself never goes out — only the hints. */
export async function ritualView(c: Queryable): Promise<RitualView> {
  const v = await load(c, false);
  let hints: string[] = [];
  if (v.secret) {
    const b = (await c.query<{ name: string; price: string }>('SELECT name, price FROM brainrots WHERE id = $1', [v.secret])).rows[0];
    if (b) hints = ritualHints(b.name, num(b.price), v.fails);
  }
  return {
    enabled: v.enabled,
    slots: v.slots.map(({ name, photo, brainrotId, at }) => ({ name, photo, brainrotId, at })),
    expiresAt: v.openedAt ? v.openedAt + RITUAL_WINDOW_MS : null,
    sleepUntil: v.sleepUntil,
    fails: v.fails,
    hints,
    nextHintAt: nextHintAt(v.fails),
    last: v.last,
  };
}

/** POST /api/ritual/offer {itemId}: lay a brainrot into the circle. */
export async function offerRitual(v: Viewer, body: Body) {
  assertActive(v);
  const itemId = int(body.itemId, 'брейнрот');
  return tx(async (c) => {
    const r = await load(c, true);
    if (!r.enabled) throw bad('ritual_off', 'Круг ритуала сейчас закрыт');
    if (r.sleepUntil) throw bad('ritual_sleep', 'Круг набирается сил после ритуала — загляни позже');
    if (!r.secret) r.secret = await pickSecret(c, null);
    if (!r.secret) throw bad('ritual_off', 'Круг ритуала сейчас закрыт');
    if (r.slots.some((s) => s.userId === v.id)) throw bad('ritual_already', 'Ты уже в круге — нужны другие игроки');
    const item = (
      await c.query<{ brainrot_id: string; base_id: string | null; demo: boolean; withdrawal_id: string | null }>(
        `SELECT i.brainrot_id, b.base_id, coalesce(to_jsonb(i)->>'demo', 'false')::boolean AS demo, to_jsonb(i)->>'withdrawal_id' AS withdrawal_id
         FROM inventory i JOIN brainrots b ON b.id = i.brainrot_id WHERE i.id = $1 AND i.user_id = $2`,
        [itemId, v.id],
      )
    ).rows[0];
    if (!item) throw bad('no_item', 'Этого брейнрота нет в инвентаре');
    if (item.withdrawal_id) throw bad('item_locked', 'Этот брейнрот на выводе');
    if (item.demo) throw bad('demo_item', 'Круг не принимает демо-брейнротов');
    const fits = item.brainrot_id === r.secret || item.base_id === r.secret;
    if (!fits) {
      r.fails += 1;
      await save(c, r);
      return { accepted: false as const, fails: r.fails };
    }
    const u = (await c.query<{ first_name: string; last_name: string | null; hide_stats: boolean | null; photo_url: string | null }>(
      `SELECT first_name, last_name, coalesce(to_jsonb(users)->>'hide_stats', 'false')::boolean AS hide_stats, photo_url FROM users WHERE id = $1`,
      [v.id],
    )).rows[0]!;
    r.slots.push({ userId: v.id, itemId, brainrotId: item.brainrot_id, name: publicName(u), photo: u.hide_stats ? null : u.photo_url, at: Date.now() });
    r.openedAt ??= Date.now();
    if (r.slots.length < RITUAL_SLOTS) {
      await save(c, r);
      return { accepted: true as const, done: false, slots: r.slots.length };
    }
    // The circle is full: every brainrot must still be in its owner's inventory (nobody sold it in the meantime).
    const still = await c.query<{ id: string }>(
      `SELECT id FROM inventory WHERE id = ANY($1::bigint[]) AND to_jsonb(inventory)->>'withdrawal_id' IS NULL`,
      [r.slots.map((s) => s.itemId)],
    );
    const have = new Set(still.rows.map((x) => num(x.id)));
    r.slots = r.slots.filter((s) => have.has(s.itemId));
    if (r.slots.length < RITUAL_SLOTS) {
      await save(c, r);
      return { accepted: true as const, done: false, slots: r.slots.length };
    }
    // Done: a real x2 luck (never shorter than one already running), the animation for everybody, a new secret.
    const s = await getSettings(c);
    if (s.okupCut.factor === 0) throw bad('okup_zero', 'Сейчас удача ничего не даст — попробуй позже');
    const now = Date.now();
    const luckUntil = Math.max(s.luckUntil ?? 0, now + RITUAL_LUCK_MINUTES * 60_000);
    await setSetting(c, 'luck', { until: luckUntil });
    r.last = { at: now, names: r.slots.map((x) => x.name), brainrotId: r.secret, luckUntil };
    r.slots = [];
    r.openedAt = null;
    r.fails = 0;
    r.sleepUntil = now + RITUAL_COOLDOWN_MS;
    r.done += 1;
    r.secret = await pickSecret(c, r.secret);
    await save(c, r);
    return { accepted: true as const, done: true, luckUntil };
  });
}

// ---------- admin ----------

/** GET /api/admin/ritual: the secret, the circle, how many rituals were done. */
export async function adminRitual() {
  const v = await tx(async (c) => {
    const r = await load(c, true);
    if (!r.secret) {
      r.secret = await pickSecret(c, null);
      await setSetting(c, 'ritual', r);
    }
    return r;
  });
  const b = v.secret ? (await q<{ name: string; image: string; price: string }>('SELECT name, image, price FROM brainrots WHERE id = $1', [v.secret]))[0] : null;
  return {
    enabled: v.enabled,
    secret: v.secret ? { id: v.secret, name: b?.name ?? v.secret, image: b?.image ?? null, price: num(b?.price) } : null,
    slots: v.slots.map(({ name, brainrotId, at }) => ({ name, brainrotId, at })),
    fails: v.fails,
    sleepUntil: v.sleepUntil,
    last: v.last,
    done: v.done,
  };
}

/** POST /api/admin/ritual {enabled?, reroll?, wake?}: owners and admins; logged. */
export async function setRitual(admin: Viewer, body: Body) {
  await tx(async (c) => {
    const r = await load(c, true);
    if (body.enabled !== undefined) r.enabled = bool(body.enabled);
    if (body.reroll === true) {
      r.secret = await pickSecret(c, r.secret);
      r.fails = 0;
      r.slots = [];
      r.openedAt = null;
    }
    if (body.wake === true) r.sleepUntil = null;
    await save(c, r);
    await c.query('INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, NULL, $3::jsonb)', [
      admin.id,
      'ritual',
      JSON.stringify({ enabled: body.enabled, reroll: body.reroll === true || undefined, wake: body.wake === true || undefined }),
    ]);
  });
  return adminRitual();
}
