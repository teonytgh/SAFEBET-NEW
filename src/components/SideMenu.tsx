import { AutumnGarland } from './AutumnGarland';
import { Avatar } from './Avatar';
import { Coin } from './Coin';
import { Icon, type IconName } from './Icon';
import { Glyph, type GlyphName } from './Glyph';
import { MediaBadge } from './MediaBadge';
import { Sheet } from './Sheet';
import { useCatalog, useMe } from '../api/queries';
import { DemoIcon } from './DemoTag';
import { cx, formatCoins } from '../lib/format';
import { routeHref, useRoute, type RouteName } from '../lib/router';
import { closeMenu, openSheet, useUi } from '../store/ui';
import { useState } from 'react';

/** Every stake game behind one «Игровые режимы» button (2026-11-09, the owner's reference): a 2-column grid. */
export const GAMES: { route: RouteName; label: string; hint: string }[] = [
  { route: 'upgrader', label: 'Апгрейд', hint: 'Улучшай брейнротов' },
  { route: 'crash', label: 'Краш', hint: 'Забери до взрыва' },
  { route: 'mines', label: 'Мины', hint: 'Обойди все мины' },
  { route: 'button', label: 'Кнопка', hint: 'Жми и поднимай множитель' },
  { route: 'bottle', label: 'Бутылочка', hint: 'Крути — куда укажет' },
  { route: 'chests', label: 'Сундуки Сэмми', hint: 'Открывай — не попадись' },
  { route: 'fuse', label: 'FUSE', hint: 'Сплавь в одного' },
  { route: 'dice', label: 'Дайсы', hint: 'Бросай и выигрывай' },
  { route: 'battle', label: 'Батлы', hint: 'Сражайся с игроками' },
];
const GAME_ROUTES = new Set<RouteName>(GAMES.map((g) => g.route));
export const EARLY = new Set<RouteName>(['chests']);

/** Our own icon per section (2026-11-10, the «Nova» redesign: custom icons instead of brainrot pictures). */
export const ITEM_GLYPH: Partial<Record<RouteName, GlyphName>> = {
  home: 'home',
  upgrader: 'upgrade',
  crash: 'crash',
  mines: 'mines',
  button: 'button',
  bottle: 'bottle',
  chests: 'chest',
  fuse: 'fuse',
  dice: 'dice',
  battle: 'battle',
  bonuses: 'bonus',
  quests: 'quests',
  achievements: 'medal',
  pass: 'pass',
  giveaways: 'trophy',
  faq: 'faq',
  referrals: 'friends',
  mail: 'mail',
};

/** Each menu button has its own colour (2026-11-04, the owner: «укрась меню, каждая кнопка выделялась красиво»). */
const ITEM_COLOR: Partial<Record<RouteName, string>> = {
  home: '#ffc94d',
  bonuses: '#ffd84d',
  quests: '#ff9f43',
  achievements: '#ffc94d',
  pass: '#ffd84d',
  giveaways: '#ff9f43',
  faq: '#ffd9a8',
  referrals: '#ffc94d',
  mail: '#ff8a7a',
};

