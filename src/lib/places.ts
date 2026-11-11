import type { RouteName } from './router';

/**
 * «Брейнрот-Сити» (2026-11-11, the owner: «чтоб игроки охуели и смысл был, а то боты одинаковые»): BrainrotCrash is one
 * world, every game a place in it. Art: voxel dioramas from scripts/blender/city.py → public/city/*.webp (FUSE keeps
 * its own house). Looks only — no rule or chance depends on this.
 */
export interface Place {
  route: RouteName;
  /** The place's name in the city. */
  place: string;
  /** The game played there. */
  game: string;
  hint: string;
  art: string;
}

export const PLACES: Place[] = [
  { route: 'upgrader', place: 'Лаборатория', game: 'Апгрейд', hint: 'Прокачай брейнрота в реакторе', art: '/city/lab.webp' },
  { route: 'crash', place: 'Космодром', game: 'Краш', hint: 'Забери до взрыва ракеты', art: '/city/port.webp' },
  { route: 'mines', place: 'Шахта', game: 'Мины', hint: 'Копай кристаллы, обходи динамит', art: '/city/mine.webp' },
  { route: 'dice', place: 'Казино', game: 'Дайсы', hint: 'Угадай цвет кубиков', art: '/city/casino.webp' },
  { route: 'battle', place: 'Арена', game: 'Батлы', hint: 'Кейс на кейс, 1 на 1', art: '/city/arena.webp' },
  { route: 'fuse', place: 'Дом-монстр', game: 'FUSE', hint: 'Скорми набор — получи одного', art: '/fuse/card.webp' },
];

export const PLACE_BY_ROUTE = new Map(PLACES.map((p) => [p.route, p]));
