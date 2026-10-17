import { useMemo } from 'react';
import { Coin } from './Coin';
import { Icon, type IconName } from './Icon';
import { Sheet } from './Sheet';
import { formatCoins } from '../lib/format';
import { routeHref, useRoute, type Route } from '../lib/router';
import { getPlayer } from '../lib/telegram';
import { useGame } from '../store/game';
import { closeMenu, openSheet, useUi } from '../store/ui';

export const NAV: { route: Route; label: string; icon: IconName; soon?: boolean }[] = [
  { route: 'home', label: 'Главная', icon: 'home' },
  { route: 'upgrader', label: 'Апгрейдер', icon: 'gauge' },
  { route: 'battle', label: 'Батл', icon: 'shield', soon: true },
  { route: 'dice', label: 'Дайсы', icon: 'dice' },
  { route: 'crash', label: 'Краш', icon: 'rocket' },
  { route: 'quests', label: 'Квесты', icon: 'quests', soon: true },
  { route: 'giveaways', label: 'Розыгрыши', icon: 'trophy', soon: true },
  { route: 'faq', label: 'FAQ', icon: 'help', soon: true },
  { route: 'bonuses', label: 'Бонусы', icon: 'gift', soon: true },
];

export function SideMenu() {
  const { menuOpen } = useUi();
  const { balance } = useGame();
  const route = useRoute();
  const player = useMemo(getPlayer, []);

  return (
    <Sheet open={menuOpen} onClose={closeMenu} title="Меню" variant="drawer">
      <div className="profile">
        <div className="profile__row">
          {player.photoUrl ? (
            <img className="profile__avatar" src={player.photoUrl} alt="" width={56} height={56} />
          ) : (
            <span className="profile__avatar profile__avatar--initial" aria-hidden="true">
              {player.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="profile__who">
            <span className="profile__source">Telegram</span>
            <span className="profile__name">{player.handle ?? player.name}</span>
          </div>
        </div>
        <div className="profile__balance">
          <span className="profile__coins">
            <Coin size={22} />
            {formatCoins(balance)}
          </span>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => openSheet('deposit')}>
            Пополнить
          </button>
        </div>
      </div>

      <nav aria-label="Разделы">
        <ul className="nav">
          {NAV.map((item) => (
            <li key={item.route}>
              <a
                href={routeHref(item.route)}
                className="nav__link"
                aria-current={route === item.route ? 'page' : undefined}
                onClick={closeMenu}
              >
                <Icon name={item.icon} className="nav__icon" />
                <span>{item.label}</span>
                {item.soon && <span className="nav__soon">скоро</span>}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </Sheet>
  );
}
