/**
 * «Ежедневный вход» (2026-11-14, the owner: «все делай»): 7 days in a row, the reward grows; a missed day starts over,
 * after day 7 it starts again from day 1. Tickets only (≈ 0.12 B each, `TICKET_VALUE`): 56 a week ≈ 6.7 B, paid out of
 * the edge of the day's own play — a day counts only for a player who has deposited and made a real stake that MSK day,
 * so twinks can't farm it and the stake's edge (12 % of even a 10 B case = 1.2 B) covers the day's tickets.
 */
import { dayIndex } from './quests';

export const DAILY_REWARDS = [3, 4, 5, 6, 8, 10, 20] as const;

export interface DailyView {
  /** The day (1…7) the next claim is — or today's, once claimed. */
  day: number;
  claimed: boolean;
  reward: number;
}

/** What today looks like from the stored streak (the last claimed day number and its MSK day index). */
export function dailyView(streak: number, lastDay: number | null, now = Date.now()): DailyView {
  const today = dayIndex(now);
  if (lastDay === today && streak >= 1) return { day: streak, claimed: true, reward: DAILY_REWARDS[streak - 1]! };
  const day = lastDay === today - 1 && streak >= 1 ? (streak % DAILY_REWARDS.length) + 1 : 1;
  return { day, claimed: false, reward: DAILY_REWARDS[day - 1]! };
}
