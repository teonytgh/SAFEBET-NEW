import { useEffect, useState } from 'react';
import type { GlyphName } from './Glyph';
import { Glyph } from './Glyph';
import { routeHref, useRoute, type RouteName } from '../lib/router';
import { openMenu, useUi } from '../store/ui';
import { GAMES } from './SideMenu';

/**
 * The phone's bottom bar — «BC Glass» (2026-11-28, the owner: «стиль iOS 26… как в gifts battle»): a floating Liquid
 * Glass capsule with four tabs (Кейсы · Игры · Апгрейд · Бонусы) and a glass drop that flows to the tab you pick, plus a
 * separate round glass «Меню» button. Scrolling down shrinks the capsule (labels fold away), scrolling up brings it
 * back — like iOS 26's tab bar. The icon of the tab you land on plays its own one-shot scene (data-g in glass.css).
 * Silent: no click, no vibration.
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
  { route: 'bonuses', label: 'Бонусы', icon: 'bonus', also: ['quests', 'pass', 'giveaways', 'referrals', 'mail', 'leaders'] },
];

/** Folds the bar while the page scrolls down, unfolds it on the way up or near the top. */
function useMinimized() {
  const [min, setMin] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        if (y < 80) setMin(false);
        else if (y > last + 6) setMin(true);
        else if (y < last - 6) setMin(false);
        last = y;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return min;
}

export function BottomNav() {
  const route = useRoute();
  const { menuOpen } = useUi();
  const min = useMinimized();
  const active = TABS.findIndex((t) => route.name === t.route || !!t.also?.includes(route.name));
  const tab = (t: Tab, i: number) => {
    const on = i === active;
    const center = t.route === 'upgrader';
    return (
      <a key={t.route} href={routeHref(t.route)} className={center ? 'snav__item snav__item--core' : 'snav__item'} aria-current={on ? 'page' : undefined}>
        <span key={on ? 'on' : 'off'} className={on ? 'snav__ico is-pop' : 'snav__ico'}>
          <Glyph name={t.icon} size={center ? 34 : 26} />
        </span>
        <span className="snav__label">{t.label}</span>
      </a>
    );
  };
  return (
    <nav className={min ? 'snav is-min' : 'snav'} aria-label="Основные разделы">
      {tab(TABS[0]!, 0)}
      {tab(TABS[1]!, 1)}
      {tab(TABS[2]!, 2)}
      {tab(TABS[3]!, 3)}
      <button type="button" className="snav__item" aria-label="Меню" aria-expanded={menuOpen} aria-haspopup="dialog" onClick={openMenu}>
        <span className="snav__ico"><Glyph name="more" size={26} /></span>
        <span className="snav__label">Меню</span>
      </button>
    </nav>
  );
}
