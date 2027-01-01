import type { ReactNode } from 'react';
import { Avatar } from '../Avatar';
import { copyText } from '../../lib/copy';
import { Icon } from '../Icon';
import { cx } from '../../lib/format';
import '../../styles/goo/pass-card.css';

/** The bars under the pass: drawn from the ID itself, so every player's are their own. */
function Bars({ id }: { id: string }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const ch of `${id}${id}`) {
    const n = ch.charCodeAt(0);
    const w = 1.6 + (n % 4) * 1.1;
    bars.push({ x, w });
    x += w + 1.8 + ((n >> 2) % 3);
    if (x > 118) break;
  }
  return (
    <svg className="ppass__bars" viewBox={`0 0 ${Math.max(60, x - 2)} 20`} preserveAspectRatio="none" aria-hidden="true">
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y={0} width={b.w} height={20} />
      ))}
    </svg>
  );
}

function Lanyard() {
  return (
    <svg className="ppass__strap" viewBox="0 0 110 74" aria-hidden="true">
      <g stroke="#1c0d31" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M8 -4 L44 40 L58 40 L30 -4 Z" fill="#dc4587" />
        <path d="M102 -4 L66 40 L52 40 L80 -4 Z" fill="#ff7fb6" />
        <path d="M44 36 H66 V47 H44 Z" fill="#c9bfe0" />
        <path d="M55 47 V53" />
        <rect x="45" y="52" width="20" height="17" rx="8" fill="none" strokeWidth="5" stroke="#1c0d31" />
      </g>
      <path d="M90 4 L74 24" stroke="#ffc2dd" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The park pass: a paper badge on a lanyard with the player's photo, name and ID. `tone` = the rank's colour class
 * (RankBadge.tsx `rk-…`); `children` go under the person (the rank ribbon), `corner` into the coloured band.
 */
export function ParkPass({
  user,
  name,
  publicId,
  tone,
  title = 'Пропуск в парк',
  badges,
  corner,
  sub,
  onPhoto,
  isPrivate,
  children,
}: {
  user: { photoUrl: string | null; name: string; username?: string | null; frame?: string | null };
  name: string;
  publicId?: string;
  tone: string;
  title?: string;
  badges?: ReactNode;
  corner?: ReactNode;
  sub?: ReactNode;
  onPhoto?: () => void;
  isPrivate?: boolean;
  children?: ReactNode;
}) {
  return (
    <article className={cx('ppass', tone)}>
      <Lanyard />
      <div className="ppass__card">
        <div className="ppass__band">
          <span className="ppass__title">{title}</span>
          <i className="ppass__slot" aria-hidden="true" />
          <span className="ppass__corner">{corner}</span>
        </div>
        <div className="ppass__body">
          <div className={cx('ppass__photo', user.frame && 'has-frame')}>
            <Avatar user={user} size={user.frame ? 74 : 88} />
            {onPhoto && (
              <button type="button" className="ppass__pen" aria-label="Выбрать рамку аватара" onClick={onPhoto}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path d="M4 20 L5.500 14.500 L15.500 4.500 a2 2 0 0 1 2.800 0 L19.500 5.700 a2 2 0 0 1 0 2.800 L9.500 18.500 Z" fill="#fff" stroke="#1c0d31" strokeWidth="2.400" strokeLinejoin="round" />
                  <path d="M13.500 6.500 L17.500 10.500" stroke="#1c0d31" strokeWidth="2.200" />
                </svg>
              </button>
            )}
          </div>
          <div className="ppass__who">
            <span className="ppass__name" data-private={isPrivate ? 'account' : undefined}>
              {name}
            </span>
            {badges && <span className="ppass__badges">{badges}</span>}
            {sub && <span className="ppass__sub">{sub}</span>}
            {publicId && (
              <button type="button" className="ppass__id" onClick={() => copyText(publicId, 'ID скопирован')} aria-label={`Скопировать ID ${publicId}`} data-private={isPrivate ? 'account' : undefined}>
                <Bars id={publicId} />
                <span>
                  ID {publicId} <Icon name="copy" size={13} />
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
      {children}
    </article>
  );
}
