/**
 * «Админ-машина» (rules in shared/adminMachine.ts): the tick rolls one event of the pool at the top of every hour and
 * switches it on, like an admin would (never shortening one already running). Setting 'admin_machine'.
 */
import { randomInt } from 'node:crypto';
import { DEFAULT_MACHINE, MACHINE_EVENTS, MACHINE_MINUTES_MAX, nextHourAt, type AdminMachine, type AdminMachineView } from '../shared/adminMachine';
import { EVENT_IDS, type EventId } from '../shared/events';
import { tacosActive } from '../shared/tacos';
import type { Viewer } from './auth';
import { bumpCatalogVersion } from './catalog';
import { tx, type Queryable } from './db';
import { bad } from './errors';
import { broadcast } from './live';
import { getSettings, setSetting } from './settings';
import { bool, int, oneOf, type Body } from './validate';

async function load(c: Queryable, lock = false): Promise<AdminMachine> {
  const { rows } = await c.query<{ value: Partial<AdminMachine> }>(`SELECT value FROM settings WHERE key = 'admin_machine'${lock ? ' FOR UPDATE' : ''}`);
  return { ...DEFAULT_MACHINE, ...(rows[0]?.value ?? {}) };
}

export async function machineView(c: Queryable): Promise<AdminMachineView> {
  const m = await load(c);
  return { enabled: m.enabled, last: m.last, next: m.enabled ? nextHourAt() : null };
}

/** Switches an event on until `until` (a longer running one keeps its end). */
async function startEvent(c: Queryable, event: EventId, until: number) {
  const s = await getSettings(c);
  const later = (u: number | null) => Math.max(u ?? 0, until);
  if (event === 'cases') await setSetting(c, 'luck', { until: later(s.luckUntil) });
  if (event === 'luck4') await setSetting(c, 'luck4', { until: later(s.luck4Until) });
  if (event === 'luck8') await setSetting(c, 'luck8', { until: later(s.luck8Until) });
  if (event === 'fuse') await setSetting(c, 'fuse_event', { until: later(s.fuseEventUntil) });
  if (event === 'upgrade') await setSetting(c, 'upgrade_event', { until: later(s.upgradeEventUntil) });
  if (event === 'tacos') await setSetting(c, 'tacos', { enabled: true, endsAt: tacosActive(s.tacos, Date.now()) ? later(s.tacos.endsAt) : until });
}

/** One roll: a random event of the pool (luck left out while «Без окупа» runs — it would promise nothing). */
async function roll(c: Queryable, m: AdminMachine, hour: number) {
  const s = await getSettings(c);
  const pool = m.pool.filter((e) => !(s.okupCut.factor === 0 && (e === 'cases' || e === 'luck4' || e === 'luck8')));
  if (!pool.length) return null;
  const event = pool[randomInt(pool.length)]!;
  const now = Date.now();
  const until = now + m.minutes * 60_000;
  await startEvent(c, event, until);
  m.lastHour = hour;
  m.last = { at: now, event, until };
  await setSetting(c, 'admin_machine', m);
  await bumpCatalogVersion(c);
  broadcast('catalog');
  return event;
}

/** The tick: once an hour, in its first minutes. */
export async function adminMachineTick() {
  const now = Date.now();
  const hour = Math.floor(now / 3_600_000);
  if (now - hour * 3_600_000 > 5 * 60_000) return null;
  return tx(async (c) => {
    const m = await load(c, true);
    if (!m.enabled || m.lastHour === hour) return null;
    return roll(c, m, hour);
  });
}

// ---------- admin ----------

export async function adminMachine() {
  const m = await tx((c) => load(c));
  return { ...m, next: nextHourAt(), events: MACHINE_EVENTS, all: EVENT_IDS };
}

/** POST /api/admin/admin-machine {enabled?, minutes?, pool?, spin?}: logged. */
export async function setAdminMachine(admin: Viewer, body: Body) {
  await tx(async (c) => {
    const m = await load(c, true);
    if (body.enabled !== undefined) m.enabled = bool(body.enabled);
    if (body.minutes !== undefined) m.minutes = int(body.minutes, 'длительность', 1, MACHINE_MINUTES_MAX);
    if (body.pool !== undefined) {
      if (!Array.isArray(body.pool) || !body.pool.length) throw bad('invalid', 'Выбери хотя бы один ивент');
      m.pool = [...new Set(body.pool.map((e) => oneOf<EventId>(e, 'ивент', EVENT_IDS)))];
    }
    await setSetting(c, 'admin_machine', m);
    if (body.spin === true) {
      const event = await roll(c, m, m.lastHour ?? Math.floor(Date.now() / 3_600_000));
      if (!event) throw bad('invalid', 'В списке нет ивента, который можно включить');
    } else {
      await bumpCatalogVersion(c);
      broadcast('catalog');
    }
    await c.query('INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, NULL, $3::jsonb)', [
      admin.id,
      'admin_machine',
      JSON.stringify({ enabled: m.enabled, minutes: m.minutes, pool: m.pool, spin: body.spin === true || undefined }),
    ]);
  });
  return adminMachine();
}
