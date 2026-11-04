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
export interface MediaLevel {
  level: 1 | 2 | 3 | 4;
  name: string;
  /** Friends who deposited (first deposit ≥ REF_DEPOSIT_MIN) and their deposits minus done withdrawals. */
  needActive: number;
  needDeposits: number;
  /** One-time reward, claimed in the panel: real coins (wagered) and quest tickets. */
  rewardCoins: number;
  rewardTickets: number;
  /** Referral percent from this level on (the usual level percent if that is higher; a partner's own percent wins). */
  refPercent: number;
  perks: string[];
}

export const MEDIA_LEVELS: MediaLevel[] = [
  {
    level: 1,
    name: 'Новичок',
    needActive: 0,
    needDeposits: 0,
    rewardCoins: 0,
    rewardTickets: 50,
    refPercent: 5,
    perks: ['Медиа-панель: аудитория, доход, готовые посты', 'Значок медиа в профиле', '50 билетов на старте'],
  },
  {
    level: 2,
    name: 'Автор',
    needActive: 5,
    needDeposits: 1_000,
    rewardCoins: 10,
    rewardTickets: 150,
    refPercent: 6,
    perks: ['Демо-брейнроты себе — до Dragon Cannelloni, 10 в день', '6% с пополнений друзей', '10 B + 150 билетов'],
  },
  {
    level: 3,
    name: 'Стример',
    needActive: 25,
    needDeposits: 10_000,
    rewardCoins: 80,
    rewardTickets: 300,
    refPercent: 8,
    perks: ['Демо-баланс себе — до 100 000 B', '8% с пополнений друзей', '80 B + 300 билетов'],
  },
  {
    level: 4,
    name: 'Звезда',
    needActive: 100,
    needDeposits: 50_000,
    rewardCoins: 400,
    rewardTickets: 600,
    refPercent: 10,
    perks: ['Приоритет в очереди выводов (⭐ медиа)', '10% с пополнений друзей', '400 B + 600 билетов'],
  },
];

/** Demo coins a level-3+ media may hold at most (self-grants top up to this). */
export const MEDIA_DEMO_COINS_MAX = 100_000;
/** The dearest demo brainrot a level-2+ media can give themselves: Dragon Cannelloni's catalog price (fallback). */
export const MEDIA_DEMO_BRAINROT_ID = 'dragon-cannelloni';
export const MEDIA_DEMO_BRAINROT_FALLBACK = 24_000;
export const MEDIA_DEMO_BRAINROTS_PER_DAY = 10;

/** The level the audience has earned (1 for any media). */
export function earnedMediaLevel(active: number, netDeposits: number): 1 | 2 | 3 | 4 {
  let lvl: 1 | 2 | 3 | 4 = 1;
  for (const l of MEDIA_LEVELS) if (active >= l.needActive && netDeposits >= l.needDeposits) lvl = l.level;
  return lvl;
}

export const mediaLevel = (level: number) => MEDIA_LEVELS[Math.max(1, Math.min(4, level)) - 1]!;
