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
  { route: 'chests', label: 'Сундуки Сэмми', hint: 'Открывай — не попадись' },
  { route: 'fuse', label: 'Winter Fuse', hint: 'Сплавь трёх в одного' },
];
export const EARLY = new Set<RouteName>(['chests']);

export const ITEM_GLYPH: Partial<Record<RouteName, GlyphName>> = {
  home: 'cases',
  games: 'more',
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
      <Glyph name={ITEM_GLYPH[r] ?? 'bonus'} size={24} />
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

      <p className="menu__label">Игры</p>
      <nav className="menu__list" aria-label="Игры">
        {row('home', 'Кейсы', 'Главная — все кейсы')}
        {games.map((g) => row(g.route, g.label, g.hint))}
      </nav>

      <p className="menu__label">Награды</p>
      <nav className="menu__tiles" aria-label="Награды">
        {tile('bonuses', 'Бонусы')}
        {tile('quests', 'Задания')}
        {tile('pass', 'Батл пасс')}
        {tile('giveaways', 'Розыгрыши')}
        {tile('referrals', 'Рефералы')}
        {tile('mail', 'Почта', mailCount || undefined)}
      </nav>

      <p className="menu__label">Аккаунт</p>
      <nav className="menu__list menu__list--flat" aria-label="Аккаунт">
        <a href={routeHref('profile')} className="mrow mrow--flat" aria-current={here('profile')} onClick={closeMenu}>
          <span className="mrow__ico"><Glyph name="profile" size={20} /></span>
          <span className="mrow__text"><b>Профиль и инвентарь</b></span>
        </a>
        <a href={routeHref('achievements')} className="mrow mrow--flat" aria-current={here('achievements')} onClick={closeMenu}>
          <span className="mrow__ico"><Glyph name="medal" size={20} /></span>
          <span className="mrow__text"><b>Достижения</b></span>
        </a>
        <button type="button" className="mrow mrow--flat" onClick={() => { closeMenu(); openSheet('settings'); }}>
          <span className="mrow__ico"><Glyph name="sliders" size={20} /></span>
          <span className="mrow__text"><b>Настройки</b></span>
        </button>
        <button type="button" className="mrow mrow--flat" onClick={() => openTelegramLink(SUPPORT_URL)}>
          <span className="mrow__ico"><Glyph name="support" size={20} /></span>
          <span className="mrow__text"><b>Поддержка</b></span>
        </button>
        <a href={routeHref('faq')} className="mrow mrow--flat" aria-current={here('faq')} onClick={closeMenu}>
          <span className="mrow__ico"><Glyph name="faq" size={20} /></span>
          <span className="mrow__text"><b>Вопросы и правила</b></span>
        </a>
        {user.media && (
          <a href={routeHref('media')} className="mrow mrow--flat mrow--staff" aria-current={here('media')} onClick={closeMenu}>
            <span className="mrow__ico"><Glyph name="media" size={20} /></span>
            <span className="mrow__text"><b>Медиа-панель</b></span>
          </a>
        )}
        {user.isAdmin && (
          <a href={routeHref('admin')} className="mrow mrow--flat mrow--staff" aria-current={here('admin')} onClick={closeMenu}>
            <span className="mrow__ico"><Glyph name="shield" size={20} /></span>
            <span className="mrow__text"><b>Админ-панель</b></span>
          </a>
        )}
      </nav>
      <p className="menu__foot">BrainrotCrash · 18+</p>
    </div>
  );
}
