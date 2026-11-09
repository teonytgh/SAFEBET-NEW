/**
 * «Ритуал» (rules in shared/ritual.ts). One row in `settings` (key 'ritual') holds the config, the secret, the circle and
 * the last ritual; every write takes that row's lock, so two players closing the circle at once can't both start it.
 * Trials: `ritual_trials` (one row per participant; paid when written).
 */
import { randomInt } from 'node:crypto';
import {
  DEFAULT_RITUAL_CONFIG,
  RITUAL_MAX_MULT,
  RITUAL_TRIAL_MS,
  TRIAL_CHESTS,
  TRIAL_WORLD,
  nextHintAt,
  pickMult,
  ritualHints,
  splitLoot,
  TRIAL_GUARDIANS,
  type ChestContent,
  type RitualConfig,
  type RitualSlot,
  type RitualView,
  type TrialView,
} from '../shared/ritual';
import { round2 } from '../shared/money';
import type { Viewer } from './auth';
import { assertActive } from './auth';
import { activeBrainrots, bumpCatalogVersion, publicName } from './catalog';
import { ensureSchema } from './autoMigrate';
import { db, num, one, q, tx, type Queryable } from './db';
import { addCoins, giveItems, recordDrop, takeItem } from './economy';
import { bad, notFound } from './errors';
import { fairRoll } from './fair';
import { broadcast } from './live';
import { getSettings, setSetting } from './settings';
import { bool, int, money, optStr, type Body } from './validate';

interface Stored {
  enabled: boolean;
  config: RitualConfig;
  /** The secret: a regular (base) brainrot id; any mutated copy of it counts. */
  secret: string | null;
  /** Set by an admin by hand (kept after a ritual instead of a new random one). */
  pinned: boolean;
  slots: (RitualSlot & { userId: number; itemId: number })[];
  openedAt: number | null;
  fails: number;
  sleepUntil: number | null;
  last: RitualView['last'];
  done: number;
}

const EMPTY: Stored = {
  enabled: true,
  config: DEFAULT_RITUAL_CONFIG,
  secret: null,
  pinned: false,
  slots: [],
  openedAt: null,
  fails: 0,
  sleepUntil: null,
  last: null,
  done: 0,
};

async function load(c: Queryable, lock: boolean): Promise<Stored> {
  const { rows } = await c.query<{ value: Partial<Stored> }>(`SELECT value FROM settings WHERE key = 'ritual'${lock ? ' FOR UPDATE' : ''}`);
  const v = { ...EMPTY, ...(rows[0]?.value ?? {}) } as Stored;
  v.config = { ...DEFAULT_RITUAL_CONFIG, ...(v.config ?? {}) };
  // Slots that waited too long burn out (nothing was taken).
  if (v.openedAt && Date.now() - v.openedAt > v.config.windowMin * 60_000) {
    v.slots = [];
    v.openedAt = null;
  }
  if (v.sleepUntil && v.sleepUntil <= Date.now()) v.sleepUntil = null;
  return v;
}

/** A new secret: a regular brainrot in the admin's price band that really drops from an active paid case. */
async function pickSecret(c: Queryable, cfg: RitualConfig, not: string | null): Promise<string | null> {
  const { rows } = await c.query<{ id: string }>(
    `SELECT DISTINCT b.id FROM brainrots b
     JOIN case_items ci ON ci.brainrot_id = b.id
     JOIN cases k ON k.id = ci.case_id AND k.kind = 'paid' AND k.status = 'active' AND k.price > 0
     WHERE b.status = 'active' AND b.kind = 'brainrot' AND b.base_id IS NULL AND b.price BETWEEN $2 AND $3
       AND ($1::text IS NULL OR b.id <> $1)
     ORDER BY b.id`,
    [not, cfg.minPrice, cfg.maxPrice],
  );
  return rows.length ? rows[randomInt(rows.length)]!.id : null;
}

async function save(c: Queryable, v: Stored) {
  await setSetting(c, 'ritual', v);
  await bumpCatalogVersion(c);
  broadcast('catalog');
}

