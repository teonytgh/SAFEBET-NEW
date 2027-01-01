import { useState } from 'react';
import { Glyph } from './Glyph';
import { Poster } from './goo/Poster';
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
    <Poster
      kind="news"
      tone="grape"
      kicker="Наш канал"
      title="Коды и раздачи — первым"
      text="Промокоды, ивенты и розыгрыши брейнротов"
      go="Подписаться"
      onClick={() => {
        openTelegramLink(NEWS_URL);
        hide();
      }}
      onClose={hide}
      art={<Glyph name="megaphone" size={78} />}
    />
  );
}
