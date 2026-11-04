import { Avatar } from './Avatar';
import { Coin } from './Coin';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { AutumnGarland } from './AutumnGarland';
import { useState } from 'react';
import { act, setMe, useMe } from '../api/queries';
import { errorMessage } from '../api/client';
import { toast } from '../store/toast';
import { cx, formatCoins, formatCompactCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { openMenu, openSheet } from '../store/ui';

export function Header() {
  const { user, maintenance } = useMe();
  // The chosen wallet (2026-11-04): the chip shows only what that wallet holds — own coins or demo coins.
  const demoMode = user.walletMode === 'demo';
  const shown = demoMode ? user.demoBalance : Math.max(0, Math.round((user.balance - user.demoBalance) * 100) / 100);
  return (
    <header className="topbar">
      <div className="topbar__inner">
        {/* Phones have «Ещё» in the bottom bar; only the PC layout on a narrow window shows this. */}
        <button type="button" className="icon-btn topbar__menu" aria-label="Открыть меню" onClick={openMenu}>
          <Icon name="menu" />
        </button>
        <a href="#/" className="topbar__logo" aria-label="BrainrotCrash — на главную">
          <Logo />
        </a>
        <button
          type="button"
          className={cx('balance-chip', !user.deposited && 'balance-chip--cta', demoMode && 'balance-chip--demo')}
          data-tour="balance"
          data-private="balance"
          aria-label={`${demoMode ? 'Демо-баланс' : 'Баланс'} ${formatCoins(shown)} монет. Пополнить`}
          onClick={() => openSheet('deposit')}
        >
          <Coin size={18} />
          <span key={shown} className="balance-chip__value">
            {formatCompactCoins(shown)}
          </span>
          <span className="balance-chip__plus">
            <Icon name="plus" size={14} />
            {/* Until the first deposit the «+» says what it does and glows a little (the owner: «заметнее с первого запуска»). */}
            {!user.deposited && <span className="balance-chip__cta">Пополнить</span>}
          </span>
        </button>
        {(user.demoBalance > 0 || demoMode) && <WalletSwitch demo={demoMode} />}
        <button type="button" className="icon-btn topbar__settings" aria-label="Настройки" onClick={() => openSheet('settings')}>
          <Icon name="settings" size={20} />
        </button>
        <a href={routeHref('profile')} className="topbar__me" aria-label="Профиль и инвентарь">
          <Avatar user={user} size={36} />
        </a>
      </div>
      {maintenance.enabled && (
        <a className="topbar__notice" href="#/admin/maintenance">
          Тех. работы включены — игроки видят заглушку
        </a>
      )}
      {user.frozen && (
        <div className="topbar__notice topbar__notice--frozen" role="status">
          Аккаунт заморожен — можно только смотреть
        </div>
      )}
      <AutumnGarland />
    </header>
  );
}

/** Own coins ⇄ demo coins: which wallet pays for cases and games, kept until the player flips it. */
function WalletSwitch({ demo }: { demo: boolean }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className={cx('wallet-switch', demo && 'is-demo')}
      disabled={busy}
      aria-label={demo ? 'Играешь на демо-монетах. Переключить на свои' : 'Играешь на своих монетах. Переключить на демо'}
      onClick={async () => {
        setBusy(true);
        try {
          const r = await act<{ mode: string }>('/api/wallet', { mode: demo ? 'real' : 'demo' });
          setMe(r.me);
          toast(demo ? 'Теперь тратятся твои монеты' : 'Теперь тратятся демо-монеты', 'success');
        } catch (err) {
          toast(errorMessage(err), 'error');
        } finally {
          setBusy(false);
        }
      }}
    >
      <span className="wallet-switch__knob" aria-hidden="true">{demo ? 'Д' : 'С'}</span>
      <span className="wallet-switch__txt">{demo ? 'ДЕМО' : 'СВОИ'}</span>
    </button>
  );
}