/** What every app sees (rides with the catalog). The secret itself never goes out — only the hints. */
export async function ritualView(c: Queryable, viewer?: Viewer): Promise<RitualView> {
  const v = await load(c, false);
  let hints: string[] = [];
  if (v.secret) {
    const b = (await c.query<{ name: string; price: string }>('SELECT name, price FROM brainrots WHERE id = $1', [v.secret])).rows[0];
    if (b) hints = ritualHints(b.name, num(b.price), v.fails);
  }
  const view: RitualView = {
    enabled: v.enabled,
    config: v.config,
    slots: v.slots.map(({ name, photo, brainrotId, at }) => ({ name, photo, brainrotId, at })),
    expiresAt: v.openedAt ? v.openedAt + v.config.windowMin * 60_000 : null,
    sleepUntil: v.sleepUntil,
    fails: v.fails,
    hints,
    nextHintAt: nextHintAt(v.fails),
    last: v.last,
  };
  if (viewer) {
    await ensureSchema();
    const t = (await c.query<{ id: string }>(`SELECT id FROM ritual_trials WHERE user_id = $1 AND ends_at > now() ORDER BY id DESC LIMIT 1`, [viewer.id])).rows[0];
    view.myTrial = t ? num(t.id) : null;
  }
  return view;
}

/** Chests spread over the world: far from the start (the centre) and from each other. */
function chestSpots(n: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const mid = TRIAL_WORLD / 2;
  let tries = 0;
  while (out.length < n) {
    tries++;
    const x = 120 + randomInt(TRIAL_WORLD - 240);
    const y = 120 + randomInt(TRIAL_WORLD - 240);
    if (Math.hypot(x - mid, y - mid) < 260) continue;
    if (tries < 2000 && out.some((p) => Math.hypot(p.x - x, p.y - y) < 300)) continue;
    out.push({ x, y });
  }
  return out;
}

/** POST /api/ritual/offer {itemId}: lay a brainrot into the circle. */
export async function offerRitual(v: Viewer, body: Body) {
  assertActive(v);
  await ensureSchema();
  const itemId = int(body.itemId, 'брейнрот');
  return tx(async (c) => {
    const r = await load(c, true);
    if (!r.enabled) throw bad('ritual_off', 'Круг ритуала сейчас закрыт');
    if (r.sleepUntil) throw bad('ritual_sleep', 'Круг набирается сил после ритуала — загляни позже');
    if (!r.secret) r.secret = await pickSecret(c, r.config, null);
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
    if (r.slots.length < r.config.slots) {
      await save(c, r);
      return { accepted: true as const, done: false, slots: r.slots.length, trialId: null };
    }
    // The circle is full: every brainrot must still be there (nobody sold it while waiting).
    const still = await c.query<{ id: string }>(
      `SELECT id FROM inventory WHERE id = ANY($1::bigint[]) AND to_jsonb(inventory)->>'withdrawal_id' IS NULL FOR UPDATE`,
      [r.slots.map((s) => s.itemId)],
    );
    const have = new Set(still.rows.map((x) => num(x.id)));
    r.slots = r.slots.filter((s) => have.has(s.itemId));
    if (r.slots.length < r.config.slots) {
      await save(c, r);
      return { accepted: true as const, done: false, slots: r.slots.length, trialId: null };
    }
    // Done. Every brainrot burns (the stake); each owner's trial is rolled with their own seed pair and paid now.
    const now = Date.now();
    // The loot shelf: every brainrot that is on (mutated copies too), never the four «Хранители».
    const lootShelf = (await activeBrainrots(c, { mutants: true })).filter((b) => !TRIAL_GUARDIANS.includes(b.id) && b.price > 0).sort((a, b) => a.price - b.price);
    const ritualNo = r.done + 1;
    const endsAt = new Date(now + RITUAL_TRIAL_MS).toISOString();
    let myTrial: number | null = null;
    for (const s of r.slots) {
      const stake = await takeItem(c, s.userId, s.itemId);
      const { r: roll, fair } = await fairRoll(c, s.userId);
      const mult = Math.min(RITUAL_MAX_MULT, pickMult(roll));
      const value = round2(stake.price * mult);
      // Many small brainrots (one a chest) and the change in coins — exactly the value.
      const { pieces, coins } = splitLoot(value, lootShelf, () => randomInt(1_000_000) / 1_000_000);
      const itemIds: number[] = [];
      for (const b of pieces) itemIds.push(...(await giveItems(c, s.userId, b.id, 'ritual')));
      await addCoins(c, s.userId, coins);
      const top = pieces.reduce<(typeof pieces)[number] | null>((a, b) => (!a || b.price > a.price ? b : a), null);
      await recordDrop(c, {
        userId: s.userId,
        game: 'ritual',
        win: value > stake.price,
        stakeValue: stake.price,
        brainrotId: top?.id ?? null,
        coins,
        payoutValue: value,
        meta: { mult, ritual: ritualNo, pieces: pieces.map((b) => b.id), fair: fair ? { ...fair, r: roll } : undefined, itemIds },
      });
      const contents: ChestContent[] = pieces.map((b) => ({ kind: 'brainrot', brainrotId: b.id }));
      // The change is scattered too, so there are always at least 6 chests to walk to (exact sum kept).
      if (coins > 0 || !contents.length) {
        const parts = Math.max(1, Math.min(TRIAL_CHESTS - contents.length, 6 - contents.length, Math.floor(coins / 0.5)));
        const cents = Math.round(coins * 100);
        for (let i = 0; i < parts; i++) {
          const share = Math.floor(cents / parts) + (i < cents % parts ? 1 : 0);
          contents.push({ kind: 'coins', coins: share / 100 });
        }
      }
      const spots = chestSpots(contents.length);
      const chests = spots.map((p, i) => ({ ...p, content: contents[i]! }));
      const row = await c.query<{ id: string }>(
        `INSERT INTO ritual_trials (ritual_no, user_id, name, photo, stake_brainrot, stake_value, mult, payout_value, chests, ends_at, pos_x, pos_y)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11, $11) RETURNING id`,
        [ritualNo, s.userId, s.name, s.photo, stake.brainrotId, stake.price, mult, value, JSON.stringify(chests), endsAt, TRIAL_WORLD / 2],
      );
      if (s.userId === v.id) myTrial = num(row.rows[0]!.id);
    }
    let luckUntil: number | null = null;
    if (r.config.luckMin > 0) {
      const st = await getSettings(c);
      if (st.okupCut.factor !== 0) {
        luckUntil = Math.max(st.luckUntil ?? 0, now + r.config.luckMin * 60_000);
        await setSetting(c, 'luck', { until: luckUntil });
      }
    }
    r.last = { at: now, names: r.slots.map((x) => x.name), brainrotId: r.secret, luckUntil };
    r.slots = [];
    r.openedAt = null;
    r.fails = 0;
    r.sleepUntil = now + r.config.cooldownMin * 60_000;
    r.done = ritualNo;
    if (!r.pinned) r.secret = await pickSecret(c, r.config, r.secret);
    await save(c, r);
    return { accepted: true as const, done: true, luckUntil, trialId: myTrial };
  });
}

