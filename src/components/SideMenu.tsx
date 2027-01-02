import { Avatar } from './Avatar';
import { Coin } from './Coin';
import { Glyph, type GooIcon } from './Glyph';
import { MediaBadge } from './MediaBadge';
import { Sheet } from './Sheet';
import { useCatalog, useMe } from '../api/queries';
import { DemoIcon } from './DemoTag';
import { formatCoins } from '../lib/format';
import { routeHref, useRoute, type RouteName } from '../lib/router';
import { openTelegramLink } from '../lib/telegram';
import { SUPPORT_URL } from '../../shared/links';
import { closeMenu, openSheet, useUi } from '../store/ui';

export type Tone = 'lime' | 'sun' | 'orange' | 'pink' | 'red' | 'sky' | 'mint' | 'grape' | 'stone';

/**
 * Menu (2026-11-27 rework, the owner: «понятная навигация»): one drawer in three plain sections — Игры (a row per game
 * with one line on what it is), Награды (tiles with a live counter) and Аккаунт. The PC shows the same content as a
 * sidebar. Phones open it from the header's menu button.
 */
export const GAMES: { route: RouteName; label: string; hint: string; tone: Tone }[] = [
  { route: 'upgrader', label: 'Апгрейд', hint: 'Подними брейнрота в цене', tone: 'lime' },
  { route: 'crash', label: 'Краш', hint: 'Забери до взрыва ракеты', tone: 'stone' },
  { route: 'machines', label: 'Автоматы', hint: 'Тяни капсулу — видно, что осталось', tone: 'orange' },
  { route: 'mines', label: 'Мины', hint: 'Открывай клетки, обходи мины', tone: 'grape' },
  { route: 'battle', label: 'Батлы', hint: 'Кейс против игрока или бота', tone: 'red' },
  { route: 'dice', label: 'Дайсы', hint: 'Угадай цвет — ×2 или ×3', tone: 'sun' },
  { route: 'button', label: 'Кнопка', hint: 'Жми и поднимай множитель', tone: 'pink' },
  { route: 'bottle', label: 'Бутылочка', hint: 'Крути — куда укажет', tone: 'mint' },
  { route: 'fuse', label: 'Winter Fuse', hint: 'Сплавь трёх в одного', tone: 'sky' },
];
/** Early-access games (none since «Сундуки Сэмми» left the app, 2026-11-28). */
export const EARLY = new Set<RouteName>([]);

export const ITEM_GLYPH: Partial<Record<RouteName, GooIcon>> = {
  home: 'cases',
  games: 'more',
  upgrader: 'upgrade',
  crash: 'crash',
  mines: 'mines',
  machines: 'claw',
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

/** The park's map: who you are, every attraction as a painted tile, rewards, then plain rows. */
function MenuContent() {
  const { user, mail } = useMe();
  const walletShown = user.walletMode === 'demo' ? user.demoBalance : Math.max(0, Math.round((user.balance - user.demoBalance) * 100) / 100);
  const route = useRoute();
  const { sky, squid, arena } = useCatalog();
  const games = useGames();
  const mailCount = Math.max(mail?.unread ?? 0, mail?.gifts ?? 0);
  const here = (r: RouteName) => (route.name === r ? 'page' : undefined);
  const go = (r: RouteName, icon: GooIcon, label: string, hint?: string, badge?: string | number) => (
    <a key={r} href={routeHref(r)} className="gmenu__row" aria-current={here(r)} onClick={closeMenu}>
      <Glyph name={icon} size={32} />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      {badge ? <span className="g-tag" data-tone="red">{badge}</span> : null}
      <Glyph name="chevron" size={15} />
    </a>
  );
  const act = (icon: GooIcon, label: string, onClick: () => void) => (
    <button key={label} type="button" className="gmenu__row" onClick={onClick}>
      <Glyph name={icon} size={32} />
      <span>{label}</span>
      <Glyph name="chevron" size={15} />
    </button>
  );

  return (
    <div className="gmenu">
      <div className="g-card gmenu__me">
        <a href={routeHref('profile')} onClick={closeMenu}>
          <Avatar user={user} size={50} />
          <span className="g-grow">
            <b>{user.username ? `@${user.username}` : user.name}</b>
            <span className="g-price" data-private="balance">
              <Coin size={18} />
              {formatCoins(walletShown)}
              {user.walletMode === 'demo' && <DemoIcon size={13} />}
            </span>
            {user.media && <MediaBadge platform={user.media} />}
          </span>
        </a>
        <button type="button" className="btn btn--sm" data-tone="sun" data-private="money" onClick={() => { closeMenu(); openSheet('deposit'); }}>
          Пополнить
        </button>
      </div>

      {((sky && sky.endsAt > Date.now()) || squid || arena?.open) && (
        <div className="g-card gmenu__rows">
          {sky && sky.endsAt > Date.now() && go('sky', 'world', 'Небо Meowl', 'Ивент идёт — лови монеты', 'live')}
          {arena?.open && go('arena', 'world', 'Остров Admin Abuse', '3D-шоу с ведущими', 'live')}
          {squid && go('squid', 'mask', 'Игра Кальмара', 'Ивент идёт — заходи', 'live')}
        </div>
      )}

      <nav className="gmenu__grid" aria-label="Игровые режимы">
        <a href={routeHref('home')} className="gmenu__tile gmenu__tile--wide" data-tone="sky" aria-current={here('home')} onClick={closeMenu}>
          <Glyph name="cases" size={46} />
          Кейсы
        </a>
        {games.map((g) => (
          <a key={g.route} href={routeHref(g.route)} className="gmenu__tile" data-tone={g.tone} aria-current={here(g.route)} onClick={closeMenu}>
            <Glyph name={ITEM_GLYPH[g.route] ?? 'dice'} size={46} />
            {g.label}
          </a>
        ))}
      </nav>

      <nav className="g-card gmenu__rows" aria-label="Награды">
        {go('bonuses', 'bonus', 'Бонусы', 'Бесплатный кейс, кэшбэк, коды')}
        {go('quests', 'quests', 'Задания', 'Тикеты на бесплатные кейсы')}
        {go('pass', 'pass', 'Батл пасс')}
        {go('winter', 'snow', 'Новый год', 'Снежинки, календарь, лавка')}
        {go('giveaways', 'trophy', 'Розыгрыши')}
        {go('leaders', 'crown', 'Лидеры недели')}
        {go('referrals', 'friends', 'Друзья')}
        {go('mail', 'mail', 'Почта', undefined, mailCount)}
      </nav>

      <div className="g-card gmenu__rows">
        {act('gear', 'Настройки', () => { closeMenu(); openSheet('settings'); })}
        {act('shield', 'Честная игра', () => { closeMenu(); openSheet('fair'); })}
        {go('faq', 'faq', 'Вопросы и правила')}
        {act('support', 'Поддержка', () => openTelegramLink(SUPPORT_URL))}
        {user.media && go('media', 'media', 'Медиа-панель')}
        {user.isAdmin && go('admin', 'shield', 'Админ-панель')}
      </div>
      <p className="gmenu__foot">BrainrotCrash · 18+</p>
    </div>
  );
}
