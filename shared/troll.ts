/**
 * «Троллинг» (2026-11-12, the owner: «троллить стримеров… скример, самодвигающая мышка, надпись»). Harmless on-screen
 * pranks an admin sends to ONE player who allowed them (Настройки → «Разрешить троллинг»). Visual and sound only: the
 * fake cursor never clicks, nothing spends or moves coins, no flashing (photosensitive viewers), the «бу» is volume-capped.
 */
export const TROLL_KINDS = ['text', 'cursor', 'boo', 'flip', 'shake', 'spin', 'rain', 'sleep', 'tiny'] as const;
export type TrollKind = (typeof TROLL_KINDS)[number];

export const TROLL_LABELS: Record<TrollKind, { title: string; hint: string }> = {
  text: { title: 'Надпись', hint: 'Твой текст крупно на весь экран, 6 сек' },
  cursor: { title: 'Курсор-призрак', hint: 'Чужая мышка гуляет по экрану и «тыкает» мимо, сама ничего не нажимает' },
  boo: { title: 'Скример Meowl', hint: 'Meowl выпрыгивает с «БУ!», без вспышек, звук ограничен' },
  flip: { title: 'Вверх ногами', hint: 'Сайт переворачивается на 4 сек' },
  shake: { title: 'Землетрясение', hint: 'Экран трясёт 2 сек' },
  spin: { title: 'Карусель', hint: 'Сайт делает оборот' },
  rain: { title: 'Дождь из Meowl', hint: 'С неба падают котики 5 сек' },
  sleep: { title: 'Спокойной ночи', hint: 'Экран темнеет, «Zzz…» и надпись, 5 сек' },
  tiny: { title: 'Уменьшитель', hint: 'Сайт сжимается и пружинит обратно' },
};

export const TROLL_TEXT_MAX = 120;
/** One prank per player every this many ms (a streamer still has to be able to play). */
export const TROLL_COOLDOWN_MS = 5_000;
/** A prank older than this is dropped instead of playing late. */
export const TROLL_TTL_MS = 60_000;

export interface TrollEvent {
  id: number;
  kind: TrollKind;
  text: string | null;
  from: string;
}
