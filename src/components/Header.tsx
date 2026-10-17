import { Coin } from './Coin';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { formatCoins, formatCompactCoins } from '../lib/format';
import { useGame } from '../store/game';
import { openMenu, openSheet } from '../store/ui';

export function Header() {
  const { balance } = useGame();
  return (
    <header className="topbar">
      <div className="topbar__inner">
        <button type="button" className="icon-btn" aria-label="Открыть меню" onClick={openMenu}>
          <Icon name="menu" />
        </button>
        <a href="#/" className="topbar__logo" aria-label="GG BRAINX — на главную">
          <Logo />
        </a>
        <button
          type="button"
          className="balance-chip"
          aria-label={`Баланс ${formatCoins(balance)} монет. Пополнить`}
          onClick={() => openSheet('deposit')}
        >
          <Coin size={18} />
          <span className="balance-chip__value">{formatCompactCoins(balance)}</span>
          <span className="balance-chip__plus">
            <Icon name="plus" size={14} />
          </span>
        </button>
        <button type="button" className="icon-btn" aria-label="Настройки" onClick={() => openSheet('settings')}>
          <Icon name="settings" />
        </button>
      </div>
    </header>
  );
}
