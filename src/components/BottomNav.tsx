import { Glyph, type GlyphName } from './Glyph';
import { routeHref, useRoute, type RouteName } from '../lib/router';
import { openMenu, useUi } from '../store/ui';
import { GAMES } from './SideMenu';

/**
 * The phone's bottom bar (2026-11-27 rework, the owner: «понятная навигация»): Главная · Игры · the upgrader — his main
 * game — in the middle · Бонусы · Меню (2026-11-28, the owner: «убери профиль, поставь меню»; the profile is in the
 * menu's top card). Silent: no click, no vibration. A plain bar: the
 * current tab is lit by colour only, nothing moves.
 */
interface Tab {
  route: RouteName;
  label: string;
  icon: GlyphName;
  also?: RouteName[];
}

const GAME_ROUTES = GAMES.map((g) => g.route).filter((r) => r !== 'upgrader');
const TABS: Tab[] = [
  { route: 'home', label: 'Кейсы', icon: 'cases', also: ['case'] },
  { route: 'games', label: 'Игры', icon: 'dice', also: GAME_ROUTES },
  { route: 'upgrader', label: 'Апгрейд', icon: 'upgrade' },
  { route: 'bonuses', label: 'Бонусы', icon: 'bonus', also: ['quests', 'pass', 'giveaways', 'referrals', 'mail'] },
];

export function BottomNav() {
  const route = useRoute();
  const { menuOpen } = useUi();
  return (
    <nav className="tabbar" aria-label="Основные разделы">
      {TABS.map((t) => {
        const on = route.name === t.route || !!t.also?.includes(route.name);
        return (
          <a
            key={t.route}
            href={routeHref(t.route)}
            className={t.route === 'upgrader' ? 'tabbar__item tabbar__item--main' : 'tabbar__item'}
            aria-current={on ? 'page' : undefined}
          >
            <span className="tabbar__ico">
              <Glyph name={t.icon} size={t.route === 'upgrader' ? 24 : 26} flat={t.route === 'upgrader'} />
            </span>
            <span className="tabbar__label">{t.label}</span>
          </a>
        );
      })}
      <button type="button" className="tabbar__item" aria-expanded={menuOpen} aria-haspopup="dialog" onClick={openMenu}>
        <span className="tabbar__ico">
          <Glyph name="more" size={26} />
        </span>
        <span className="tabbar__label">Меню</span>
      </button>
    </nav>
  );
}
