import { Glyph, type GlyphName } from './Glyph';
import { routeHref, useRoute, type RouteName } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { openMenu, useUi } from '../store/ui';

/**
 * The phone's main sections within the thumb's reach (the owner's pick): Главная · Дайсы · the upgrader — his main
 * game — raised in the middle · Профиль · Ещё (the full menu). The PC layout has the sidebar instead.
 *
 * Liquid glass (2026-11-04, the owner: «как iOS жидкое стекло, с анимацией, звук жидкости как виброотклик, и чтоб фпс
 * не жрало»): a floating pill with a glass drop under the current tab. The drop only moves by `transform` (its slot
 * is a CSS variable); on the way it stretches and settles with a springy curve — no blur, no layout, no JS per frame.
 */
interface Tab {
  route: RouteName;
  label: string;
  icon: GlyphName;
  /** Other routes that light this tab up (a case page belongs to Главная). */
  also?: RouteName[];
}

const LEFT: Tab[] = [
  { route: 'home', label: 'Главная', icon: 'home', also: ['case'] },
  { route: 'dice', label: 'Дайсы', icon: 'dice' },
];
const RIGHT: Tab[] = [{ route: 'profile', label: 'Профиль', icon: 'profile' }];

function feel() {
  sfx.press('soft');
  haptic('press');
}

export function BottomNav() {
  const route = useRoute();
  const { menuOpen } = useUi();
  const on = (t: Tab) => route.name === t.route || !!t.also?.includes(route.name);
  // Which of the 5 slots holds the drop (-1: a page none of them owns → the drop fades out).
  const slot = menuOpen ? 4 : LEFT.findIndex(on) >= 0 ? LEFT.findIndex(on) : route.name === 'upgrader' ? 2 : RIGHT.some(on) ? 3 : -1;

  const link = (t: Tab) => (
    <a key={t.route} href={routeHref(t.route)} className="tabbar__item" aria-current={on(t) ? 'page' : undefined} onPointerDown={on(t) ? undefined : feel}>
      <Glyph name={t.icon} size={23} />
      <span>{t.label}</span>
    </a>
  );

  return (
    <nav className="tabbar tabbar--glass" aria-label="Основные разделы" style={{ '--slot': Math.max(0, slot) } as React.CSSProperties}>
      <span className={slot < 0 || slot === 2 ? 'tabbar__drop is-off' : 'tabbar__drop'} aria-hidden="true">
        <i key={slot} />
      </span>
      {LEFT.map(link)}
      <a
        href={routeHref('upgrader')}
        data-tour="nav-upgrader"
        className="tabbar__item tabbar__item--main"
        aria-current={route.name === 'upgrader' ? 'page' : undefined}
        onPointerDown={route.name === 'upgrader' ? undefined : feel}
      >
        <span className="tabbar__disc" aria-hidden="true">
          <Glyph name="upgrade" size={28} flat />
        </span>
        <span>Апгрейд</span>
      </a>
      {RIGHT.map(link)}
      <button type="button" className="tabbar__item" onClick={openMenu} onPointerDown={feel} aria-expanded={menuOpen} aria-haspopup="dialog">
        <Glyph name="more" size={23} />
        <span>Ещё</span>
      </button>
    </nav>
  );
}
