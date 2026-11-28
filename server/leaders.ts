/**
 * «Лидеры недели» (2026-11-28, the owner's references: a podium 1-2-3, «до конца недели», «твоё место»): players ranked by
 * the turnover of their REAL stakes this Moscow week (Monday 00:00 MSK) — every game, no demo, no staff. Rating only, no
 * prizes. Names follow `publicName` (a hidden player shows as «И**н», no photo, no public ID). The top is the same for
 * everybody, so it is cached per isolate for a minute; the viewer's own place is read fresh.
 */
import { weekIndex, weekStart } from '../shared/bonuses';
import type { Viewer } from './auth';
import { publicIdOf, publicName } from './catalog';
import { num, q } from './db';
import { notStaff } from './staff';

interface Row {
  user_id: string;
  turnover: string;
  first_name: string;
  last_name: string | null;
  public_id: string | null;
  photo_url: string | null;
  hide_stats: boolean;
}

export interface Leader {
  place: number;
  name: string;
  publicId: string | null;
  photo: string | null;
  turnover: number;
}

let cache: { at: number; week: number; top: (Leader & { userId: string })[] } | null = null;
const TOP = 50;

async function top(week: number) {
  if (cache && cache.week === week && Date.now() - cache.at < 60_000) return cache.top;
  const rows = await q<Row>(
    `SELECT d.user_id, sum(d.stake_value) AS turnover, u.first_name, u.last_name, u.public_id, u.photo_url, u.hide_stats
       FROM drops d JOIN users u ON u.id = d.user_id
      WHERE d.created_at >= $1 AND d.stake_value > 0 AND NOT d.demo AND ${notStaff('d.user_id')}
      GROUP BY d.user_id, u.first_name, u.last_name, u.public_id, u.photo_url, u.hide_stats
      ORDER BY turnover DESC LIMIT ${TOP}`,
    [new Date(weekStart(week))],
  );
  const list = rows.map((r, i) => ({
    userId: String(r.user_id),
    place: i + 1,
    name: publicName(r),
    publicId: publicIdOf(r),
    photo: r.hide_stats ? null : r.photo_url,
    turnover: num(r.turnover),
  }));
  cache = { at: Date.now(), week, top: list };
  return list;
}

/** GET /api/leaders */
export async function leaders(v: Viewer) {
  const now = Date.now();
  const week = weekIndex(now);
  const list = await top(week);
  const mine = list.find((l) => l.userId === String(v.id));
  let me: { place: number | null; turnover: number } = { place: mine?.place ?? null, turnover: mine?.turnover ?? 0 };
  if (!mine) {
    const [row] = await q<{ turnover: string | null }>(
      `SELECT sum(stake_value) AS turnover FROM drops WHERE user_id = $1 AND created_at >= $2 AND stake_value > 0 AND NOT demo`,
      [v.id, new Date(weekStart(week))],
    );
    me = { place: null, turnover: num(row?.turnover ?? 0) };
  }
  return {
    endsAt: weekStart(week + 1),
    top: list.map(({ userId: _u, ...l }) => l),
    me,
  };
}
