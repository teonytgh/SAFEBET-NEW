import { Avatar } from './Avatar';
import { Coin } from './Coin';
import { Icon } from './Icon';
import { Glyph, type GlyphName } from './Glyph';
import { MediaBadge } from './MediaBadge';
import { Sheet } from './Sheet';
import { useCatalog, useMe } from '../api/queries';
import { DemoIcon } from './DemoTag';
import { cx, formatCoins } from '../lib/format';
import { routeHref, useRoute, type RouteName } from '../lib/router';
import { openTelegramLink } from '../lib/telegram';
import { SUPPORT_URL } from '../../shared/links';
import { closeMenu, openSheet, useUi } from '../store/ui';

/**
 * Menu (2026-11-27 rework, the owner: «понятная навигация»): one drawer in three plain sections — Игры (a row per game
 * with one line on what it is), Награды (tiles with a live counter) and Аккаунт. The PC shows the same content as a
 * sidebar. Phones open it from the header's menu button.
 */
export const GAMES: { route: RouteName; label: string; hint: string }[] = [
  { route: 'upgrader', label: 'Апгрейд', hint: 'Подними брейнрота в цене' },
  { route: 'crash', label: 'Краш', hint: 'Забери до взрыва ракеты' },
  { route: 'mines', label: 'Мины', hint: 'Открывай клетки, обходи мины' },
  { route: 'battle', label: 'Батлы', hint: 'Кейс против игрока или бота' },
  { route: 'dice', label: 'Дайсы', hint: 'Угадай цвет — ×2 или ×3' },
  { route: 'button', label: 'Кнопка', hint: 'Жми и поднимай множитель' },
  { route: 'bottle', label: 'Бутылочка', hint: 'Крути — куда укажет' },
  { route: 'fuse', label: 'Winter Fuse', hint: 'Сплавь трёх в одного' },
];
/** Early-access games (none since «Сундуки Сэмми» left the app, 2026-11-28). */
export const EARLY = new Set<RouteName>([]);

export const ITEM_GLYPH: Partial<Record<RouteName, GlyphName>> = {
  home: 'cases',
  games: 'more',
  upgrader: 'upgrade',
  crash: 'crash',
  mines: 'mines',
  button: 'button',
  bottle: 'bottle',
  fuse: 'fuse',
  dice: 'dice',
  battle: 'battle',
  bonuses: 'bonus',
  quests: 'quests',
  pass: 'pass',
  giveaways: 'trophy',
  faq: 'faq',
  referrals: 'friends',
  mail: 'mail',
  profile: 'profile',
};

/** PC hotkeys 1–9 follow this order (App.tsx). */
export const NAV: { route: RouteName }[] = [
  { route: 'home' },
  { route: 'upgrader' },
  { route: 'crash' },
  { route: 'mines' },
  { route: 'battle' },
  { route: 'dice' },
  { route: 'bonuses' },
  { route: 'quests' },
  { route: 'pass' },
];

