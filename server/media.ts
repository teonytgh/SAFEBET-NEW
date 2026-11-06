import { assertActive, type Viewer } from './auth';
import { auditOf } from './audit';
import { ensureSchema } from './autoMigrate';
import { num, one, q, tx } from './db';
import { addCoins, giveItems } from './economy';
import { bad, forbidden, notFound } from './errors';
import { maxSubscribers, myChannels } from './mediaChannels';
import { referralSummary } from './referrals';
import { addMediaCoins, mediaCoinsInfo } from './mediaCoins';
import { myPromoRequests } from './mediaPromo';
import { getUser } from './users';
import { int, money, str } from './validate';
import {
  MEDIA_DEMO_BRAINROT_FALLBACK,
  MEDIA_DEMO_BRAINROT_ID,
  MEDIA_DEMO_BRAINROTS_PER_DAY,
  MEDIA_DEMO_COINS_MAX,
  MEDIA_LEVELS,
  earnedMediaLevel,
  mediaKindOf,
  mediaLevel,
  mediaLevels,
} from '../shared/media';
import { round2 } from '../shared/money';

/** A media player's row (or a refusal): media status, current level. */
async function mediaOf(v: Viewer) {
  await ensureSchema();
  const row = await one<{ media_platform: string | null; media_level: number | null; demo_balance: string }>(
    'SELECT media_platform, media_level, demo_balance FROM users WHERE id = $1',
    [v.id],
  );
  if (!row?.media_platform) throw forbidden('Это доступно только медиа-партнёрам');
  return { platform: row.media_platform, level: row.media_level ?? 1, demoBalance: num(row.demo_balance) };
}