// ---------- the trial world ----------

type TrialRow = {
  id: string;
  ritual_no: number;
  user_id: string;
  name: string;
  photo: string | null;
  stake_brainrot: string;
  stake_value: string;
  mult: string;
  payout_value: string;
  chests: { x: number; y: number; content: ChestContent }[];
  opened: number;
  pos_x: number;
  pos_y: number;
  ends_at: string;
};

async function myTrialRow(c: Queryable, userId: number, id: number) {
  const row = (await c.query<TrialRow>('SELECT * FROM ritual_trials WHERE id = $1 AND user_id = $2', [id, userId])).rows[0];
  if (!row) throw notFound('Испытания нет');
  return row;
}

async function trialView(c: Queryable, row: TrialRow): Promise<TrialView> {
  const others = await c.query<{ user_id: string; name: string; photo: string | null; pos_x: number; pos_y: number }>(
    'SELECT user_id, name, photo, pos_x, pos_y FROM ritual_trials WHERE ritual_no = $1 ORDER BY id',
    [row.ritual_no],
  );
  const endsAt = Date.parse(row.ends_at);
  const all = (1 << row.chests.length) - 1;
  const over = row.opened === all || endsAt <= Date.now();
  return {
    id: num(row.id),
    endsAt,
    stake: { brainrotId: row.stake_brainrot, value: num(row.stake_value) },
    chests: row.chests.map((ch, i) => {
      const opened = (row.opened & (1 << i)) !== 0 || over;
      return { x: ch.x, y: ch.y, opened, content: opened ? ch.content : null };
    }),
    me: { x: row.pos_x, y: row.pos_y },
    players: others.rows.map((o) => ({ name: o.name, photo: o.photo, x: o.pos_x, y: o.pos_y, me: o.user_id === row.user_id })),
    result: over ? { mult: num(row.mult), payout: num(row.payout_value) } : null,
  };
}

/** GET /api/ritual/trial/:id */
export async function getTrial(v: Viewer, idParam: string) {
  await ensureSchema();
  const row = await myTrialRow(db, v.id, int(idParam, 'испытание'));
  return trialView(db, row);
}

/** POST /api/ritual/trial/:id/move {x, y}: where the player walks (the others see it). */
export async function moveTrial(v: Viewer, idParam: string, body: Body) {
  await ensureSchema();
  const id = int(idParam, 'испытание');
  const x = int(body.x, 'x', 0, TRIAL_WORLD);
  const y = int(body.y, 'y', 0, TRIAL_WORLD);
  await q('UPDATE ritual_trials SET pos_x = $3, pos_y = $4 WHERE id = $1 AND user_id = $2 AND ends_at > now()', [id, v.id, x, y]);
  return getTrial(v, String(id));
}

