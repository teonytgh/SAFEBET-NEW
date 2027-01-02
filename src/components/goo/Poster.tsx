import type { ReactNode } from 'react';
import { cx } from '../../lib/format';
import { Icon } from '../Icon';
import type { Tone } from '../SideMenu';
import '../../styles/goo/home-blocks.css';

/** What a poster advertises: each kind has its own paper, cut and decor (home-blocks.css). */
export type PosterKind = 'bf' | 'season' | 'luck' | 'squid' | 'arena' | 'sky' | 'giveaway' | 'live' | 'news';

/**
 * A poster of something that is on right now — pegged to the park's line on the home page, or standing alone elsewhere.
 * The whole poster is the link or the button; `onClose` adds a small cross for the ones a player may hide.
 */
export function Poster({ kind, tone, kicker, title, text, time, go, art, href, onClick, onClose, label }: {
  kind: PosterKind;
  tone: Tone;
  kicker: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  time?: ReactNode;
  go?: string;
  art: ReactNode;
  href?: string;
  onClick?: () => void;
  onClose?: () => void;
  label?: string;
}) {
  const inside = (
    <>
      <span className="poster__art" aria-hidden="true">
        {art}
      </span>
      <span className="poster__body">
        <span className="poster__kicker">{kicker}</span>
        <b className="poster__title">{title}</b>
        {text && <span className="poster__text">{text}</span>}
        {(time || go) && (
          <span className="poster__foot">
            {time && (
              <span className="poster__time">
                <Icon name="clock" size={15} />
                {time}
              </span>
            )}
            {go && (
              <span className="poster__go">
                {go} <Icon name="arrowRight" size={15} />
              </span>
            )}
          </span>
        )}
      </span>
    </>
  );
  return (
    <div className={cx('poster', `poster--${kind}`, !!onClose && 'has-close')} data-tone={tone}>
      {href ? (
        <a className="poster__sheet" href={href} aria-label={label}>
          {inside}
        </a>
      ) : onClick ? (
        <button type="button" className="poster__sheet" onClick={onClick} aria-label={label}>
          {inside}
        </button>
      ) : (
        <div className="poster__sheet" role="status">
          {inside}
        </div>
      )}
      {onClose && (
        <button type="button" className="poster__close" aria-label="Скрыть" onClick={onClose}>
          <Icon name="close" size={14} />
        </button>
      )}
    </div>
  );
}
