import { useEffect, useState } from 'react';
import { Glyph, type GooIcon } from './Glyph';
import { Sheet } from './Sheet';
import { useHat } from './goo/hat';
import { Krash } from './goo/Krash';
import type { Tone } from './SideMenu';
import { sfx } from '../lib/sound';
import '../styles/goo/gates.css';

/**
 * «Что нового» (2026-11-05, the owner: «при входе в мини-апп о новой обнове — добавили мутации … приятной игры»): shown
 * once per device for each NEWS_ID, a little after the app opens. A new update = a new NEWS_ID and new lines.
 */
const NEWS_ID = 'goo-2027-01';
const KEY = 'brainrotcrash:news-seen';

const NEWS: { icon: GooIcon; tone: Tone; title: string; text: string }[] = [
  { icon: 'palette', tone: 'lime', title: 'Слайм-парк', text: 'Весь дизайн с нуля. Хозяин парка — слайм Крашик.' },
  { icon: 'claw', tone: 'orange', title: 'Автоматы', text: 'Тянешь капсулу и видишь, какие ещё остались внутри.' },
  { icon: 'limit', tone: 'grape', title: 'Лимитные кейсы', text: 'Открытий на всех ограничено — остаток виден на карточке.' },
  { icon: 'flame', tone: 'sun', title: 'Огонёк дней и рамки', text: 'Играй каждый день, расти огонёк и открывай рамки для аватара.' },
  { icon: 'button', tone: 'sky', title: 'Кнопка под пальцем', text: 'Главное действие теперь прямо над нижней панелью.' },
];

const seen = () => {
  try {
    return localStorage.getItem(KEY) === NEWS_ID;
  } catch {
    return true;
  }
};

export function WhatsNew() {
  const [open, setOpen] = useState(false);
  const hat = useHat();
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
    <Sheet open={open} onClose={close} title="Что нового" className="fresh">
      <div className="fresh__hero" aria-hidden="true">
        <span className="fresh__word">
          Слайм-парк
          <br />
          открыт!
        </span>
        <Krash pose="peek" mood="win" hat={hat} />
      </div>
      <ul className="fresh__list">
        {NEWS.map((n) => (
          <li key={n.title}>
            <span className="fresh__ico" data-tone={n.tone}>
              <Glyph name={n.icon} size={36} />
            </span>
            <span>
              <b>{n.title}</b>
              {n.text}
            </span>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn--primary btn--lg btn--block" onClick={close}>
        Играть!
      </button>
    </Sheet>
  );
}
