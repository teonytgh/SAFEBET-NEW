import { HOUSE_GAMES, weekIndex, weekStart } from '../shared/bonuses';
import { round2 } from '../shared/money';
import { FRIEND_QUEST_TURNOVER, QUESTS, dayIndex, dayStart, type Quest, type QuestView } from '../shared/quests';
import { assertActive, type Viewer } from './auth';
import { ensureSchema } from './autoMigrate';
import { num, tx, type Queryable } from './db';
import { addCoins } from './economy';
import { bad, notFound } from './errors';
import { str } from './validate';

const HOUSE = HOUSE_GAMES.map((g) => `'${g}'`).join(', ');

/** The current period of a quest: its key (for the once-only claim), start and end. */
function period(q: Quest, now: number) {
  if (q.kind === 'daily') {
    const d = dayIndex(now);
    return { key: `d${d}`, from: dayStart(d), to: dayStart(d + 1) };
  }
  const w = weekIndex(now);
  return { key: `w${w}`, from: weekStart(w), to: weekStart(w + 1) };
}

interface ProgressRow {
  d_case: string;
  d_upgrade: string;
  d_battle: string;
  w_case: string;
  w_upgrade: string;
  w_battle: string;
  friends: string;
  days: string;
  claims: { quest: string; period: string }[] | null;
}

/** Everything the quests need in one round trip: paid stakes per game today and this week, friends, days, claims. */
async function progressOf(c: Queryable, userId: number, now: number) {
  const day = dayStart(dayIndex(now));
  const week = weekStart(weekIndex(now));
  const staked = (game: string, from: string) =>
    `(SELECT coalesce(sum(stake_value), 0) FROM drops WHERE user_id = $1 AND game = '${game}' AND stake_value > 0 AND created_at >= ${from})`;
  const { rows } = await c.query<ProgressRow>(
    `SELECT ${staked('case', '$2')} AS d_case, ${staked('upgrade', '$2')} AS d_upgrade, ${staked('battle', '$2')} AS d_battle,
       ${staked('case', '$3')} AS w_case, ${staked('upgrade', '$3')} AS w_upgrade, ${staked('battle', '$3')} AS w_battle,
       (SELECT count(*) FROM users f WHERE f.referred_by = $1 AND
          (SELECT coalesce(sum(d.stake_value), 0) FROM drops d WHERE d.user_id = f.id AND d.game IN (${HOUSE}) AND d.stake_value > 0 AND d.created_at >= $3) >= $4) AS friends,
       (SELECT count(DISTINCT period) FROM quest_claims WHERE user_id = $1 AND quest LIKE 'd-%' AND created_at >= $3) AS days,
       (SELECT json_agg(json_build_object('quest', quest, 'period', period)) FROM quest_claims WHERE user_id = $1 AND created_at >= $3 - interval '1 day') AS claims`,
    [userId, new Date(day), new Date(week), FRIEND_QUEST_TURNOVER],
  );
  const r = rows[0]!;
  const value = (q: Quest): number => {
    const k = q.kind === 'daily' ? 'd' : 'w';
    switch (q.metric) {
      case 'case':
      case 'upgrade':
      case 'battle':
        return num(r[`${k}_${q.metric}` as keyof ProgressRow]);
      case 'friend':
        return num(r.friends);
      case 'days':
        return num(r.days);
    }
  };
  const claimed = new Set((r.claims ?? []).map((x) => `${x.quest}:${x.period}`));
  return QUESTS.map((q): QuestView => {
    const p = period(q, now);
    return { ...q, progress: round2(value(q)), claimed: claimed.has(`${q.id}:${p.key}`), endsAt: p.to };
  });
}

export async function questsState(v: Viewer) {
  await ensureSchema();
  return tx((c) => progressOf(c, v.id, Date.now()));
}

/** Takes a finished quest's reward, once per period (the primary key settles double taps). */
export async function claimQuest(v: Viewer, idParam: string) {
  assertActive(v);
  await ensureSchema();
  const id = str(idParam, 'задание', 1, 40);
  const quest = QUESTS.find((q) => q.id === id);
  if (!quest) throw notFound('Такого задания нет');
  return tx(async (c) => {
    const now = Date.now();
    const view = (await progressOf(c, v.id, now)).find((q) => q.id === id)!;
    if (view.claimed) throw bad('claimed', 'Награда за это задание уже получена');
    if (view.progress < quest.target) throw bad('not_done', 'Задание ещё не выполнено');
    const ins = await c.query('INSERT INTO quest_claims (user_id, quest, period, reward) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING RETURNING 1', [
      v.id,
      quest.id,
      period(quest, now).key,
      quest.reward,
    ]);
    if (!ins.rows.length) throw bad('claimed', 'Награда за это задание уже получена');
    await addCoins(c, v.id, quest.reward);
    return { reward: quest.reward, quests: await progressOf(c, v.id, now) };
  });
}
