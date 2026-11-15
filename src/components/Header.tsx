import { Avatar } from './Avatar';
import { Coin } from './Coin';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { DemoIcon } from './DemoTag';
import { TopNav } from './TopNav';
import { AutumnGarland } from './AutumnGarland';
import { useEffect, useState } from 'react';
import { useLayout } from '../store/layout';
import { fullscreenApi } from '../lib/telegram';
import { act, setMe, useMe } from '../api/queries';
import { errorMessage } from '../api/client';
import { toast } from '../store/toast';
import { cx, formatCoins, formatCompactCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { openMenu, openSheet } from '../store/ui';

/** «v3» look (2026-11-15): `<html data-v3>` in index.html. */
export const v3On = () => typeof document !== 'undefined' && 'v3' in document.documentElement.dataset;

export function Header() {
  const { user, maintenance } = useMe();
  const { mode } = useLayout();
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
        {/* Settings right after the logo (2026-11-09, the owner: «настройки передвинь после лого»). */}
        <button type="button" className="icon-btn topbar__settings" aria-label="Настройки" onClick={() => openSheet('settings')}>
          <Icon name="settings" size={20} />
        </button>
        <MailButton />
        {/* v3 (2026-11-15): the PC sections live in the header row, BrainrotFarm-style; the sidebar is gone. */}
        {mode === 'pc' && v3On() && <TopNav />}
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
        {/* The profile takes the room the settings had (2026-11-09, the owner): a pill with the avatar and the name. */}
        <a href={routeHref('profile')} className="topbar__me" aria-label="Профиль и инвентарь">
          <Avatar user={user} size={32} />
          <span className="topbar__me-name">{user.name?.split(' ')[0] || 'Профиль'}</span>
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

/**
 * «Почта» (2026-11-12): an envelope by the settings; its edge glows red while a letter is unread or a gift waits,
 * with the count on it (the owner: «если что-то есть — горел край красным»).
 */
function MailButton() {
  const { mail } = useMe();
  const unread = mail?.unread ?? 0;
  const gifts = mail?.gifts ?? 0;
  const hot = unread > 0 || gifts > 0;
  const count = Math.max(unread, gifts);
  return (
    <a
      href={routeHref('mail')}
      className={cx('icon-btn topbar__mail', hot && 'is-hot', gifts > 0 && 'has-gift')}
      aria-label={hot ? `Почта: ${gifts ? `подарков ${gifts}` : `новых писем ${unread}`}` : 'Почта'}
    >
      <Icon name="mail" size={20} />
      {hot && <span className="topbar__mail-badge">{count > 9 ? '9+' : count}</span>}
    </a>
  );
}
