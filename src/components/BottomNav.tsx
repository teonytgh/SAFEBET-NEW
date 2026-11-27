import { Glyph, type GlyphName } from './Glyph';
import { routeHref, useRoute, type RouteName } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { GAMES } from './SideMenu';

/**
 * The phone's bottom bar (2026-11-27 rework, the owner: «понятная навигация»): Главная · Игры · the upgrader — his main
 * game — in the middle · Бонусы · Профиль. Everything else is one tap away in the header's menu. A plain bar: the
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
  { route: 'profile', label: 'Профиль', icon: 'profile', also: ['achievements', 'ranks'] },
];

function feel() {
  sfx.press('soft');
  haptic('press');
}

export function BottomNav() {
  const route = useRoute();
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
            onPointerDown={on ? undefined : feel}
          >
            <span className="tabbar__ico">
              <Glyph name={t.icon} size={t.route === 'upgrader' ? 24 : 26} flat={t.route === 'upgrader'} />
            </span>
            <span className="tabbar__label">{t.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
