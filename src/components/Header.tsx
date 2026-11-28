import { Avatar } from './Avatar';
import { Coin } from './Coin';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { DemoIcon } from './DemoTag';
import { useEffect, useState } from 'react';
import { useLayout } from '../store/layout';
import { fullscreenApi } from '../lib/telegram';
import { act, setMe, useCatalog, useMe } from '../api/queries';
import { seasonOn } from '../lib/winter';
import { errorMessage } from '../api/client';
import { toast } from '../store/toast';
import { cx, formatCoins, formatCompactCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { openMenu, openSheet } from '../store/ui';

export function Header() {
  const { user, maintenance } = useMe();
  const { mode } = useLayout();
  // The chosen wallet (2026-11-04): the chip shows only what that wallet holds — own coins or demo coins.
  const demoMode = user.walletMode === 'demo';
  const shown = demoMode ? user.demoBalance : Math.max(0, Math.round((user.balance - user.demoBalance) * 100) / 100);
  return (
    <header className="topbar">
      <div className="topbar__inner">
        {/* 2026-11-27 rework: the menu button on the left on every phone (the PC has the sidebar). */}
        <button type="button" className="icon-btn topbar__menu" aria-label="Открыть меню" onClick={openMenu}>
          <Icon name="menu" />
        </button>
        <a href="#/" className="topbar__logo" aria-label="BrainrotCrash — на главную">
          <Logo />
        </a>
        <span className="topbar__space" />
        <SnowChip snow={user.snow} />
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
            {formatCompactCoins(shown >= 1000 ? Math.floor(shown) : shown)}
          </span>
          <span className="balance-chip__plus">
            <Icon name="plus" size={14} />
            {/* Until the first deposit the «+» says what it does and glows a little (the owner: «заметнее с первого запуска»). */}
            {!user.deposited && <span className="balance-chip__cta">Пополнить</span>}
          </span>
        </button>
        {(user.demoBalance > 0 || demoMode) && <WalletSwitch demo={demoMode} />}
        {mode === 'pc' && <FullscreenButton />}
        {mode === 'pc' && (
          <a href={routeHref('profile')} className="topbar__me" aria-label="Профиль и инвентарь">
            <Avatar user={user} size={34} />
          </a>
        )}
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
    </header>
  );
}

/** ❄ of the winter season (2026-11-28): shown while it runs (and on the test server early) → the «Новый год» page. */
function SnowChip({ snow }: { snow: number }) {
  const catalog = useCatalog();
  const w = catalog.winter;
  if (!w || !(seasonOn(w) || (catalog.stage === 'test' && Date.now() < w.end))) return null;
  return (
    <a href={routeHref('winter')} className="snow-chip" aria-label={`Снежинки: ${formatCoins(snow)}. Новый год`}>
      <img src="/winter/snow.webp" alt="" width={18} height={18} />
      <span key={snow} className="snow-chip__value">{formatCompactCoins(snow)}</span>
    </a>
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
      <span className="wallet-switch__knob" aria-hidden="true">{demo ? <DemoIcon size={12} /> : <Coin size={14} />}</span>
    </button>
  );
}

/**
 * PC: «Во весь экран» (2026-11-08, the owner). Telegram Desktop's own fullscreen (Bot API 8.0) when it can, else the
 * browser's.
 */
function FullscreenButton() {
  const tg = fullscreenApi();
  const read = () => (tg ? tg.on : !!document.fullscreenElement);
  const [on, setOn] = useState(read);
  useEffect(() => {
    const sync = () => setOn(tg ? tg.on : !!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    const off = tg?.subscribe(sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      off?.();
    };
  }, [tg]);
  if (!tg && !document.documentElement.requestFullscreen) return null;
  const toggle = () => {
    if (tg) {
      if (tg.on) tg.exit();
      else tg.enter();
      return;
    }
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void document.documentElement.requestFullscreen?.().catch(() => toast('Браузер не дал открыть во весь экран'));
  };
  return (
    <button type="button" className="icon-btn topbar__full" aria-label={on ? 'Выйти из полноэкранного режима' : 'Открыть во весь экран'} title={on ? 'Свернуть' : 'Во весь экран'} onClick={toggle}>
      <Icon name={on ? 'shrink' : 'expand'} size={20} />
    </button>
  );
}

