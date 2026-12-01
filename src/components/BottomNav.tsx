import { useEffect, useState } from 'react';
import type { GlyphName } from './Glyph';
import { PixelIcon } from './PixelIcon';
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
  return (
    <nav className={min ? 'gnav is-min' : 'gnav'} aria-label="Основные разделы">
      <div className="gnav__bar" style={{ ['--i' as string]: Math.max(0, active), ['--n' as string]: TABS.length }}>
        {active >= 0 && <span className="gnav__drop" aria-hidden="true" />}
        {TABS.map((t, i) => {
          const on = i === active;
          return (
            <a key={t.route} href={routeHref(t.route)} className="gnav__item" data-g={t.route} aria-current={on ? 'page' : undefined}>
              {/* Remounted when the tab lights up, so its one-shot icon scene plays again. */}
              <span key={on ? 'on' : 'off'} className={on ? 'gnav__ico is-pop' : 'gnav__ico'}>
                <PixelIcon name={t.icon} play={on} />
              </span>
              <span className="gnav__label">{t.label}</span>
            </a>
          );
        })}
      </div>
      <button type="button" className="gnav__menu" aria-label="Меню" aria-expanded={menuOpen} aria-haspopup="dialog" onClick={openMenu}>
        <PixelIcon name="more" play={menuOpen} />
        <span className="gnav__label">Меню</span>
      </button>
    </nav>
  );
}
