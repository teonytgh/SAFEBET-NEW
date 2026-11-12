/**
 * «Почта» (2026-11-12, the owner): letters from our mascot Sammyni Fatini. An admin writes one to a player, to a list
 * or to everyone, with or without gifts; the player reads it in the app and takes the gifts with one tap.
 */

/** Who signs every letter. */
export const MAIL_FROM = { name: 'Sammyni Fatini', image: '/brainrots/sammyni-fatini.webp' } as const;

export const MAIL_TITLE_MAX = 80;
export const MAIL_BODY_MAX = 1500;
export const MAIL_GIFTS_MAX = 6;
/** A list letter goes to at most this many players (more = «всем»). */
export const MAIL_LIST_MAX = 300;
export const MAIL_EXPIRE_DAYS_MAX = 90;

export const MAIL_GIFT_KINDS = ['coins', 'brainrot', 'case', 'tickets', 'mc', 'title'] as const;
export type MailGiftKind = (typeof MAIL_GIFT_KINDS)[number];

/** Upper bounds per gift (a typo of an extra zero is refused, not paid). */
export const MAIL_GIFT_MAX: Record<MailGiftKind, number> = {
  coins: 100_000,
  brainrot: 50,
  case: 50,
  tickets: 100_000,
  mc: 50_000,
  title: 1,
};

/**
 * A gift as stored with the letter: what to give and a snapshot of its name / picture / price at sending time (the
 * letter still reads right if the catalog changes; a brainrot or case deleted since is paid as its price in coins).
 */
export interface MailGift {
  kind: MailGiftKind;
  /** Coins, tickets, MC: the amount; brainrot, case: how many; title: 1. */
  amount: number;
  /** The brainrot / case / title id. */
  ref?: string;
  /** Coins, a brainrot or a case for demo play only («ДЕМО»: never leaves the game). */
  demo?: boolean;
  name: string;
  image?: string | null;
  /** The brainrot's / case's price (B) when the letter was sent. */
  price?: number;
}

export interface MailItem {
  id: number;
  title: string;
  body: string;
  gifts: MailGift[];
  at: number;
  expiresAt: number | null;
  read: boolean;
  claimed: boolean;
  /** The gifts can no longer be taken (expired or recalled by an admin). */
  expired: boolean;
}

const fmt = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 2 });

/** «150 B», «Strawberry Elephant ×2», «Кейс «Бомж» ×3», «500 тикетов»… — one line per gift. */
export function giftLine(g: MailGift): string {
  const demo = g.demo ? ' (демо)' : '';
  switch (g.kind) {
    case 'coins':
      return `${fmt(g.amount)} B${demo}`;
    case 'brainrot':
      return `${g.name}${g.amount > 1 ? ` ×${g.amount}` : ''}${demo}`;
    case 'case':
      return `кейс «${g.name}»${g.amount > 1 ? ` ×${g.amount}` : ''}${demo}`;
    case 'tickets':
      return `${fmt(g.amount)} ${plural(g.amount, 'тикет', 'тикета', 'тикетов')}`;
    case 'mc':
      return `${fmt(g.amount)} MC`;
    case 'title':
      return `титул «${g.name}»`;
  }
}

/** What a gift is, in a sentence, for the letter's gift card. */
export function giftDescription(g: MailGift): string {
  const demo = g.demo ? ' Это демо: играть можно, вывести нельзя.' : '';
  switch (g.kind) {
    case 'coins':
      return `Монеты на баланс.${demo}`;
    case 'brainrot':
      return `Брейнрот в инвентарь${g.price ? ` — ${fmt(g.price)} B за штуку` : ''}.${demo}`;
    case 'case':
      return `${g.amount > 1 ? 'Бесплатные открытия' : 'Бесплатное открытие'} кейса — ищи 🎁 на его карточке.${demo}`;
    case 'tickets':
      return 'Тикеты квестов — на них открываются тикет-кейсы.';
    case 'mc':
      return 'Медиа-койны: меняются на монеты по субботам и тратятся у Медиа-мерчанта.';
    case 'title':
      return 'Титул в профиль — надень его в «Достижениях».';
  }
}

export function plural(n: number, one: string, few: string, many: string): string {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}
