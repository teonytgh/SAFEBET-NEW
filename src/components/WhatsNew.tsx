import { useEffect, useState } from 'react';
import { Sheet } from './Sheet';
import { sfx } from '../lib/sound';

/**
 * «Что нового» (2026-11-05, the owner: «при входе в мини-апп о новой обнове — добавили мутации … приятной игры»): shown
 * once per device for each NEWS_ID, a little after the app opens. A new update = a new NEWS_ID and new lines.
 */
const NEWS_ID = 'chests-meme-2026-11';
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
    <Sheet open={open} onClose={close} title="Новое: Сундуки Сэмми и мемные кейсы!" className="news-sheet">
      <div className="news-art" aria-hidden="true">
        <img src="/brainrots/sammyni-fatini.webp" alt="" decoding="async" />
        <img src="/cases/meme-vas.webp" alt="" decoding="async" />
      </div>
      <ul className="news-list">
        <li>
          <b>Сундуки Сэмми</b> — поставь брейнротов и открывай сундуки: в 4 из 6 добыча, в 2 прячется мимик. Каждый сундук поднимает множитель до
          x13.20 — забери вовремя.
        </li>
        <li>
          <b>Мемные кейсы</b> — Вась, Птичка, Верити, Медведь и Котость в новой теме «Мемные» на главной.
        </li>
        <li>
          <b>Где найти</b> — сундуки: Меню → «Игровые режимы».
        </li>
      </ul>
      <button type="button" className="btn btn--primary btn--lg btn--block" onClick={close}>
        Играть!
      </button>
    </Sheet>
  );
}
