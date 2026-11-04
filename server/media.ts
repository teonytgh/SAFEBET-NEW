import type { Viewer } from './auth';
import { auditOf } from './audit';
import { num, q } from './db';
import { forbidden } from './errors';
import { referralSummary } from './referrals';
import { getUser } from './users';

/**
 * «Медиа-панель» (2026-11-04, the owner: «когда выдал кому-то медиа — у него как админ-панель кнопка, там обзор: что
 * получил, что сделал»). For players an admin marked as media (`users.media_platform`, admin «Медиа») and for admins.
 * Only the viewer's OWN data: what they were given and by whom, what they played and won, what their audience brought
 * (friends by Telegram name only — never IDs or @usernames, as the privacy policy promises), and day-by-day numbers.
 */
export async function mediaReport(v: Viewer) {
  const user = await getUser(v.id);
  if (!user?.media_platform && !v.isAdmin) throw forbidden('Медиа-панель открывают только медиа-партнёры');
  const [refs, audit, days] = await Promise.all([
    referralSummary(v),
    auditOf(v.id),
    // The last 14 days of the audience: friends joined, deposits they made, what it paid the media.
    q<{ day: string; joined: number; deposits: string; earned: string }>(
      `WITH d AS (SELECT generate_series((now() AT TIME ZONE 'Europe/Moscow')::date - 13, (now() AT TIME ZONE 'Europe/Moscow')::date, '1 day')::date AS day)
       SELECT to_char(d.day, 'YYYY-MM-DD') AS day,
         (SELECT count(*)::int FROM users f WHERE f.referred_by = $1 AND (f.referred_at AT TIME ZONE 'Europe/Moscow')::date = d.day) AS joined,
         (SELECT coalesce(sum(p.credited), 0) FROM star_payments p JOIN users f ON f.id = p.user_id WHERE f.referred_by = $1 AND (p.created_at AT TIME ZONE 'Europe/Moscow')::date = d.day)
           + (SELECT coalesce(sum(x.credited), 0) FROM item_deposits x JOIN users f ON f.id = x.user_id WHERE f.referred_by = $1 AND x.status = 'credited' AND (x.updated_at AT TIME ZONE 'Europe/Moscow')::date = d.day) AS deposits,
         (SELECT coalesce(sum(r.amount), 0) FROM ref_payouts r WHERE r.referrer_id = $1 AND (r.created_at AT TIME ZONE 'Europe/Moscow')::date = d.day) AS earned
       FROM d ORDER BY d.day`,
      [v.id],
    ),
  ]);
  return {
    platform: user?.media_platform ?? null,
    refs,
    money: audit.money,
    games: audit.games,
    free: audit.free,
    other: audit.other,
    top: audit.top.slice(0, 8),
    gifts: audit.gifts,
    friends: {
      count: audit.friends.count,
      deposited: audit.friends.deposited,
      empty: audit.friends.empty,
      list: audit.friends.list.slice(0, 30).map(({ name, at, deposited, staked }) => ({ name, at, deposited, staked })),
    },
    days: days.map((d) => ({ day: d.day, joined: d.joined, deposits: num(d.deposits), earned: num(d.earned) })),
  };
}
