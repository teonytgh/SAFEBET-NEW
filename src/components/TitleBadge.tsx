import { useState, type CSSProperties } from 'react';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import type { Me } from '../api/queries';
import { share } from '../lib/telegram';

type Title = Me['user']['titles'][number];

const date = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long' });

function rarity(holders: number) {
  if (holders <= 1) return 'Только у тебя';
  return `Есть у ${holders} игроков`;
}

export function TitleIcon({ title, size = 30 }: { title: Pick<Title, 'icon' | 'color' | 'name'>; size?: number }) {
  return (
    <span className="title-icon" style={{ '--glow': title.color, width: size, height: size } as CSSProperties}>
      <img src={title.icon} alt="" />
    </span>
  );
}

/** Small glowing icon next to the name; tapping it explains the title. */
export function TitleBadges({ titles, owner }: { titles: Title[]; owner: string }) {
  const [open, setOpen] = useState<Title | null>(null);
  if (!titles.length) return null;
  return (
    <>
      <span className="title-row">
        {titles.map((t) => (
          <button key={t.id} type="button" className="title-btn" aria-label={`Титул «${t.name}»`} onClick={() => setOpen(t)}>
            <TitleIcon title={t} />
          </button>
        ))}
      </span>
      <Sheet open={!!open} onClose={() => setOpen(null)} title="Титул">
        {open && (
          <div className="title-card" style={{ '--glow': open.color } as CSSProperties}>
            <TitleIcon title={open} size={96} />
            <p className="title-card__name">{open.name}</p>
            {open.description && <p className="title-card__text">{open.description}</p>}
            <dl className="title-card__meta">
              <div>
                <dt>Получен</dt>
                <dd>{date.format(open.grantedAt)}</dd>
              </div>
              <div>
                <dt>Редкость</dt>
                <dd>{rarity(open.holders)}</dd>
              </div>
            </dl>
            <button type="button" className="btn btn--ghost btn--block" onClick={() => share(`${owner} получил титул «${open.name}» в BrainrotCrash!`)}>
              <Icon name="arrowRight" size={18} /> Поделиться
            </button>
          </div>
        )}
      </Sheet>
    </>
  );
}
