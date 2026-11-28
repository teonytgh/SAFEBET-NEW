import { useEffect, useState } from 'react';
import { Sheet } from './Sheet';
import { sfx } from '../lib/sound';

/**
 * «Что нового» (2026-11-05, the owner: «при входе в мини-апп о новой обнове — добавили мутации … приятной игры»): shown
 * once per device for each NEWS_ID, a little after the app opens. A new update = a new NEWS_ID and new lines.
 */
const NEWS_ID = 'winter-2026-12';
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
    <Sheet open={open} onClose={close} title="Новогоднее обновление ❄" className="news-sheet">
      <ul className="news-list">
        <li>
          <b>Снежинки ❄</b> — новая монета сезона: копи за ставки, вход и календарь, трать в Зимней лавке. Меню → «Новый год».
        </li>
        <li>
          <b>Адвент-календарь</b> — окошко каждый день до 25 декабря, потом отсчёт до Нового года и розыгрыш 31-го.
        </li>
        <li>
          <b>Чёрная пятница</b> — каждую пятницу +25% к пополнению, ×3 снежинки и Чёрный кейс.
        </li>
        <li>
          <b>Новый вид</b> — стеклянное меню снизу, цветные игры и фоны кейсов.
        </li>
        <li>
          <b>Краш</b> — новая анимированная ракета.
        </li>
        <li>
          <b>Лидеры недели</b> — пьедестал по обороту ставок: Игры → «Лидеры недели».
        </li>
        <li>
          <b>Апгрейдер</b> — быстрее и легче крутится, новые звуки везде.
        </li>
      </ul>
      <button type="button" className="btn btn--primary btn--lg btn--block" onClick={close}>
        Играть!
      </button>
    </Sheet>
  );
}