/** POST /api/ritual/trial/:id/open {chest}: the player reached a chest — it shows what it holds (already credited). */
export async function openTrialChest(v: Viewer, idParam: string, body: Body) {
  await ensureSchema();
  const id = int(idParam, 'испытание');
  const chest = int(body.chest, 'сундук', 0, TRIAL_CHESTS);
  await q('UPDATE ritual_trials SET opened = opened | $3 WHERE id = $1 AND user_id = $2', [id, v.id, 1 << chest]);
  return getTrial(v, String(id));
}

// ---------- admin ----------

/** GET /api/admin/ritual: the secret, the config, the circle, how many rituals were done and how the trials paid. */
export async function adminRitual() {
  await ensureSchema();
  const v = await tx(async (c) => {
    const r = await load(c, true);
    if (!r.secret) {
      r.secret = await pickSecret(c, r.config, null);
      await setSetting(c, 'ritual', r);
    }
    return r;
  });
  const b = v.secret ? (await q<{ name: string; image: string; price: string }>('SELECT name, image, price FROM brainrots WHERE id = $1', [v.secret]))[0] : null;
  const stats = await one<{ n: string; staked: string; paid: string }>(
    `SELECT count(*) AS n, coalesce(sum(stake_value), 0) AS staked, coalesce(sum(payout_value), 0) AS paid FROM ritual_trials`,
  );
  return {
    enabled: v.enabled,
    config: v.config,
    pinned: v.pinned,
    secret: v.secret ? { id: v.secret, name: b?.name ?? v.secret, image: b?.image ?? null, price: num(b?.price) } : null,
    slots: v.slots.map(({ name, brainrotId, at }) => ({ name, brainrotId, at })),
    fails: v.fails,
    sleepUntil: v.sleepUntil,
    last: v.last,
    done: v.done,
    trials: { count: num(stats?.n), staked: num(stats?.staked), paid: num(stats?.paid) },
  };
}

/** POST /api/admin/ritual {enabled?, reroll?, wake?, secret?, config?}: logged. */
export async function setRitual(admin: Viewer, body: Body) {
  await tx(async (c) => {
    const r = await load(c, true);
    if (body.enabled !== undefined) r.enabled = bool(body.enabled);
    if (body.config && typeof body.config === 'object') {
      const k = body.config as Body;
      const cfg: RitualConfig = {
        minPrice: k.minPrice === undefined ? r.config.minPrice : money(k.minPrice, 'цена от', 0.01, 1_000_000),
        maxPrice: k.maxPrice === undefined ? r.config.maxPrice : money(k.maxPrice, 'цена до', 0.01, 1_000_000),
        slots: k.slots === undefined ? r.config.slots : int(k.slots, 'игроков', 2, 5),
        windowMin: k.windowMin === undefined ? r.config.windowMin : int(k.windowMin, 'минут на сбор', 1, 30),
        cooldownMin: k.cooldownMin === undefined ? r.config.cooldownMin : int(k.cooldownMin, 'отдых круга', 0, 24 * 60),
        luckMin: k.luckMin === undefined ? r.config.luckMin : int(k.luckMin, 'минут удачи', 0, 120),
      };
      if (cfg.maxPrice < cfg.minPrice) throw bad('invalid', '«Цена до» меньше «цены от»');
      r.config = cfg;
    }
    const pick = optStr(body.secret, 'брейнрот', 80);
    if (pick) {
      const b = await c.query<{ id: string }>(`SELECT id FROM brainrots WHERE id = $1 AND kind = 'brainrot' AND base_id IS NULL AND status = 'active'`, [pick]);
      if (!b.rows[0]) throw bad('invalid', 'Такого обычного брейнрота нет');
      r.secret = pick;
      r.pinned = true;
      r.fails = 0;
      r.slots = [];
      r.openedAt = null;
    }
    if (body.reroll === true) {
      r.secret = await pickSecret(c, r.config, r.secret);
      if (!r.secret) throw bad('invalid', 'В этом ценовом диапазоне нет брейнротов из кейсов');
      r.pinned = false;
      r.fails = 0;
      r.slots = [];
      r.openedAt = null;
    }
    if (body.wake === true) r.sleepUntil = null;
    await save(c, r);
    await c.query('INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, NULL, $3::jsonb)', [
      admin.id,
      'ritual',
      JSON.stringify({ enabled: body.enabled, config: body.config, secret: pick || undefined, reroll: body.reroll === true || undefined, wake: body.wake === true || undefined }),
    ]);
  });
  return adminRitual();
}
