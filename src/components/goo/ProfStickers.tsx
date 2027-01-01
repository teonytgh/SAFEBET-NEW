import type { Brainrot } from '../../../shared/types';
import { cx, formatCoins, formatCompactCoins } from '../../lib/format';
import { tierOf } from '../../lib/tier';
import { Coin } from '../Coin';
import '../../styles/goo/prof-stickers.css';

/** Cut-out shapes of the stat stickers, 100 × 100. */
const SHAPES = {
  badge: 'M50 3 C57 3 61 10 68 11 C75 12 82 8 88 14 C94 20 90 27 91 34 C92 41 99 45 97 53 C95 61 87 61 84 67 C81 74 84 82 77 86 C70 90 64 85 57 87 C52 88 48 95 41 93 C33 91 33 83 27 79 C21 75 12 76 9 69 C6 61 12 56 12 49 C12 42 4 37 7 29 C10 21 18 23 24 18 C29 14 29 6 37 4 C43 2 45 3 50 3 Z',
  bolt: 'M50 2 L61 15 L77 9 L79 26 L96 30 L88 45 L98 59 L82 66 L82 83 L65 82 L55 96 L42 85 L26 91 L23 74 L6 70 L14 55 L3 41 L19 34 L18 17 L35 18 Z',
  dice: 'M20 8 H80 C89 8 94 14 94 22 V78 C94 87 88 92 80 92 H20 C11 92 6 86 6 78 V22 C6 13 12 8 20 8 Z',
  cloud: 'M28 88 C12 88 3 78 4 66 C5 56 12 50 20 49 C17 32 28 16 46 16 C60 16 69 24 73 35 C88 34 97 45 96 60 C95 77 86 88 70 88 Z',
} as const;
type Shape = keyof typeof SHAPES;

export function StatSticker({ shape, tone, icon, label, value, tilt = 0 }: { shape: Shape; tone: string; icon: string; label: string; value: number; tilt?: number }) {
  return (
    <div className="stick" data-tone={tone} style={{ '--tilt': `${tilt}deg` } as React.CSSProperties}>
      <div className="stick__cut">
      <svg viewBox="-4 -4 108 108" aria-hidden="true">
        <path d={SHAPES[shape]} fill="#fff" stroke="#fff" strokeWidth="11" strokeLinejoin="round" />
        <path d={SHAPES[shape]} fill="var(--t)" stroke="#1c0d31" strokeWidth="4" strokeLinejoin="round" />
      </svg>
      <img src={`/goo/i/${icon}.svg`} width={30} height={30} alt="" decoding="async" />
      <b title={formatCoins(value)}>{formatCompactCoins(value)}</b>
      </div>
      <span>{label}</span>
    </div>
  );
}

export interface PlayStats {
  casesOpened: number;
  upgrades: number;
  diceRolls: number;
  crashRounds: number;
}

/** What was played, as stickers on the page. */
export function StatStickers({ stats }: { stats: PlayStats }) {
  return (
    <div className="sticks">
      <StatSticker shape="badge" tone="orange" icon="cases" label="кейсов" value={stats.casesOpened} tilt={-5} />
      <StatSticker shape="bolt" tone="lime" icon="upgrade" label="апгрейдов" value={stats.upgrades} tilt={4} />
      <StatSticker shape="dice" tone="sky" icon="dice" label="дайсов" value={stats.diceRolls} tilt={5} />
      <StatSticker shape="cloud" tone="pink" icon="crash" label="крашей" value={stats.crashRounds} tilt={-3} />
    </div>
  );
}

/** The best drop: an instant photo held by a strip of tape. */
export function BestDrop({ b }: { b: Brainrot | null }) {
  return (
    <figure className={cx('shot', b && `tier-${tierOf(b.price)}`)}>
      <i className="shot__tape" aria-hidden="true" />
      <div className={cx('shot__pic', b ? 'g-rays' : 'is-empty')}>
        {b ? <img src={b.image} alt="" loading="lazy" decoding="async" /> : <span>?</span>}
      </div>
      <figcaption>
        <small>Лучший дроп</small>
        <b>{b ? b.name : 'Ещё впереди'}</b>
        {b && (
          <span className="shot__price">
            {formatCoins(b.price)} <Coin size={17} />
          </span>
        )}
      </figcaption>
    </figure>
  );
}
