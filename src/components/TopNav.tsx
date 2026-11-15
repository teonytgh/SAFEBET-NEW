import { useEffect, useRef, useState } from 'react';
import { Glyph } from './Glyph';
import { Icon } from './Icon';
import { EARLY, GAMES, ITEM_GLYPH } from './SideMenu';
import { useCatalog, useMe } from '../api/queries';
import { cx } from '../lib/format';
import { routeHref, useRoute, type RouteName } from '../lib/router';
import { openMenu } from '../store/ui';

/**
 * PC navigation in the header (2026-11-15, «v3», the owner's BrainrotFarm reference: «как у них, но свой вариант»):
 * the sections in one row with our duotone icons, every stake game behind «Игры» (a panel of tiles), and «Ещё» opening
 * the full menu drawer (mail, achievements, admin…). Replaces the left sidebar on a PC.
 */
const ITEMS: { route: RouteName; label: string }[] = [
  { route: 'home', label: 'Главная' },
  { route: 'bonuses', label: 'Бонусы' },
  { route: 'quests', label: 'Задания' },
  { route: 'pass', label: 'Батл пасс' },
  { route: 'giveaways', label: 'Розыгрыши' },
  { route: 'referrals', label: 'Рефералы' },
];
const GAME_SET = new Set<RouteName>(GAMES.map((g) => g.route));

export function TopNav() {
  const route = useRoute();
  const { user } = useMe();
  const { gamesLive } = useCatalog();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const games = GAMES.filter((g) => !EARLY.has(g.route) || (gamesLive ?? []).includes(g.route) || user.isAdmin);

  useEffect(() => setOpen(false), [route.name]);
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', off);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', off);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const link = (r: RouteName, label: string) => (
    <a key={r} href={routeHref(r)} className="tnav__link" aria-current={route.name === r ? 'page' : undefined}>
      {ITEM_GLYPH[r] && <Glyph name={ITEM_GLYPH[r]!} size={20} />}
      <span>{label}</span>
    </a>
  );

  return (
    <nav className="tnav" aria-label="Разделы">
      {link('home', 'Главная')}
      <div className="tnav__games" ref={box}>
        <button
          type="button"
          className={cx('tnav__link', GAME_SET.has(route.name) && 'is-current')}
          aria-expanded={open}
          aria-haspopup="true"
          onClick={() => setOpen((v) => !v)}
        >
          <Glyph name="upgrade" size={20} />
          <span>Игры</span>
          <Icon name="chevronDown" size={14} className="tnav__chev" />
        </button>
        {open && (
          <div className="tnav__panel" role="menu">
            {games.map((g) => (
              <a key={g.route} role="menuitem" data-g={g.route} href={routeHref(g.route)} className="tnav__game" aria-current={route.name === g.route ? 'page' : undefined}>
                <span className="tnav__game-ico">{ITEM_GLYPH[g.route] && <Glyph name={ITEM_GLYPH[g.route]!} size={24} />}</span>
                <b>{g.label}</b>
                <small>{g.hint}</small>
              </a>
            ))}
          </div>
        )}
      </div>
      {ITEMS.slice(1).map((i) => link(i.route, i.label))}
      <button type="button" className="tnav__link" onClick={openMenu}>
        <Icon name="menu" size={18} />
        <span>Ещё</span>
      </button>
    </nav>
  );
}
