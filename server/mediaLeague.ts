/**
 * «Медиа-лига» (shared/mediaLeague.ts): every media partner's rating from approved videos/streams and friends who
 * played, cooling down without new content. Read-only — no rewards. The tick warns a partner once per cooling stage.
 */
import { COOL_STAGES, FRIEND_PLAYED, LEAGUE_POINTS as P, coolState, leagueOf, leagueRating, type LeagueEvent } from '../shared/mediaLeague';
import type { Viewer } from './auth';
import { ms, num, q } from './db';
import { forbidden } from './errors';
import { publicName } from './catalog';
import { getUser } from './users';
import { notify } from './telegram';

interface Partner {
  id: string;
  first_name: string;
  last_name: string | null;
  username: string | null;
  media_platform: string;
  media_cool_stage: number;
}

/** Monday 00:00 MSK of the current week (ms). */
function weekStart(now: number) {
  const msk = new Date(now + 3 * 3_600_000);
  const day = (msk.getUTCDay() + 6) % 7;
  return Date.UTC(msk.getUTCFullYear(), msk.getUTCMonth(), msk.getUTCDate() - day) - 3 * 3_600_000;
}

async function leagueTable(now = Date.now()) {
  const [partners, content, friends] = await Promise.all([
    q<Partner>(`SELECT id, first_name, last_name, username, media_platform, media_cool_stage FROM users WHERE media_platform IS NOT NULL`),
    q<{ user_id: string; kind: string; views: string | null; live_peak: number | null; decided_at: string }>(
      `SELECT v.user_id, v.kind, v.views, v.live_peak, v.decided_at FROM media_videos v JOIN users u ON u.id = v.user_id
       WHERE v.status = 'approved' AND v.decided_at IS NOT NULL AND u.media_platform IS NOT NULL`,
    ),
    q<{ referred_by: string; referred_at: string }>(
      `SELECT f.referred_by, f.referred_at FROM users f JOIN users m ON m.id = f.referred_by
       WHERE m.media_platform IS NOT NULL AND f.referred_at IS NOT NULL
         AND (SELECT coalesce(sum(d.stake_value), 0) FROM drops d WHERE d.user_id = f.id AND NOT d.demo) >= $1`,
      [FRIEND_PLAYED],
    ),
  ]);
  const events = new Map<number, LeagueEvent[]>();
  const add = (id: number, e: LeagueEvent) => events.set(id, [...(events.get(id) ?? []), e]);
  for (const c of content) {
    const stream = c.kind === 'stream';
    const extra = stream ? Math.floor((c.live_peak ?? 0) / P.streamPerViewers) : Math.floor(num(c.views) / P.videoPerViews);
    add(num(c.user_id), { at: ms(c.decided_at)!, points: (stream ? P.stream : P.video) + Math.min(P.extraCap, extra), content: true });
  }
  for (const f of friends) add(num(f.referred_by), { at: ms(f.referred_at)!, points: P.friend, content: false });
  const week = weekStart(now);
  const rows = partners.map((p) => {
    const id = num(p.id);
    const ev = events.get(id) ?? [];
    const r = leagueRating(ev, now);
    const l = leagueOf(r.rp);
    return {
      id,
      name: publicName(p),
      platform: p.media_platform,
      rp: r.rp,
      week: ev.filter((e) => e.at >= week).reduce((s, e) => s + e.points, 0),
      league: l.id,
      leagueLabel: l.label,
      next: l.next ? { label: l.next.label, need: Math.max(0, Math.round((l.next.from - r.rp) * 10) / 10) } : null,
      idle: r.idle,
      state: coolState(r.idle),
      coolStage: p.media_cool_stage,
    };
  });
  rows.sort((a, b) => b.rp - a.rp || b.week - a.week || a.name.localeCompare(b.name));
  return rows.map((r, i) => ({ ...r, place: i + 1 }));
}

/** The media panel's «Рейтинг»: everybody's place, league and state; the viewer's own row is marked. */
export async function mediaLeague(v: Viewer) {
  const user = await getUser(v.id);
  if (!user?.media_platform && !v.isAdmin) throw forbidden('Рейтинг видят только медиа-партнёры');
  const rows = await leagueTable();
  return {
    rows: rows.map(({ id, coolStage: _, ...r }) => ({ ...r, me: id === v.id })),
  };
}

/** The tick (once in a while): a partner hears once when they pass 3 / 7 / 14 days without content; content resets it. */
export async function leagueCoolTick() {
  const rows = await leagueTable();
  let sent = 0;
  for (const r of rows) {
    const stage = r.idle === null ? 0 : [...COOL_STAGES].reverse().find((s) => r.idle! >= s) ?? 0;
    if (stage === r.coolStage) continue;
    await q('UPDATE users SET media_cool_stage = $2 WHERE id = $1', [r.id, stage]);
    if (stage <= r.coolStage || sent >= 20) continue;
    sent++;
    const text =
      stage === 3
        ? `🧊 <b>Медиа-лига:</b> ${r.idle} дня без нового контента — рейтинг начал остывать (−2% в день).\nОдно одобренное видео или стрим — и остывание остановится.`
        : stage === 7
          ? `🧊 <b>Медиа-лига:</b> неделя без контента — рейтинг тает быстрее (−5% в день).\nСейчас ты ${r.place}-й, лига «${r.leagueLabel}».`
          : `❄️ <b>Медиа-лига:</b> две недели без контента — ты в «заморозке», рейтинг ${r.rp} RP («${r.leagueLabel}»).\nВернись с видео или стримом, чтобы подняться обратно.`;
    await notify(r.id, text);
  }
  return { partners: rows.length, sent };
}
