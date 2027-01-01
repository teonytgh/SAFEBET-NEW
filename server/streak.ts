import { FRAMES } from '../shared/frames';
import { mskDay } from '../shared/mediaCoins';
import { assertActive, type Viewer } from './auth';
import { num, one } from './db';
import { bad } from './errors';
import type { UserRow } from './users';
import { str, type Body } from './validate';

/**
 * The day streak (2027-01): MSK days in a row with the app open. Cosmetic only — the best run opens avatar frames
 * (shared/frames.ts); no coins, tickets or odds, no reminders, and a missed day simply starts a new run at 1.
 *
 * Counted by the day's first GET /api/me: the profile's own read already carries `streak_last`, so the rest of the day costs
 * nothing, and the UPDATE's condition makes two phones opening at once count one day.
 */
export async function countDay(v: Viewer, user: UserRow, visit: boolean): Promise<{ days: number; best: number }> {
  const today = mskDay();
  const now = { days: num(user.streak_days ?? 0), best: num(user.streak_best ?? 0) };
  // Not before the 18+ screen, and not for a frozen account.
  if (!visit || !v.termsOk || v.frozen || user.streak_last === today) return now;
  const row = await one<{ streak_days: number; streak_best: number }>(
    `UPDATE users SET streak_last = $2::date,
       streak_days = CASE WHEN streak_last = $2::date - 1 THEN streak_days + 1 ELSE 1 END,
       streak_best = greatest(streak_best, CASE WHEN streak_last = $2::date - 1 THEN streak_days + 1 ELSE 1 END)
     WHERE id = $1 AND streak_last IS DISTINCT FROM $2::date RETURNING streak_days, streak_best`,
    [v.id, today],
  );
  if (row) return { days: num(row.streak_days), best: num(row.streak_best) };
  // Another request of this player counted the day a moment ago: the next read has its number.
  return { days: Math.max(1, now.days), best: Math.max(1, now.best) };
}

/** Wears an opened frame, or takes it off (`id: null`). Opened = the best run has reached its days; it never closes again. */
export async function wearFrame(v: Viewer, body: Body) {
  assertActive(v);
  const id = body.id === null ? null : str(body.id, 'рамка', 1, 24);
  const frame = id === null ? null : FRAMES.find((f) => f.id === id);
  if (frame === undefined) throw bad('invalid', 'Такой рамки нет');
  const row = await one('UPDATE users SET frame = $2::text WHERE id = $1 AND ($2::text IS NULL OR streak_best >= $3) RETURNING id', [v.id, id, frame?.days ?? 0]);
  if (!row) throw bad('frame_locked', `Эта рамка открывается на ${frame!.days}-й день подряд`);
  return { frame: id };
}
