/** «Admin Abuse» — the 3D island (2027-01-02): what the app, the API and the room agree on. */
export const ARENA_ROOM = 'arena:main';
/** The keys the cabinets send → our pages. Nothing else can be opened from the island. */
export const ARENA_MODES = {
  upgrader: { route: 'upgrader', title: 'Апгрейдер' },
  cases: { route: 'home', title: 'Кейсы' },
  mines: { route: 'mines', title: 'Мины' },
  slots: { route: 'machines', title: 'Автоматы' },
  dice: { route: 'dice', title: 'Дайсы' },
} as const;
export type ArenaMode = keyof typeof ARENA_MODES;

/** The island's gifts by their number there. They are keepsakes: no coins, no brainrots, no odds. `title` = the site's title that comes with it. */
export const ARENA_ITEMS: { icon: string; name: string; title?: string }[] = [
  { icon: '🎁', name: 'Подарок' },
  { icon: '🍐', name: 'Крылатая груша' },
  { icon: '🏷', name: 'Титул «Легенда»', title: 'Легенда острова' },
  { icon: '👑', name: 'Корона' },
  { icon: '🎨', name: 'Скин «Космос»' },
  { icon: '🏆', name: 'Значок участника', title: 'Участник Admin Abuse' },
  { icon: '✨', name: 'Звёздный след' },
  { icon: '🕺', name: 'Эмоция «Диско»' },
];

export type ArenaRole = 'owner' | 'mouse';
/** How the two hosts are called on the island. */
export const ARENA_HOSTS: Record<ArenaRole, string> = { owner: 'GLITCH', mouse: 'ТЕОНИТ' };

export interface ArenaView { open: boolean }
