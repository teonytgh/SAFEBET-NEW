/**
 * Achievements → titles (shared/achievements.ts). The numbers come from the player's own history: drops (real stakes
 * only, never demo), deposits, withdrawals, friends, quests, the pass, giveaways, Squid, the sky. Nothing is paid —
 * an achievement is a title the player can wear next to the name.
 *
 * Who is checked: the tick checks every player with a new drop since the last pass (setting `ach_cursor`), and a
 * player is checked whenever they open the achievements page (deposits, friends, quests count there too).
 */
import { ACHIEVEMENTS, ACH_BY_ID, earnedBy, type AchStats } from '../shared/achievements';
import { NICK_TAG } from '../shared/bonuses';
import type { Viewer } from './auth';
import { db, num, one, q, tx, type Queryable } from './db';
import { bad } from './errors';
import { touch } from './live';
import { botApi, escapeHtml } from './telegram';

const GAMES = ['case', 'battle', 'upgrade', 'crash', 'dice', 'mines', 'fuse', 'button', 'bottle'];

/** One row per player: every stat the achievements read. */
const STATS_SQL = `
WITH d AS (
  SELECT dr.user_id, dr.game, dr.result, dr.stake_value::numeric AS stake, coalesce(dr.payout_value, 0)::numeric AS pv,
         dr.meta, dr.created_at, (b.base_id IS NOT NULL) AS mut
  FROM drops dr LEFT JOIN brainrots b ON b.id = dr.brainrot_id
  WHERE dr.user_id = ANY($1::bigint[]) AND NOT dr.demo
),
g AS (
  SELECT user_id,
    count(*) FILTER (WHERE game = 'case') AS case_n,
    count(*) FILTER (WHERE game = 'case' AND stake = 0 AND meta->>'tickets' IS NULL) AS case_free,
    count(*) FILTER (WHERE game = 'case' AND meta->>'tickets' IS NOT NULL) AS case_ticket,
    count(*) FILTER (WHERE game = 'case' AND meta->>'of' = '3') / 3 AS case_x3,
    count(*) FILTER (WHERE game = 'case' AND meta->>'of' = '5') / 5 AS case_x5,
    count(DISTINCT meta->>'caseId') FILTER (WHERE game = 'case' AND stake > 0) AS case_kinds,
    count(*) FILTER (WHERE game = 'case' AND stake > 0 AND pv > stake) AS case_okup,
    count(*) FILTER (WHERE game = 'case' AND stake > 0 AND pv >= stake * 10) AS case_x10,
    count(*) FILTER (WHERE game = 'case' AND stake > 0 AND pv >= stake * 50) AS case_x50,
    count(*) FILTER (WHERE game = 'case' AND stake > 0 AND pv >= stake * 100) AS case_x100,
    count(*) FILTER (WHERE game = 'case' AND meta->>'gift' IS NOT NULL) AS case_gift,
    count(*) FILTER (WHERE mut AND result = 'win') AS mut,
    count(*) FILTER (WHERE game = 'upgrade') AS up_n,
    count(*) FILTER (WHERE game = 'upgrade' AND result = 'win') AS up_win,
    count(*) FILTER (WHERE game = 'upgrade' AND result = 'win' AND (meta->>'chance')::numeric <= 0.5) AS up_win_50,
    count(*) FILTER (WHERE game = 'upgrade' AND result = 'win' AND (meta->>'chance')::numeric <= 0.25) AS up_win_25,
    count(*) FILTER (WHERE game = 'upgrade' AND result = 'win' AND (meta->>'chance')::numeric <= 0.1) AS up_win_10,
    count(*) FILTER (WHERE game = 'upgrade' AND result = 'win' AND (meta->>'chance')::numeric <= 0.05) AS up_win_5,
    count(*) FILTER (WHERE game = 'upgrade' AND result = 'win' AND (meta->>'chance')::numeric <= 0.01) AS up_win_1,
    count(*) FILTER (WHERE game = 'upgrade' AND result = 'win' AND (meta->>'chance')::numeric >= 0.749) AS up_win_75,
    coalesce(max(pv / stake) FILTER (WHERE game = 'upgrade' AND result = 'win' AND stake > 0), 0) AS up_mult,
    count(*) FILTER (WHERE game = 'crash') AS crash_n,
    count(*) FILTER (WHERE game = 'crash' AND result = 'win') AS crash_win,
    coalesce(max((meta->>'cashedAt')::numeric) FILTER (WHERE game = 'crash' AND result = 'win'), 0) AS crash_max,
    count(*) FILTER (WHERE game = 'crash' AND result = 'lose' AND (meta->>'crashPoint')::numeric <= 1.05) AS crash_low,
    count(*) FILTER (WHERE game = 'dice') AS dice_n,
    count(*) FILTER (WHERE game = 'dice' AND result = 'win') AS dice_win,
    count(*) FILTER (WHERE game = 'dice' AND result = 'win' AND (meta->>'multiplier')::numeric >= 3) AS dice_x3,
    count(*) FILTER (WHERE game = 'mines') AS mines_n,
    count(*) FILTER (WHERE game = 'mines' AND result = 'win') AS mines_win,
    coalesce(max((meta->>'picks')::int) FILTER (WHERE game = 'mines' AND result = 'win'), 0) AS mines_picks,
    count(*) FILTER (WHERE game = 'mines' AND result = 'win' AND (meta->>'mines')::int >= 10) AS mines_win10,
    count(*) FILTER (WHERE game = 'mines' AND result = 'win' AND (meta->>'mines')::int >= 20) AS mines_win20,
    coalesce(max((meta->>'multiplier')::numeric) FILTER (WHERE game = 'mines' AND result = 'win'), 0) AS mines_mult,
    count(*) FILTER (WHERE game = 'mines' AND meta ? 'bust' AND (meta->>'picks')::int = 0) AS mines_bust1,
    count(*) FILTER (WHERE game = 'fuse') AS fuse_n,
    count(*) FILTER (WHERE game = 'fuse' AND pv > stake) AS fuse_up,
    count(*) FILTER (WHERE game = 'fuse' AND (meta->>'multiplier')::numeric >= 1.5) AS fuse_x15,
    count(*) FILTER (WHERE game = 'battle') AS battle_n,
    count(*) FILTER (WHERE game = 'battle' AND result = 'win' AND meta->>'solo' IS NULL) AS battle_win,
    coalesce(sum(stake), 0) AS stake,
    coalesce(max(stake), 0) AS big_stake,
    coalesce(max(pv) FILTER (WHERE result = 'win'), 0) AS best,
    count(DISTINCT game) FILTER (WHERE game = ANY($2::text[]) AND stake > 0) AS games,
    count(*) FILTER (WHERE stake > 0) AS plays,
    count(DISTINCT (created_at AT TIME ZONE 'Europe/Moscow')::date) AS days,
    count(*) FILTER (WHERE stake > 0 AND extract(hour FROM created_at AT TIME ZONE 'Europe/Moscow') BETWEEN 3 AND 4) AS night
  FROM d GROUP BY user_id
)
SELECT u.id,
  to_jsonb(g) - 'user_id' AS games,
  floor(extract(epoch FROM now() - u.created_at) / 86400) AS age,
  (SELECT count(*) FROM quest_claims x WHERE x.user_id = u.id) AS quests,
  (SELECT count(*) FROM pass_claims x WHERE x.user_id = u.id) AS pass,
  (SELECT count(*) FROM users f WHERE f.referred_by = u.id) AS friends,
  (SELECT count(*) FROM star_payments p WHERE p.user_id = u.id AND p.credited > 0)
    + (SELECT count(*) FROM item_deposits x WHERE x.user_id = u.id AND x.status = 'credited') AS deposits,
  (SELECT coalesce(sum(p.credited), 0) FROM star_payments p WHERE p.user_id = u.id)
    + (SELECT coalesce(sum(x.credited), 0) FROM item_deposits x WHERE x.user_id = u.id AND x.status = 'credited') AS deposited,
  (SELECT count(*) FROM item_deposits x WHERE x.user_id = u.id AND x.status = 'credited') AS item_dep,
  (SELECT count(*) FROM withdrawals w WHERE w.user_id = u.id AND w.status = 'done') AS withdrawn,
  (SELECT count(*) FROM giveaway_winners x WHERE x.user_id = u.id) AS giveaway,
  (SELECT count(*) FROM squid_players x WHERE x.user_id = u.id) AS squid_play,
  (SELECT count(*) FROM squid_players x WHERE x.user_id = u.id AND x.place = 1) AS squid_win,
  (SELECT count(DISTINCT x.run_id) FROM sky_players x WHERE x.user_id = u.id) AS sky,
  (lower(trim(concat_ws(' ', u.first_name, u.last_name))) LIKE '%' || lower($3)) AS nick,
  (SELECT count(*) FROM user_achievements x WHERE x.user_id = u.id) AS ach
FROM users u LEFT JOIN g ON g.user_id = u.id
WHERE u.id = ANY($1::bigint[])`;

