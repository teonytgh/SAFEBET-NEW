import { Avatar } from './Avatar';
import { Glyph, type GooIcon } from './Glyph';
import { Krash } from './goo/Krash';
import { useHat } from './goo/hat';
import { useMe } from '../api/queries';
import { routeHref, useRoute, type RouteName } from '../lib/router';
import { GAMES } from './SideMenu';

/**
 * The phone's bottom bar (2027-01 «Goo Park»): Кейсы · Игры · Крашик in his bowl = Апгрейд · Бонусы · Профиль. The menu button moved
 * to the header's right corner, every page's main action sits in <Dock> right above this bar.
 */
interface Tab {
  route: RouteName;
  label: string;
  icon?: GooIcon;
  also?: RouteName[];
}
const GAME_ROUTES = GAMES.map((g) => g.route).filter((r) => r !== 'upgrader');
const LEFT: Tab[] = [
  { route: 'home', label: 'Кейсы', icon: 'cases', also: ['case'] },
  { route: 'games', label: 'Игры', icon: 'dice', also: [...GAME_ROUTES, 'ritual', 'trial', 'sky', 'squid', 'arena'] },
];
const RIGHT: Tab[] = [
  { route: 'bonuses', label: 'Бонусы', icon: 'bonus', also: ['quests', 'pass', 'giveaways', 'referrals', 'mail', 'leaders', 'winter'] },
  { route: 'profile', label: 'Профиль', also: ['ranks'] },
];

export function BottomNav() {
  const route = useRoute();
  const hat = useHat();
  const { user, mail } = useMe();
  const waiting = Math.max(mail?.unread ?? 0, mail?.gifts ?? 0);
  const tab = (t: Tab) => {
    const on = route.name === t.route || !!t.also?.includes(route.name);
    return (
      <a key={t.route} href={routeHref(t.route)} className="gnavbar__tab" aria-current={on ? 'page' : undefined}>
        <span className="gnavbar__ico">
          {t.icon ? <Glyph name={t.icon} size={34} /> : <Avatar user={user} size={33} />}
          {t.route === 'bonuses' && waiting > 0 && <i className="gnavbar__dot">{waiting > 9 ? '9+' : waiting}</i>}
        </span>
        {t.label}
      </a>
    );
  };
  const core = route.name === 'upgrader';
  return (
    <nav className="gnavbar" aria-label="Основные разделы">
      {LEFT.map(tab)}
      <a href={routeHref('upgrader')} className="gnavbar__core" aria-current={core ? 'page' : undefined}>
        <span className="gnavbar__bowl">
          <Krash pose="face" mood={core ? 'win' : 'idle'} hat={hat} />
        </span>
        Апгрейд
      </a>
      {RIGHT.map(tab)}
    </nav>
  );
}
