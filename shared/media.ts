/**
 * Media levels (2026-11-04, the owner: «4 уровня медиа, сам его достигаешь, за левелы что-то открывается, но чтобы не в
 * минус; на 3-м — выдача себе демо-баланса до 100 000, на 2-м — брейны до Dragon Cannelloni; уровень можно выдать
 * через админку»).
 *
 * A level is reached by what the media's audience really brought (friends who deposited, their net deposits) or set by
 * an admin. Everything a level opens either costs the house nothing (demo coins and demo brainrots never leave the game;
 * the «⭐ медиа» mark in the withdrawal queue) or is paid out of the edge on the deposits it took to get there: each
 * reward is ≤ 1 % of the audience deposits its level needs, wagered ×bonus like every free credit, and the higher
 * referral percent applies to new deposits of the media's friends only (never above the partner cap).
 */
export type MediaKind = 'video' | 'telegram';
/** A Telegram channel owner earns on referrals only; every other platform is a video/stream creator. */
export const mediaKindOf = (platform: string | null | undefined): MediaKind => (platform === 'telegram' ? 'telegram' : 'video');

export interface MediaLevel {
  level: 1 | 2 | 3 | 4;
  name: string;
  /** Tasks: friends who deposited (first deposit ≥ REF_DEPOSIT_MIN), their net deposits, reviewed and approved
   * videos/streams (video creators only). All must be done. */
  needActive: number;
  needDeposits: number;
  needApproved: number;
  /** One-time reward in media coins. */
  rewardMc: number;
  /** Referral percent from this level on (the usual level percent if that is higher; a partner's own percent wins). */
  refPercent: number;
  perks: string[];
}

/** Video/stream creators (YouTube, Twitch, TikTok). */
const VIDEO_LEVELS: MediaLevel[] = [
  { level: 1, name: 'Новичок', needActive: 0, needDeposits: 0, needApproved: 0, rewardMc: 0, refPercent: 5, perks: ['Медиа-панель, медиа-мерчант, чат персонала', '+5 MC за каждого друга с первым пополнением', 'Приоритет в очереди выводов'] },
  { level: 2, name: 'Автор', needActive: 5, needDeposits: 1_000, needApproved: 2, rewardMc: 10, refPercent: 6, perks: ['Демо-брейнроты себе — до Dragon Cannelloni, 10 в день', '6% с пополнений друзей', '10 MC'] },
  { level: 3, name: 'Стример', needActive: 25, needDeposits: 10_000, needApproved: 6, rewardMc: 50, refPercent: 8, perks: ['Демо-баланс себе — до 100 000 B', '8% с пополнений друзей', '50 MC'] },
  { level: 4, name: 'Звезда', needActive: 100, needDeposits: 50_000, needApproved: 15, rewardMc: 200, refPercent: 10, perks: ['Первым в очереди выводов (⭐ медиа)', '10% с пополнений друзей', '200 MC'] },
];

/** Telegram channel owners: referrals only, so the audience tasks are larger and there are no video tasks. */
const TELEGRAM_LEVELS: MediaLevel[] = [
  { level: 1, name: 'Канал', needActive: 0, needDeposits: 0, needApproved: 0, rewardMc: 0, refPercent: 5, perks: ['Медиа-панель, медиа-мерчант, чат персонала', '+5 MC за каждого друга с первым пополнением', 'Приоритет в очереди выводов'] },
  { level: 2, name: 'Паблик', needActive: 10, needDeposits: 2_000, needApproved: 0, rewardMc: 10, refPercent: 6, perks: ['6% с пополнений друзей', '10 MC'] },
  { level: 3, name: 'Сеть', needActive: 40, needDeposits: 15_000, needApproved: 0, rewardMc: 50, refPercent: 8, perks: ['8% с пополнений друзей', '50 MC'] },
  { level: 4, name: 'Медиахолдинг', needActive: 150, needDeposits: 75_000, needApproved: 0, rewardMc: 200, refPercent: 10, perks: ['Первым в очереди выводов (⭐ медиа)', '10% с пополнений друзей', '200 MC'] },
];

export const mediaLevels = (kind: MediaKind) => (kind === 'telegram' ? TELEGRAM_LEVELS : VIDEO_LEVELS);
/** Kept for imports that only need the video ladder's names. */
export const MEDIA_LEVELS = VIDEO_LEVELS;

/** Demo coins a level-3+ media may hold at most (self-grants top up to this). */
export const MEDIA_DEMO_COINS_MAX = 100_000;
/** The dearest demo brainrot a level-2+ media can give themselves: Dragon Cannelloni's catalog price (fallback). */
export const MEDIA_DEMO_BRAINROT_ID = 'dragon-cannelloni';
export const MEDIA_DEMO_BRAINROT_FALLBACK = 24_000;
export const MEDIA_DEMO_BRAINROTS_PER_DAY = 10;

/** The level the tasks have earned (1 for any media). */
export function earnedMediaLevel(kind: MediaKind, t: { active: number; netDeposits: number; approved: number }): 1 | 2 | 3 | 4 {
  let lvl: 1 | 2 | 3 | 4 = 1;
  for (const l of mediaLevels(kind)) if (t.active >= l.needActive && t.netDeposits >= l.needDeposits && t.approved >= l.needApproved) lvl = l.level;
  return lvl;
}

export const mediaLevel = (level: number, kind: MediaKind = 'video') => mediaLevels(kind)[Math.max(1, Math.min(4, level)) - 1]!;
