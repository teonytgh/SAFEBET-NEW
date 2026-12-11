import type { Viewer } from './auth';
import { db, one } from './db';
import { setSetting } from './settings';
import type { Body } from './validate';

/**
 * «Падение снега» (2026-12-11, the new owner: «включить падение снега, чтобы можно было отключать»): setting `snow`
 * {on}. On by default; an admin switches it off (or back on) for everybody in admin «Музыка и снег». Every player can
 * still turn it off on their own device in Настройки → «Снег». Rides with /api/catalog.
 */
export async function snowOn(): Promise<boolean> {
  const row = await one<{ value: { on?: unknown } | null }>(`SELECT value FROM settings WHERE key = 'snow'`).catch(() => null);
  return row?.value?.on !== false;
}

export async function setSnow(_v: Viewer, body: Body) {
  await setSetting(db, 'snow', { on: body.on !== false });
  return { on: body.on !== false };
}
