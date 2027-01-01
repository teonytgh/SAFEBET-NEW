import { useState, type CSSProperties } from 'react';
import { FRAMES, nextFrame } from '../../../shared/frames';
import { useMe } from '../../api/queries';
import { cx, plural } from '../../lib/format';
import { Avatar } from '../Avatar';
import { Sheet } from '../Sheet';
import { FrameSheet } from './Frames';
import '../../styles/goo/streak.css';

/** Our own flame with a face-sized belly for the number. */
function Flame({ size, dim }: { size: number; dim?: boolean }) {
  return (
    <svg className={cx('flame', dim && 'is-dim')} viewBox="0 0 64 72" width={size} height={size * 1.125} aria-hidden="true">
      <path d="M35 4C37 16 58 24 58 46C58 60 47 69 32 69C17 69 6 60 6 46C6 34 13 28 16 18C22 21 25 25 25 30C31 24 35 15 35 4Z" fill="var(--f1)" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M33 27C35 34 48 38 48 50C48 59 41 64.5 32 64.500C23 64.5 16 59 16 50C16 43 20 40 22 34C26 36 28 38 28 41C31 38 33 33 33 27Z" fill="var(--f2)" />
      <path d="M14 47C12 38 17 33 19 27" fill="none" stroke="var(--f3)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

const WEEK = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

/** Days in a row in the app (MSK) as a cartoon flame; a tap shows the week and the next avatar frame. Cosmetic only. */
export function StreakChip() {
  const me = useMe();
  const [sheet, setSheet] = useState<'streak' | 'frames' | null>(null);
  const { days, best } = me.streak;
  if (days < 1) return null;
  const next = nextFrame(best);
  const today = new Date(Date.now() + 3 * 3600_000).getUTCDay();
  const word = (n: number) => plural(n, 'день', 'дня', 'дней');
  return (
    <>
      <button type="button" className="streak-chip" aria-label={`Серия: ${days} ${word(days)} подряд`} onClick={() => setSheet('streak')}>
        <Flame size={40} />
        <b className={cx(days > 99 && 'is-long')}>{days}</b>
      </button>
      <Sheet open={sheet === 'streak'} onClose={() => setSheet(null)} title="Серия дней">
        <div className="streak">
          <div className="streak__hero">
            <span className="streak__fire g-pop">
              <Flame size={104} />
              <b className={cx(days > 99 && 'is-long')}>{days}</b>
            </span>
            <div className="g-grow">
              <p className="streak__big">{days} {word(days)} подряд</p>
              <p className="streak__text">Заходи каждый день и открывай рамки для аватара. На шансы и монеты не влияет.</p>
              {best > days && (
                <span className="g-tag" data-tone="sun">
                  Лучшая: {best}
                </span>
              )}
            </div>
          </div>
          <ol className="streak__week" aria-label="Последние 7 дней">
            {[6, 5, 4, 3, 2, 1, 0].map((ago) => {
              const on = ago < days;
              return (
                <li key={ago} className={cx('streak__day', on && 'is-on', !ago && 'is-today')} aria-label={`${WEEK[(today - ago + 7) % 7]}${on ? ', был' : ''}`}>
                  <Flame size={26} dim={!on} />
                  <span>{ago ? WEEK[(today - ago + 7) % 7] : 'сегодня'}</span>
                </li>
              );
            })}
          </ol>
          {next ? (
            <div className="streak__next">
              <Avatar user={me.user} size={52} frame={next.id} />
              <div className="g-grow">
                <p className="streak__label">Следующая рамка</p>
                <p className="streak__name">{next.name}</p>
                <span className="g-bar">
                  <i style={{ '--f': Math.min(1, days / next.days) } as CSSProperties} />
                </span>
              </div>
              <span className="g-tag" data-tone="sun">
                {days} / {next.days}
              </span>
            </div>
          ) : (
            <p className="streak__text streak__all">Все {FRAMES.length} рамок открыты. Красота!</p>
          )}
          <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => setSheet('frames')}>
            Выбрать рамку
          </button>
        </div>
      </Sheet>
      <FrameSheet open={sheet === 'frames'} onClose={() => setSheet(null)} />
    </>
  );
}
