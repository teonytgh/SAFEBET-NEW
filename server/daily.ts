/** «Ежедневный вход» — rules in shared/daily.ts. One claim per MSK day under the player's row lock. */
import { DAILY_REWARDS, dailyView, type DailyView } from '../shared/daily';
import { dayIndex, dayStart } from '../shared/quests';
import { assertActive, type Viewer } from './auth';
import { num, tx } from './db';
import { bad } from './errors';

export async function claimDaily(v: Viewer): Promise<{ daily: DailyView; reward: number }> {
  assertActive(v);
  const now = Date.now();
  return tx(async (c) => {
    const u = (await c.query<{ login_streak: number; login_day: number | null }>('SELECT login_streak, login_day FROM users WHERE id = $1 FOR UPDATE', [v.id])).rows[0]!;
    const view = dailyView(u.login_streak, u.login_day, now);
    if (view.claimed) throw bad('claimed', 'Сегодня уже забрано — приходи завтра');
    const { rows } = await c.query<{ deposited: string; played: string }>(
      `SELECT (SELECT coalesce(sum(credited), 0) FROM star_payments WHERE user_id = $1)
            + (SELECT coalesce(sum(credited), 0) FROM item_deposits WHERE user_id = $1 AND status = 'credited') AS deposited,
              (SELECT coalesce(sum(stake_value), 0) FROM drops WHERE user_id = $1 AND NOT demo AND stake_value > 0 AND created_at >= to_timestamp($2 / 1000.0)) AS played`,
      [v.id, dayStart(dayIndex(now))],
    );
    if (num(rows[0]!.deposited) <= 0) throw bad('need_deposit', 'Ежедневный вход открывается после первого пополнения');
    if (num(rows[0]!.played) <= 0) throw bad('need_play', 'Сыграй сегодня хоть раз — и забирай награду дня');
    const reward = DAILY_REWARDS[view.day - 1]!;
    await c.query('UPDATE users SET login_streak = $2, login_day = $3, tickets = tickets + $4 WHERE id = $1', [v.id, view.day, dayIndex(now), reward]);
    return { daily: { day: view.day, claimed: true, reward }, reward };
  });
}
