/**
 * Media coins (MC, 2026-11-04, the owner: «награды медиек — в медиа-койнах, выводятся каждую субботу на реальные
 * монеты; медиа-мерчант с брейнротами за медиа-койны»). Everything a media earns in the partner programme is MC:
 * an admin pays a reviewed video/stream, a level's one-time reward, and the referral piggy bank (+5 MC for every friend
 * who joined by the media's link or code and made a first deposit ≥ REF_DEPOSIT_MIN — a sign-up alone pays nothing,
 * or twinks would farm it). MC buy real brainrots in the Media Merchant or turn into coins 1:1 on Saturdays (MSK);
 * either way it is a free credit, so it is wagered like every bonus.
 */
export const MC_PER_ACTIVE_FRIEND = 5;
/**
 * The piggy bank's second stream (2026-11-05, the owner: «медиа от траты/проигрыша своих подписчиков зарабатывали»): a
 * share of what the partner's friends LOST in cases and battles (stakes − what they won, non-demo) — counted per MSK day,
 * paid once by the tick the next day. From the house's edge, never from deposits: a friend who wins back pays nothing.
 */
export const MC_LOSS_SHARE = 0.03;
/** 1 MC = this many coins at the Saturday cash-out. */
export const MC_RATE = 1;
export const MC_CASHOUT_MIN = 20;

/** Saturday in Moscow (UTC+3, no DST). */
export const isMskSaturday = (now = Date.now()) => new Date(now + 3 * 3_600_000).getUTCDay() === 6;
/** The Saturday (MSK date) a moment belongs to — one cash-out per Saturday. */
export const mskDay = (now = Date.now()) => new Date(now + 3 * 3_600_000).toISOString().slice(0, 10);
export function nextMskSaturday(now = Date.now()): number {
  const msk = new Date(now + 3 * 3_600_000);
  const days = (6 - msk.getUTCDay() + 7) % 7 || 7;
  const sat = Date.UTC(msk.getUTCFullYear(), msk.getUTCMonth(), msk.getUTCDate() + days) - 3 * 3_600_000;
  return isMskSaturday(now) ? now : sat;
}

/**
 * What the review screen suggests for a video or a stream (the admin decides): views count a little, the audience it
 * really brought counts most — friends who joined within 3 days after it and made a deposit, and what they deposited.
 */
export function suggestMc(s: { views: number | null; joined: number; active: number; deposits: number }): number {
  const byViews = Math.min(100, Math.floor((s.views ?? 0) / 500));
  const byFriends = s.active * 5 + Math.floor(s.deposits * 0.03);
  return Math.max(0, Math.min(500, byViews + byFriends + (s.joined > 0 ? 2 : 0)));
}

export interface MerchantItem {
  id: number;
  brainrotId: string;
  name: string;
  image: string;
  price: number;
  /** Catalog value of the brainrot (B). */
  value: number;
  /** null = unlimited. */
  stock: number | null;
  sold: number;
}