/** Games open for this player: early-access ones only where they are switched on (server/stage.ts). */
export function useGames() {
  const { user } = useMe();
  const { gamesLive } = useCatalog();
  return GAMES.filter((g) => !EARLY.has(g.route) || (gamesLive ?? []).includes(g.route) || user.isAdmin);
}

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
  const { user, mail } = useMe();
  const walletShown = user.walletMode === 'demo' ? user.demoBalance : Math.max(0, Math.round((user.balance - user.demoBalance) * 100) / 100);
  const route = useRoute();
  const { sky, squid } = useCatalog();
  const games = useGames();
  const mailCount = Math.max(mail?.unread ?? 0, mail?.gifts ?? 0);
  const here = (r: RouteName) => (route.name === r ? 'page' : undefined);

  const row = (r: RouteName, label: string, hint?: string, badge?: string) => (
    <a key={r} href={routeHref(r)} className="mrow" data-g={r} aria-current={here(r)} onClick={closeMenu}>
      <span className="mrow__ico">
        <Glyph name={ITEM_GLYPH[r] ?? 'home'} size={22} />
      </span>
      <span className="mrow__text">
        <b>{label}</b>
        {hint && <small>{hint}</small>}
      </span>
      {badge && <span className="mrow__badge">{badge}</span>}
      <Glyph name="chevron" size={16} flat className="mrow__go" />
    </a>
  );

  const tile = (r: RouteName, label: string, count?: number | string) => (
    <a key={r} href={routeHref(r)} className="mtile" aria-current={here(r)} onClick={closeMenu}>
      <Glyph name={ITEM_GLYPH[r] ?? 'bonus'} size={30} />
      <span>{label}</span>
      {count ? <i className="mtile__count">{count}</i> : null}
    </a>
  );

  return (
    <div className="menu">
      <div className="menu__me">
        <a className="menu__who" href={routeHref('profile')} onClick={closeMenu}>
          <Avatar user={user} size={48} />
          <span className="menu__name">
            <b>{user.username ? `@${user.username}` : user.name}</b>
            <span className={cx('menu__coins', user.walletMode === 'demo' && 'is-demo')} data-private="balance">
              <Coin size={16} />
              {formatCoins(walletShown)}
              {user.walletMode === 'demo' && <DemoIcon size={12} />}
            </span>
            {user.media && <MediaBadge platform={user.media} />}
          </span>
        </a>
        <button type="button" className="menu__add" aria-label="Пополнить баланс" data-private="money" onClick={() => { closeMenu(); openSheet('deposit'); }}>
          <Icon name="plus" size={20} />
        </button>
      </div>

      {(sky && sky.endsAt > Date.now()) || squid ? (
        <div className="menu__live">
          {sky && sky.endsAt > Date.now() && row('sky', 'Небо Meowl', 'Ивент идёт — лови монеты', 'live')}
          {squid && row('squid', 'Игра Кальмара', 'Ивент идёт — заходи', 'live')}
        </div>
      ) : null}

      <p className="menu__label">Игровые режимы</p>
      <nav className="gmodes" aria-label="Игровые режимы">
        <a href={routeHref('home')} className="gmode" data-g="home" aria-current={here('home')} onClick={closeMenu}>
          <Glyph name="cases" size={40} />
          <b>Кейсы</b>
          <small>Открывай и выбивай</small>
        </a>
        {games.map((g) => (
          <a key={g.route} href={routeHref(g.route)} className="gmode" data-g={g.route} aria-current={here(g.route)} onClick={closeMenu}>
            <Glyph name={ITEM_GLYPH[g.route] ?? 'dice'} size={40} />
            <b>{g.label}</b>
            <small>{g.hint}</small>
          </a>
        ))}
      </nav>

      <a href={routeHref('winter')} className="menu__bonus menu__winter" aria-current={here('winter')} onClick={closeMenu}>
        <img src="/winter/snow.webp" alt="" width={36} height={36} />
        <span>
          <b>Новый год</b>
          <small>Снежинки, адвент-календарь, Зимняя лавка, Чёрная пятница</small>
        </span>
        <Glyph name="chevron" size={18} flat />
      </a>

      <a href={routeHref('bonuses')} className="menu__bonus" aria-current={here('bonuses')} onClick={closeMenu}>
        <Glyph name="bonus" size={36} />
        <span>
          <b>Бонусы!</b>
          <small>Бесплатный кейс, кэшбэк, кейсы за ник и друзей</small>
        </span>
        <Glyph name="chevron" size={18} flat />
      </a>

      <nav className="menu__tiles" aria-label="Награды">
        {tile('quests', 'Задания')}
        {tile('giveaways', 'Конкурсы')}
        {tile('pass', 'Батл пасс')}
        {tile('referrals', 'Рефералы')}
        {tile('mail', 'Почта', mailCount || undefined)}
      </nav>

      <div className="menu__chips">
        <a href={routeHref('profile')} className="menu__chip" onClick={closeMenu}>
          <Glyph name="wallet" size={18} flat /> Инвентарь
        </a>
        <button type="button" className="menu__chip" onClick={() => { closeMenu(); openSheet('fair'); }}>
          <Glyph name="shield" size={18} flat /> Честная игра
        </button>
        <a href={routeHref('faq')} className="menu__chip" onClick={closeMenu}>
          <Glyph name="faq" size={18} flat /> FAQ
        </a>
        <button type="button" className="menu__chip" onClick={() => { closeMenu(); openSheet('settings'); }}>
          <Glyph name="sliders" size={18} flat /> Настройки
        </button>
        <button type="button" className="menu__chip" onClick={() => openTelegramLink(SUPPORT_URL)}>
          <Glyph name="support" size={18} flat /> Поддержка
        </button>
      </div>

      {(user.media || user.isAdmin) && (
        <nav className="menu__list menu__list--flat" aria-label="Панели">
          {user.media && (
            <a href={routeHref('media')} className="mrow mrow--flat mrow--staff" aria-current={here('media')} onClick={closeMenu}>
              <span className="mrow__ico"><Glyph name="media" size={22} /></span>
              <span className="mrow__text"><b>Медиа-панель</b></span>
            </a>
          )}
          {user.isAdmin && (
            <a href={routeHref('admin')} className="mrow mrow--flat mrow--staff" aria-current={here('admin')} onClick={closeMenu}>
              <span className="mrow__ico"><Glyph name="shield" size={22} /></span>
              <span className="mrow__text"><b>Админ-панель</b></span>
            </a>
          )}
        </nav>
      )}
      <p className="menu__foot">BrainrotCrash · 18+</p>
    </div>
  );
}
