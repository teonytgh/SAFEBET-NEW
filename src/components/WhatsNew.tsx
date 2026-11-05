import { useEffect, useState } from 'react';
import { Sheet } from './Sheet';
import { MutIcon } from './MutMark';
import { MUTATIONS } from '../../shared/mutations';
import { sfx } from '../lib/sound';

/**
 * «Что нового» (2026-11-05, the owner: «при входе в мини-апп о новой обнове — добавили мутации … приятной игры»): shown
 * once per device for each NEWS_ID, a little after the app opens. A new update = a new NEWS_ID and new lines.
 */
const NEWS_ID = 'mutations-2026-11';
const KEY = 'brainrotcrash:news-seen';

const seen = () => {
  try {
    return localStorage.getItem(KEY) === NEWS_ID;
  } catch {
    return true;
  }
};

const ART = ['dragon-cannelloni--rainbow', 'strawberry-elephant--galaxy', 'meowl--lava'];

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
    <Sheet open={open} onClose={close} title="Обновление: мутации!" className="news-sheet">
      <div className="news-art" aria-hidden="true">
        {ART.map((id) => (
          <img key={id} src={`/brainrots/mutations/${id}.webp`} alt="" decoding="async" />
        ))}
      </div>
      <div className="news-icons" aria-hidden="true">
        {MUTATIONS.map((m) => (
          <MutIcon key={m.id} id={m.id} size={26} />
        ))}
      </div>
      <ul className="news-list">
        <li>
          <b>15 мутаций</b> — Gold, Diamond, Candy, Lava, Galaxy, Rainbow, Yin Yang, Radioactive, Cursed, Divine, Cyber,
          Phantom, Crystal, Eclipse и Bloodrot. У каждого брейнрота теперь есть мутированные версии.
        </li>
        <li>
          <b>Дороже обычных</b> — чем дороже брейнрот, тем больше добавляет мутация.
        </li>
        <li>
          <b>В кейсах и апгрейдере</b> — мутации выпадают из кейсов, а в апгрейдере нажми на цель и выбери мутацию.
        </li>
        <li>
          <b>В играх</b> — ставь мутированных брейнротов в краш, мины, дайсы и FUSE, как обычных.
        </li>
      </ul>
      <button type="button" className="btn btn--primary btn--lg btn--block" onClick={close}>
        Приятной игры!
      </button>
    </Sheet>
  );
}