const demoCap = async () =>
  num((await one<{ price: string }>('SELECT price FROM brainrots WHERE id = $1', [MEDIA_DEMO_BRAINROT_ID]))?.price) || MEDIA_DEMO_BRAINROT_FALLBACK;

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
         (SELECT coalesce(sum(r.amount), 0) FROM ref_payouts r WHERE r.referrer_id = $1 AND (r.created_at AT TIME ZONE 'Europe/Moscow')::date = d.day)
           + (SELECT coalesce(sum(r.amount), 0) FROM ref_revshare r WHERE r.referrer_id = $1 AND (r.week_end AT TIME ZONE 'Europe/Moscow')::date = d.day) AS earned
       FROM d ORDER BY d.day`,
      [v.id],
    ),
  ]);
  // The level: what the audience earned, raised in the database (never lowered by it — an admin may lower it).
  let level = user?.media_level ?? (user?.media_platform ? 1 : 0);
  // Tasks (2026-11-04, the owner: «каждый уровень — задания, а не халява»): friends with a deposit, their net
  // deposits and, for video creators, videos/streams an admin approved. A channel's size alone no longer levels up.
  const kind = mediaKindOf(user?.media_platform);
  const [subs, channels, approvedRow, mc, promoRequests] = await Promise.all([
    maxSubscribers(v.id),
    myChannels(v.id).catch(() => ({ channels: [], videos: [] })),
    one<{ n: string }>(`SELECT count(*) AS n FROM media_videos WHERE user_id = $1 AND status = 'approved'`, [v.id]).catch(() => undefined),
    user?.media_platform ? mediaCoinsInfo(v.id) : Promise.resolve(null),
    myPromoRequests(v.id),
  ]);
  const approved = num(approvedRow?.n);
  const earned = earnedMediaLevel(kind, { active: refs.active, netDeposits: round2(refs.deposits - refs.withdrawals), approved });
  if (user?.media_platform && earned > level) {
    await q('UPDATE users SET media_level = $2 WHERE id = $1 AND coalesce(media_level, 0) < $2', [v.id, earned]);
    level = earned;
  }
  const [claims, grantsToday, cap] = await Promise.all([
    q<{ level: number }>('SELECT level FROM media_claims WHERE user_id = $1', [v.id]),
    one<{ n: string }>(`SELECT count(*) AS n FROM media_grants WHERE user_id = $1 AND kind = 'brainrot' AND created_at > now() - interval '24 hours'`, [v.id]),
    demoCap(),
  ]);
  return {
    platform: user?.media_platform ?? null,
    kind,
    mc,
    promoRequests,
    levels: mediaLevels(kind),
    media: {
      approved,
      level,
      earned,
      active: refs.active,
      netDeposits: round2(refs.deposits - refs.withdrawals),
      claimed: claims.map((c) => c.level),
      demoBalance: audit.money.demoBalance,
      demoCoinsMax: MEDIA_DEMO_COINS_MAX,
      demoBrainrotMax: cap,
      subscribers: subs,
      demoBrainrotsLeft: Math.max(0, MEDIA_DEMO_BRAINROTS_PER_DAY - num(grantsToday?.n)),
    },
    refs,
    money: audit.money,
    free: audit.free,
    other: audit.other,
    gifts: audit.gifts,
    friends: {
      count: audit.friends.count,
      deposited: audit.friends.deposited,
      empty: audit.friends.empty,
      list: audit.friends.list.slice(0, 30).map(({ name, at, deposited, staked }) => ({ name, at, deposited, staked })),
    },
    channels: channels.channels,
    videos: channels.videos,
    days: days.map((d) => ({ day: d.day, joined: d.joined, deposits: num(d.deposits), earned: num(d.earned) })),
  };
}

/** A level's one-time reward: real coins (wagered ×bonus) and tickets. Once per level, only once it is reached. */
export async function claimMediaReward(v: Viewer, body: Record<string, unknown>) {
  assertActive(v);
  const m = await mediaOf(v);
  const level = int(body.level, 'уровень', 1, 4);
  if (level > m.level) throw bad('locked', 'Этот уровень ещё не открыт');
  const l = mediaLevel(level, mediaKindOf(m.platform));
  return tx(async (c) => {
    const ins = await c.query('INSERT INTO media_claims (user_id, level, coins, tickets) VALUES ($1, $2, $3, 0) ON CONFLICT DO NOTHING', [v.id, level, l.rewardMc]);
    if (!ins.rowCount) throw bad('claimed', 'Награда этого уровня уже получена');
    // Paid in media coins (2026-11-04).
    await addMediaCoins(c, v.id, l.rewardMc, 'level', String(level));
    return { level, mc: l.rewardMc };
  });
}

/** Level 3+: top the demo balance up (it never leaves the game), up to MEDIA_DEMO_COINS_MAX held. */
export async function mediaDemoCoins(v: Viewer, body: Record<string, unknown>) {
  assertActive(v);
  const m = await mediaOf(v);
  if (m.level < 3) throw bad('locked', 'Демо-баланс открывается на 3-м уровне медиа');
  const amount = money(body.amount, 'сумма');
  return tx(async (c) => {
    const { rows } = await c.query<{ demo_balance: string }>('SELECT demo_balance FROM users WHERE id = $1 FOR UPDATE', [v.id]);
    const room = round2(MEDIA_DEMO_COINS_MAX - num(rows[0]?.demo_balance));
    if (amount > room) throw bad('demo_cap', room > 0 ? `Можно добавить ещё ${room} B демо (всего до ${MEDIA_DEMO_COINS_MAX})` : `Демо-баланс уже ${MEDIA_DEMO_COINS_MAX} B`);
    await addCoins(c, v.id, amount, true);
    await c.query(`UPDATE users SET wallet_mode = 'demo' WHERE id = $1`, [v.id]);
    await c.query(`INSERT INTO media_grants (user_id, kind, amount) VALUES ($1, 'coins', $2)`, [v.id, amount]);
    return { amount };
  });
}

/** Level 2+: a demo brainrot up to Dragon Cannelloni's price, MEDIA_DEMO_BRAINROTS_PER_DAY a day. */
export async function mediaDemoBrainrot(v: Viewer, body: Record<string, unknown>) {
  assertActive(v);
  const m = await mediaOf(v);
  if (m.level < 2) throw bad('locked', 'Демо-брейнроты открываются на 2-м уровне медиа');
  const b = await one<{ id: string; name: string; price: string }>(
    `SELECT id, name, price FROM brainrots WHERE id = $1 AND status <> 'deleted' AND kind = 'brainrot'`,
    [str(body.brainrotId, 'брейнрот', 1, 80)],
  );
  if (!b) throw notFound('Брейнрот не найден');
  const cap = await demoCap();
  if (num(b.price) > cap) throw bad('too_dear', `Демо-брейнроты — до ${cap} B (Dragon Cannelloni)`);
  return tx(async (c) => {
    // Serialise one media's grants so the daily cap can't be raced.
    await c.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [v.id]);
    const { rows } = await c.query<{ n: string }>(
      `SELECT count(*) AS n FROM media_grants WHERE user_id = $1 AND kind = 'brainrot' AND created_at > now() - interval '24 hours'`,
      [v.id],
    );
    if (num(rows[0]?.n) >= MEDIA_DEMO_BRAINROTS_PER_DAY) throw bad('daily_cap', `Не больше ${MEDIA_DEMO_BRAINROTS_PER_DAY} демо-брейнротов в сутки`);
    await giveItems(c, v.id, b.id, 'media', 1, true);
    await c.query(`INSERT INTO media_grants (user_id, kind, brainrot_id, amount) VALUES ($1, 'brainrot', $2, $3)`, [v.id, b.id, b.price]);
    return { brainrotId: b.id, name: b.name };
  });
}

/** Admins: set a media's level by hand (it may also lower it); a player who isn't media is refused. */
export async function setMediaLevel(admin: Viewer, idParam: string, body: Record<string, unknown>) {
  await ensureSchema();
  const id = int(idParam, 'ID');
  const level = int(body.level, 'уровень', 1, 4);
  return tx(async (c) => {
    const { rows } = await c.query<{ media_platform: string | null }>('SELECT media_platform FROM users WHERE id = $1 FOR UPDATE', [id]);
    if (!rows[0]) throw notFound('Игрок не найден');
    if (!rows[0].media_platform) throw bad('not_media', 'Сначала выдай статус медиа');
    await c.query('UPDATE users SET media_level = $2 WHERE id = $1', [id, level]);
    await c.query(`INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, 'media_level', $2, $3::jsonb)`, [admin.id, id, JSON.stringify({ level })]);
    return { level, name: MEDIA_LEVELS[level - 1]!.name };
  });
}
