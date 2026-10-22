import { Avatar } from './Avatar';
import { Coin } from './Coin';
import { Icon, type IconName } from './Icon';
import { MediaBadge } from './MediaBadge';
import { Sheet } from './Sheet';
import { useMe } from '../api/queries';
import { cx, formatCoins } from '../lib/format';
import { routeHref, useRoute, type RouteName } from '../lib/router';
import { closeMenu, openSheet, useUi } from '../store/ui';

/** `event`: shown only while that event runs (the Halloween one). */
/** The games that live inside the «Хеллоуин-ивент» section (its menu item stays lit on their pages). */
const EVENT_GAMES: RouteName[] = ['halloween', 'trick'];

export const NAV: { route: RouteName; label: string; icon: IconName; soon?: boolean; event?: boolean; tacos?: boolean; fresh?: boolean }[] = [
  { route: 'home', label: 'Главная', icon: 'home' },
  { route: 'upgrader', label: 'Апгрейдер', icon: 'gauge' },
  { route: 'battle', label: 'Батлы', icon: 'shield' },
  { route: 'dice', label: 'Дайсы', icon: 'dice' },
  { route: 'crash', label: 'Краш', icon: 'rocket' },
  { route: 'mines', label: 'Мины', icon: 'bomb', fresh: true },
  { route: 'road', label: 'Дорога', icon: 'road', fresh: true },
  { route: 'fuse', label: 'FUSE', icon: 'fuse', fresh: true },
  { route: 'event', label: 'Хеллоуин-ивент', icon: 'pumpkin', event: true },
  { route: 'tacos', label: 'Raining Tacos', icon: 'bolt', tacos: true },
  { route: 'quests', label: 'Квесты', icon: 'quests', soon: true },
  { route: 'giveaways', label: 'Розыгрыши', icon: 'trophy', fresh: true },
  { route: 'faq', label: 'FAQ', icon: 'help' },
  { route: 'bonuses', label: 'Бонусы', icon: 'gift' },
  { route: 'referrals', label: 'Рефералы', icon: 'users' },
];

export function SideMenu() {
  const { menuOpen } = useUi();
  return (
    <Sheet open={menuOpen} onClose={closeMenu} title="Меню" variant="drawer">
      <MenuContent />
    </Sheet>
  );
}

/** PC layout: the same menu, always visible on the left. */
export function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Меню">
      <MenuContent />
    </aside>
  );
}

function MenuContent() {
  const me = useMe();
  const { user } = me;
  const route = useRoute();

  return (
    <>
      <div className="profile">
        <a className="profile__row" href={routeHref('profile')} onClick={closeMenu}>
          <Avatar user={user} size={56} />
          <span className="profile__who">
            <span className="profile__source">
              Telegram <Icon name="check" size={14} />
            </span>
            <span className="profile__name">{user.username ? `@${user.username}` : user.name}</span>
            {user.media && <MediaBadge platform={user.media} />}
          </span>
          <span className="profile__go">
            <span className="visually-hidden">Профиль и инвентарь</span>
            <Icon name="chevronRight" />
          </span>
        </a>
        <div className="profile__balance">
          <a className={cx('profile__coins', formatCoins(user.balance).length > 6 && 'is-long', formatCoins(user.balance).length > 9 && 'is-longer')} href={routeHref('profile')} onClick={closeMenu}>
            <Coin size={22} />
            {formatCoins(user.balance)}
          </a>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => openSheet('deposit')}>
            Пополнить
          </button>
        </div>
      </div>

      <nav aria-label="Разделы">
        <ul className="nav">
          {NAV.filter((item) => (!item.event || me.halloween) && (!item.tacos || me.tacos)).map((item) => (
            <li key={item.route}>
              <a href={routeHref(item.route)} className="nav__link" aria-current={route.name === item.route || (item.route === 'event' && EVENT_GAMES.includes(route.name)) ? 'page' : undefined} onClick={closeMenu}>
                <Icon name={item.icon} className="nav__icon" />
                <span>{item.label}</span>
                {item.soon && <span className="nav__soon">скоро</span>}
                {(item.event || item.tacos) && <span className="nav__soon nav__event">ивент</span>}
                {item.fresh && <span className="nav__soon nav__event">new</span>}
              </a>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="nav__link"
              onClick={() => {
                closeMenu();
                openSheet('settings');
              }}
            >
              <Icon name="settings" className="nav__icon" />
              <span>Настройки</span>
            </button>
          </li>
          {user.isAdmin && (
            <li>
              <a href={routeHref('admin')} className="nav__link nav__link--admin" aria-current={route.name === 'admin' ? 'page' : undefined} onClick={closeMenu}>
                <Icon name="shield" className="nav__icon" />
                <span>Админ-панель</span>
              </a>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
}
