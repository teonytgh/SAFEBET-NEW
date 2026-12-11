import { randomBytes } from 'node:crypto';
import type { Viewer } from './auth';
import { db, one } from './db';
import { bad, forbidden } from './errors';
import { setSetting } from './settings';
import { saveAudio } from './storage';
import type { Body } from './validate';

/**
 * Admin «Музыка»: a library of uploaded background tracks and the one every app plays. Setting `music`
 * {tracks: [{id, name, url}], active}; `active` null = the built-in playlist. The active track rides
 * with /api/catalog, so a change reaches every open app at once (admin writes bump the catalog).
 */
export interface MusicTrack {
  id: string;
  name: string;
  url: string;
}

interface MusicSetting {
  tracks: MusicTrack[];
  active: string | null;
  /** Admin «Выключить у всех»: no background music in any app until switched back on. */
  off: boolean;
}

const MAX_TRACKS = 30;

async function read(): Promise<MusicSetting> {
  const row = await one<{ value: Partial<MusicSetting> | null }>(`SELECT value FROM settings WHERE key = 'music'`);
  const v = row?.value ?? {};
  const tracks = Array.isArray(v.tracks)
    ? v.tracks.filter((t): t is MusicTrack => !!t && typeof t.id === 'string' && typeof t.name === 'string' && typeof t.url === 'string' && t.url.startsWith('/api/audio/'))
    : [];
  const active = typeof v.active === 'string' && tracks.some((t) => t.id === v.active) ? v.active : null;
  return { tracks, active, off: v.off === true };
}

/** What the apps play: the chosen track, or null for the built-in playlist. */
export async function activeMusic(): Promise<{ url: string; name: string } | null> {
  const m = await read().catch(() => ({ tracks: [], active: null, off: false }) as MusicSetting);
  const t = m.tracks.find((x) => x.id === m.active);
  return t ? { url: t.url, name: t.name } : null;
}

/** Whether an admin switched the background music off for everyone. */
export async function musicOff(): Promise<boolean> {
  return (await read().catch(() => ({ off: false }) as MusicSetting)).off;
}

export async function setOff(_v: Viewer, body: Body) {
  const m = await read();
  await setSetting(db, 'music', { ...m, off: body.off === true });
  return library();
}

export async function library(): Promise<MusicSetting> {
  return read();
}

const cleanName = (raw: unknown) =>
  String(raw ?? '')
    .replace(/\.[a-z0-9]{2,4}$/i, '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .trim()
    .slice(0, 80) || 'Трек';

/** The raw upload (the file is the request body, not JSON — it can be several megabytes). */
export async function upload(v: Viewer, req: Request): Promise<{ track: MusicTrack; tracks: MusicTrack[]; active: string | null }> {
  if (!v.isAdmin || (v.frozen && !v.isOwner)) throw forbidden();
  const len = Number(req.headers.get('content-length') ?? 0);
  if (len > 15_000_000) throw bad('too_big', 'Файл больше 15 МБ');
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (!bytes.length) throw bad('invalid', 'Пустой файл');
  const m = await read();
  if (m.tracks.length >= MAX_TRACKS) throw bad('too_many', `В библиотеке уже ${MAX_TRACKS} треков — удали лишние`);
  const url = await saveAudio(bytes);
  const track = { id: randomBytes(6).toString('hex'), name: cleanName(new URL(req.url).searchParams.get('name')), url };
  const next = { ...m, tracks: [...m.tracks, track] };
  await setSetting(db, 'music', next);
  return { track, ...next };
}

/** Which track every app plays (`id` null = the built-in playlist). */
export async function select(_v: Viewer, body: Body) {
  const m = await read();
  const id = body.id === null || body.id === undefined || body.id === '' ? null : String(body.id);
  if (id !== null && !m.tracks.some((t) => t.id === id)) throw bad('not_found', 'Нет такого трека');
  await setSetting(db, 'music', { ...m, active: id });
  return library();
}

export async function rename(_v: Viewer, body: Body) {
  const m = await read();
  const id = String(body.id ?? '');
  if (!m.tracks.some((t) => t.id === id)) throw bad('not_found', 'Нет такого трека');
  await setSetting(db, 'music', { ...m, tracks: m.tracks.map((t) => (t.id === id ? { ...t, name: cleanName(body.name) } : t)) });
  return library();
}

export async function remove(_v: Viewer, body: Body) {
  const m = await read();
  const id = String(body.id ?? '');
  await setSetting(db, 'music', { ...m, tracks: m.tracks.filter((t) => t.id !== id), active: m.active === id ? null : m.active });
  return library();
}