interface StatsRow {
  id: string;
  games: Record<string, string | number | null> | null;
  [k: string]: unknown;
}

export async function statsOf(db: Queryable, userIds: number[]): Promise<Map<number, AchStats>> {
  const out = new Map<number, AchStats>();
  if (!userIds.length) return out;
  const { rows } = await db.query<StatsRow>(STATS_SQL, [userIds, GAMES, NICK_TAG]);
  for (const r of rows) {
    const s: Record<string, number> = {};
    for (const [k, v] of Object.entries(r.games ?? {})) s[k] = Number(v ?? 0) || 0;
    for (const [k, v] of Object.entries(r)) {
      if (k === 'id' || k === 'games') continue;
      s[k] = typeof v === 'boolean' ? (v ? 1 : 0) : Number(v ?? 0) || 0;
    }
    out.set(num(r.id), s as AchStats);
  }
  return out;
}

/** Records whatever these players have newly earned; returns the new ids per player. */
export async function checkAchievements(db: Queryable, userIds: number[]): Promise<Map<number, string[]>> {
  const stats = await statsOf(db, userIds);
  const fresh = new Map<number, string[]>();
  for (const [id, s] of stats) {
    const earned = earnedBy(s);
    // The «collector» ones count everything the player will hold after this pass.
    const total = Math.max(s.ach ?? 0, earned.length);
    for (const a of ACHIEVEMENTS) if (a.stat === 'ach' && total >= a.goal) earned.push(a.id);
    if (!earned.length) continue;
    const { rows } = await db.query<{ ach: string }>(
      `INSERT INTO user_achievements (user_id, ach) SELECT $1, unnest($2::text[]) ON CONFLICT DO NOTHING RETURNING ach`,
      [id, earned],
    );
    if (rows.length) {
      fresh.set(id, rows.map((r) => r.ach));
      touch(id, 'me');
    }
  }
  return fresh;
}

