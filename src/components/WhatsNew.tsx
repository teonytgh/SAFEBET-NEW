import { useEffect, useState } from 'react';
import { Sheet } from './Sheet';
import { sfx } from '../lib/sound';

/**
 * «Что нового» (2026-11-05, the owner: «при входе в мини-апп о новой обнове — добавили мутации … приятной игры»): shown
 * once per device for each NEWS_ID, a little after the app opens. A new update = a new NEWS_ID and new lines.
 */
const NEWS_ID = 'button-bottle-2026-11';
const KEY = 'brainrotcrash:news-seen';

const seen = () => {
  try {
    return localStorage.getItem(KEY) === NEWS_ID;
  } catch {
    return true;
  }
};

export function WhatsNew() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (seen()) return;
    const t = window.setTimeout(() => setOpen(true), 1500);
    return () => window.clearTimeout(t);
  }, []);

  function close() {
    sfx.tap();
    setOpen(false);
    try {
      localStorage.setItem(KEY, NEWS_ID);
    } catch {
      /* private mode: it may show again next time */
    }
  }

  return (
    <Sheet open={open} onClose={close} title="Новые игры: Кнопка и Бутылочка!" className="news-sheet">
      <div className="news-art" aria-hidden="true">
        <img src="/games/button-up.webp" alt="" decoding="async" />
        <img src="/games/bottle.webp" alt="" decoding="async" />
      </div>
      <ul className="news-list">
        <li>
          <b>Кнопка</b> — поставь брейнротов и жми: каждое нажатие поднимает множитель (шанс шага 60%), забери вовремя. Сгорело — получишь монетки
          за участие.
        </li>
        <li>
          <b>Бутылочка</b> — вокруг бутылки 6 брейнротов под твою ставку, у каждого написан настоящий шанс. Крути — на кого укажет, тот твой.
        </li>
        <li>
          <b>Где найти</b> — Меню → «Игровые режимы».
        </li>
      </ul>
      <button type="button" className="btn btn--primary btn--lg btn--block" onClick={close}>
        Играть!
      </button>
    </Sheet>
  );
}