export const NAV: { route: RouteName; label: string; icon: IconName; soon?: boolean; fresh?: boolean; tag?: string }[] = [
  { route: 'home', label: 'Главная', icon: 'home' },
  { route: 'upgrader', label: 'Апгрейдер', icon: 'gauge' },
  { route: 'battle', label: 'Батлы', icon: 'shield' },
  { route: 'dice', label: 'Дайсы', icon: 'dice', tag: 'Редизайн' },
  { route: 'crash', label: 'Краш', icon: 'rocket' },
  { route: 'mines', label: 'Мины', icon: 'bomb', fresh: true },
  { route: 'button', label: 'Кнопка', icon: 'bolt', fresh: true },
  { route: 'bottle', label: 'Бутылочка', icon: 'dice', fresh: true },
  { route: 'fuse', label: 'FUSE', icon: 'fuse', fresh: true },
  // «Ритуал» is hidden on purpose (2026-11-09, the owner hands out hints): a triple tap on Sammyni in the promo coupon.
  { route: 'bonuses', label: 'Бонусы', icon: 'gift' },
  { route: 'mail', label: 'Почта', icon: 'mail' },
  { route: 'quests', label: 'Задания', icon: 'quests', fresh: true },
  { route: 'achievements', label: 'Достижения', icon: 'trophy', fresh: true },
  { route: 'pass', label: 'Батл пасс', icon: 'trophy', fresh: true },
  { route: 'giveaways', label: 'Розыгрыши', icon: 'trophy', fresh: true },
  { route: 'faq', label: 'FAQ', icon: 'help' },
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
  const walletShown = user.walletMode === 'demo' ? user.demoBalance : Math.max(0, Math.round((user.balance - user.demoBalance) * 100) / 100);
  const route = useRoute();
  const { sky, squid, gamesLive } = useCatalog();
  const [games, setGames] = useState(() => GAME_ROUTES.has(route.name));
  // Early-access games (server/stage.ts) show only where they are open: the test server, or once switched on.
  const games2 = GAMES.filter((g) => !EARLY.has(g.route) || (gamesLive ?? []).includes(g.route) || user.isAdmin);

  const renderItem = (item: (typeof NAV)[number]) => (
    <li key={item.route}>
      <a
        href={routeHref(item.route)}
        className={cx('nav__link', 'nav__link--item', item.route === 'bonuses' && 'nav__link--bonus')}
        style={{ '--item-c': ITEM_COLOR[item.route] ?? 'var(--ember, var(--accent))' } as React.CSSProperties}
        aria-current={route.name === item.route ? 'page' : undefined}
        onClick={closeMenu}
      >
        <span className="nav__glyph">
          <Glyph name={ITEM_GLYPH[item.route] ?? 'home'} size={21} />
        </span>
        <span className="nav__label">{item.label}</span>
        {item.soon && <span className="nav__soon">скоро</span>}
        {item.tag && <span className="nav__soon nav__tag">{item.tag}</span>}
        <Glyph name="chevron" size={16} className="nav__go" />
      </a>
    </li>
  );

  return (
    <>
      <div className="profile profile--garland">
        <AutumnGarland card />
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
          <a className={cx('profile__coins', formatCoins(walletShown).length > 6 && 'is-long', formatCoins(walletShown).length > 9 && 'is-longer', user.walletMode === 'demo' && 'is-demo')} href={routeHref('profile')} onClick={closeMenu}>
            <Coin size={22} />
            {formatCoins(walletShown)}
            {user.walletMode === 'demo' && <small className="profile__demo" title="Демо-кошелёк"><DemoIcon size={12} /></small>}
          </a>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => openSheet('deposit')} data-private="money">
            Пополнить
          </button>
        </div>
      </div>

      <nav aria-label="Разделы">
        <ul className="nav">
          {sky && sky.endsAt > Date.now() && (
            <li>
              <a href={routeHref('sky')} className="nav__link nav__link--sky" aria-current={route.name === 'sky' ? 'page' : undefined} onClick={closeMenu}>
                <img className="nav__icon nav__sky" src="/sky/meowl-face.webp" alt="" />
                <span>Небо Meowl</span>
                <span className="nav__soon nav__live">live</span>
              </a>
            </li>
          )}
          {squid && (
            <li>
              <a href={routeHref('squid')} className="nav__link nav__link--squid" aria-current={route.name === 'squid' ? 'page' : undefined} onClick={closeMenu}>
                <img className="nav__icon nav__sky" src="/squid/watcher-red.webp" alt="" />
                <span>Игра Кальмара</span>
                <span className="nav__soon nav__live">live</span>
              </a>
            </li>
          )}
          {NAV.filter((item) => item.route === 'home').map(renderItem)}
          <li className="nav__games">
            <button type="button" className="nav__link nav__link--item nav__link--games" aria-expanded={games} onClick={() => setGames((v) => !v)} style={{ '--item-c': '#ff9f43' } as React.CSSProperties}>
              <span className="nav__glyph nav__glyph--hot">
                <Glyph name="flame" size={21} />
              </span>
              <span className="nav__label">Игровые режимы</span>
              <span className="nav__count">{games2.length}</span>
              <Icon name="chevronDown" className="nav__chev" size={18} />
            </button>
            {games && (
              <div className="gmodes">
                {games2.map((g) => (
                  <a key={g.route} className="gmode" data-g={g.route} href={routeHref(g.route)} aria-current={route.name === g.route ? 'page' : undefined} onClick={closeMenu}>
                    <span className="gmode__glyph">
                      <Glyph name={ITEM_GLYPH[g.route] ?? 'dice'} size={24} />
                    </span>
                    <span className="gmode__text">
                      <b>{g.label}</b>
                      <small>{g.hint}</small>
                    </span>
                  </a>
                ))}
              </div>
            )}
          </li>
          {NAV.filter((item) => item.route !== 'home' && !GAME_ROUTES.has(item.route)).map(renderItem)}
          {user.media && (
            <li>
              <a href={routeHref('media')} className="nav__link nav__link--media" aria-current={route.name === 'media' ? 'page' : undefined} onClick={closeMenu}>
                <span className="nav__glyph">
                  <Glyph name="media" size={21} />
                </span>
                <span className="nav__label">Медиа-панель</span>
              </a>
            </li>
          )}
          {user.isAdmin && (
            <li>
              <a href={routeHref('admin')} className="nav__link nav__link--admin" aria-current={route.name === 'admin' ? 'page' : undefined} onClick={closeMenu}>
                <span className="nav__glyph">
                  <Glyph name="shield" size={21} />
                </span>
                <span className="nav__label">Админ-панель</span>
              </a>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
}
