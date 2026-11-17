import { useState } from 'react';
import { Glyph } from './Glyph';
import { Icon } from './Icon';
import { NEWS_URL } from '../../shared/links';
import { openTelegramLink } from '../lib/telegram';

const KEY = 'brainrotcrash:channel-strip';

/**
 * The news channel on the home page (2026-11-04, the owner: «маркетинг, чтоб больше в наш тгк заходили»): what the
 * channel really gives — promo codes, giveaways, events first. Hidden for good once tapped or closed (this device).
 */
export function ChannelStrip() {
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch {
      return false;
    }
  });
  if (hidden || !NEWS_URL) return null;
  const hide = () => {
    setHidden(true);
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      /* private mode */
    }
  };
  return (
    <section className="channel-strip" aria-label="Наш Telegram-канал">
      <span className="channel-strip__icon" aria-hidden="true">
        <Glyph name="send" size={34} />
      </span>
      <span className="channel-strip__body">
        <b>Промокоды и раздачи — первыми</b>
        <small>Подпишись на канал: новые коды, ивенты и розыгрыши брейнротов</small>
      </span>
      <button
        type="button"
        className="btn btn--primary btn--sm"
        onClick={() => {
          openTelegramLink(NEWS_URL);
          hide();
        }}
      >
        Подписаться
      </button>
      <button type="button" className="channel-strip__close" aria-label="Скрыть" onClick={hide}>
        <Icon name="close" size={14} />
      </button>
    </section>
  );
}
