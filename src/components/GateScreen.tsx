import type { ReactNode } from 'react';
import { Glyph, type GooIcon } from './Glyph';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { useHat } from './goo/hat';
import { Krash, type KrashMood } from './goo/Krash';
import { cx } from '../lib/format';
import { BOT_LINK } from '../lib/telegram';
import '../styles/goo/gates.css';

const until = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short' });

/** The striped barrier across the park's road: what stands between Крашик and the player. */
export function Barrier({ tone = '#ffd23f' }: { tone?: string }) {
  return (
    <svg className="lobby__bar" viewBox="0 0 320 96" aria-hidden="true" focusable="false">
      <g stroke="#1c0d31" strokeWidth={5} strokeLinejoin="round">
        <path d="M42 40h22v46h12v8H30v-8h12zM256 40h22v46h12v8h-46v-8h12z" fill="#8e80b4" />
        <rect x={8} y={18} width={304} height={38} rx={11} fill="#fff" />
      </g>
      <g fill={tone}>
        {[24, 80, 136, 192, 248].map((x) => (
          <path key={x} d={`M${x + 18} 20.5h26l-20 33h-26z`} />
        ))}
      </g>
      <rect x={8} y={18} width={304} height={38} rx={11} fill="none" stroke="#1c0d31" strokeWidth={5} />
      <g stroke="#1c0d31" strokeWidth={5}>
        <circle cx={53} cy={14} r={10} fill="#ff5f63" />
        <circle cx={267} cy={14} r={10} fill="#ff5f63" />
      </g>
    </svg>
  );
}

/** A full-screen stop before the park: logo, Крашик with a prop, a board with the words, the button in the thumb's reach. */
function Lobby({ title, mood, prop, barrier, tone, children, action }: { title: string; mood: KrashMood; prop: GooIcon; barrier?: string; tone?: 'red'; children?: ReactNode; action?: ReactNode }) {
  const hat = useHat();
  return (
    <main className={cx('lobby', tone && `lobby--${tone}`)}>
      <div className="lobby__logo">
        <Logo />
      </div>
      <div className="lobby__scene" aria-hidden="true">
        <span className="lobby__prop">
          <Glyph name={prop} size={88} />
        </span>
        <Krash pose="stand" mood={mood} hat={hat} />
        {barrier && <Barrier tone={barrier} />}
      </div>
      <div className="lobby__board">
        <h1>{title}</h1>
        {children}
      </div>
      {action && <div className="lobby__act">{action}</div>}
    </main>
  );
}

export function SplashScreen() {
  return (
    <main className="lobby lobby--splash" aria-busy="true">
      <span className="lobby__hop">
        <Krash pose="stand" mood="idle" />
      </span>
      <span className="lobby__word">
        BRAINROT <b>CRASH</b>
      </span>
      <p>Открываем ворота парка…</p>
    </main>
  );
}

export function TelegramOnlyScreen() {
  return (
    <Lobby
      title="Вход через Telegram"
      mood="win"
      prop="send"
      action={
        <a className="btn btn--primary btn--lg btn--block" href={BOT_LINK}>
          Открыть бота
        </a>
      }
    >
      <p>BrainrotCrash — мини-приложение Telegram: так мы узнаём твой аккаунт и бережём баланс.</p>
    </Lobby>
  );
}

export function BannedScreen({ until: untilMs, reason }: { until: number | null; reason: string | null }) {
  return (
    <Lobby title="Аккаунт заблокирован" mood="sad" prop="lock" barrier="#ff5f63" tone="red">
      <p>{untilMs ? `Блокировка действует до ${until.format(untilMs)}.` : 'Блокировка бессрочная.'}</p>
      {reason && <p className="lobby__reason">Причина: {reason}</p>}
      <p className="lobby__small">Если это ошибка — напиши в поддержку через бота.</p>
    </Lobby>
  );
}

export function MaintenanceScreen({ message }: { message: string }) {
  return (
    <Lobby
      title="Парк на обновлении"
      mood="sly"
      prop="gear"
      barrier="#ffd23f"
      action={
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => window.location.reload()}>
          Проверить снова
        </button>
      }
    >
      <p>{message || 'Проводим технические работы. Скоро вернёмся — с новыми фишками!'}</p>
    </Lobby>
  );
}

export function ErrorScreen({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Lobby
      title="Не удалось загрузиться"
      mood="sad"
      prop="bolt"
      action={
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={onRetry}>
          <Icon name="reset" size={20} /> Попробовать снова
        </button>
      }
    >
      <p>{message}</p>
    </Lobby>
  );
}