/** The tick: everybody with a new drop since the last pass (at most 300 players a run). */
export async function achievementsTick() {
  const row = await one<{ cursor: string | null; top: string | null }>(
    `SELECT (SELECT (value #>> '{}') FROM settings WHERE key = 'ach_cursor') AS cursor, (SELECT max(id) FROM drops) AS top`,
  );
  const top = num(row?.top);
  if (row?.cursor === null || row?.cursor === undefined) {
    await q(`INSERT INTO settings (key, value) VALUES ('ach_cursor', to_jsonb($1::bigint)) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [top]);
    return { checked: 0 };
  }
  const from = num(row.cursor);
  if (top <= from) return { checked: 0, sent: await sendAchievementNews() };
  const users = (
    await q<{ user_id: string; last: string }>(
      `SELECT user_id, max(id) AS last FROM drops WHERE id > $1 AND id <= $2 AND NOT demo GROUP BY user_id ORDER BY max(id) LIMIT 300`,
      [from, top],
    )
  ).map((r) => ({ id: num(r.user_id), last: num(r.last) }));
  // With more than 300 players the cursor stops at the last one checked, the rest come next minute.
  const upTo = users.length === 300 ? users[users.length - 1]!.last : top;
  const fresh = users.length ? await checkAchievements(db, users.map((u) => u.id)) : new Map();
  await q(`UPDATE settings SET value = to_jsonb($1::bigint) WHERE key = 'ach_cursor'`, [upTo]);
  return { checked: users.length, earned: [...fresh.values()].reduce((n, l) => n + l.length, 0), sent: await sendAchievementNews() };
}

/** One bot message per player with what they earned since the last one (at most 25 players a run). */
async function sendAchievementNews() {
  const rows = await q<{ user_id: string; list: string[] }>(
    `WITH due AS (
       SELECT user_id FROM user_achievements WHERE notified_at IS NULL GROUP BY user_id ORDER BY min(created_at) LIMIT 25
     )
     UPDATE user_achievements a SET notified_at = now() FROM due
     WHERE a.user_id = due.user_id AND a.notified_at IS NULL
     RETURNING a.user_id, a.ach AS list`,
  );
  const by = new Map<number, string[]>();
  for (const r of rows) by.set(num(r.user_id), [...(by.get(num(r.user_id)) ?? []), r.list as unknown as string]);
  await Promise.all(
    [...by].map(([id, list]) => {
      const items = list.map((x) => ACH_BY_ID.get(x)).filter((a) => !!a);
      if (!items.length) return null;
      const lines = items.slice(0, 8).map((a) => `🏆 <b>${escapeHtml(a!.title)}</b> — ${escapeHtml(a!.desc)}`);
      if (items.length > 8) lines.push(`…и ещё ${items.length - 8}`);
      const head = items.length === 1 ? 'Новое достижение!' : `Новые достижения: ${items.length}`;
      return botApi('sendMessage', {
        chat_id: id,
        parse_mode: 'HTML',
        text: [`<b>${head}</b>`, ...lines, '', 'Титул можно надеть в профиле → «Достижения».'].join('\n'),
      }).catch(() => null);
    }),
  );
  return by.size;
}

/** The page: every achievement with the player's progress, how many players hold it, the worn one. */
export async function achievementsState(v: Viewer) {
  await tx((c) => checkAchievements(c, [v.id]));
  const [stats, mine, holders, worn] = await Promise.all([
    statsOf(db, [v.id]),
    q<{ ach: string; created_at: string }>('SELECT ach, created_at FROM user_achievements WHERE user_id = $1', [v.id]),
    q<{ ach: string; n: string; total: string }>(
      `SELECT ach, count(*) AS n, (SELECT count(*) FROM users) AS total FROM user_achievements GROUP BY ach`,
    ),
    one<{ ach_title: string | null }>('SELECT ach_title FROM users WHERE id = $1', [v.id]),
  ]);
  const s = stats.get(v.id) ?? {};
  const got = new Map(mine.map((m) => [m.ach, new Date(m.created_at).getTime()]));
  const total = Math.max(1, num(holders[0]?.total));
  const share = new Map(holders.map((h) => [h.ach, Math.round((1000 * num(h.n)) / total) / 10]));
  return {
    worn: worn?.ach_title ?? null,
    items: ACHIEVEMENTS.map((a) => {
      const at = got.get(a.id) ?? null;
      const hidden = a.secret && !at;
      return {
        id: a.id,
        group: a.group,
        tier: a.tier,
        title: hidden ? '???' : a.title,
        desc: hidden ? 'Секретное достижение — узнаешь, когда получишь' : a.desc,
        icon: hidden ? null : a.icon,
        secret: !!a.secret,
        goal: a.goal,
        value: hidden ? null : Math.min(a.goal, Math.floor((s[a.stat] ?? 0) * 100) / 100),
        at,
        percent: share.get(a.id) ?? 0,
      };
    }),
  };
}

/** Wear an earned achievement's title (or none). */
export async function wearAchievement(v: Viewer, body: { id?: unknown }) {
  const id = body.id === null || body.id === undefined || body.id === '' ? null : String(body.id);
  if (id !== null) {
    if (!ACH_BY_ID.has(id)) throw bad('invalid', 'Нет такого достижения');
    const has = await one('SELECT 1 FROM user_achievements WHERE user_id = $1 AND ach = $2', [v.id, id]);
    if (!has) throw bad('locked', 'Это достижение ещё не получено');
  }
  await q('UPDATE users SET ach_title = $2 WHERE id = $1', [v.id, id]);
  touch(v.id, 'me');
  return { worn: id };
}

/** The worn title for the profile and other players: name, description, tier, icon. */
export function wornTitle(id: string | null | undefined) {
  const a = id ? ACH_BY_ID.get(id) : undefined;
  return a ? { id: a.id, title: a.title, desc: a.desc, tier: a.tier, icon: a.icon } : null;
}
