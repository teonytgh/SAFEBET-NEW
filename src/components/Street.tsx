import type { CSSProperties } from 'react';
import { HOUSES, houseMultiplier, type HouseId } from '../../shared/trick';
import { cx } from '../lib/format';

/** What a house's door is doing during the night walk. */
export type DoorState = 'shut' | 'knock' | 'treat' | 'trick';

interface HouseProps {
  id: HouseId;
  door: DoorState;
  /** Route positions (1-based) that stop at this house. */
  stops: number[];
  /** Treats already collected here tonight. */
  done: number;
  disabled: boolean;
  onPick: () => void;
}

/** Five houses, each its own silhouette; the door is a separate shape that swings open. */
function HouseArt({ id }: { id: HouseId }) {
  switch (id) {
    case 'granny':
      return (
        <>
          <path className="hs-smoke" d="M40 14c-3-3 2-5 0-8 3 1 4 4 2 6 2 1 1 3-2 2z" />
          <rect className="hs-wall" x="36" y="16" width="6" height="14" />
          <path className="hs-roof" d="M6 42L30 20l24 22z" />
          <rect className="hs-wall" x="10" y="40" width="40" height="34" rx="2" />
          <rect className="hs-window is-warm" x="14" y="46" width="9" height="9" rx="1.5" />
          <rect className="hs-window is-warm" x="37" y="46" width="9" height="9" rx="1.5" />
          <circle className="hs-flower" cx="16" cy="72" r="2.4" />
          <circle className="hs-flower" cx="45" cy="72" r="2.4" />
        </>
      );
    case 'farm':
      return (
        <>
          <path className="hs-roof is-barn" d="M4 40l8-16h36l8 16z" />
          <rect className="hs-wall is-barn" x="7" y="38" width="46" height="36" rx="1" />
          <path className="hs-trim" d="M8 40l44 32M52 40L8 72" />
          <rect className="hs-window is-warm" x="25" y="27" width="10" height="7" rx="1" />
          <circle className="hs-pumpkin" cx="9" cy="73" r="4.5" />
          <circle className="hs-pumpkin" cx="52" cy="73" r="5" />
          <circle className="hs-pumpkin is-small" cx="45" cy="75" r="3" />
        </>
      );
    case 'haunted':
      return (
        <>
          <path className="hs-roof is-dark" d="M10 30L28 4l20 28z" />
          <path className="hs-wall is-dark" d="M12 28h34l2 46H10z" />
          <rect className="hs-window is-ghostly" x="24" y="16" width="8" height="8" rx="4" />
          <path className="hs-ghost" d="M25.5 23v-4a2.5 2.5 0 0 1 5 0v4l-1-.8-1.2.8-1.3-.8z" />
          <rect className="hs-window is-ghostly" x="15" y="38" width="8" height="10" />
          <rect className="hs-window is-ghostly" x="36" y="38" width="8" height="10" />
          <path className="hs-trim" d="M14 37l10 12M44 37l-9 11" />
        </>
      );
    case 'crypt':
      return (
        <>
          <path className="hs-cross" d="M28 4h4v6h5v4h-5v10h-4V14h-5v-4h5z" />
          <path className="hs-roof is-stone" d="M6 36l24-12 24 12z" />
          <rect className="hs-wall is-stone" x="8" y="35" width="44" height="39" />
          <rect className="hs-column" x="11" y="38" width="5" height="36" />
          <rect className="hs-column" x="44" y="38" width="5" height="36" />
          <path className="hs-mist" d="M2 74c8-4 14 2 22-1s14-3 20 0 10 2 14 1v4H2z" />
        </>
      );
    case 'castle':
      return (
        <>
          <path className="hs-roof is-witch" d="M4 26L10 4l6 22zM44 26l6-22 6 22zM20 18l10-16 10 16z" />
          <rect className="hs-wall is-witch" x="5" y="25" width="10" height="49" />
          <rect className="hs-wall is-witch" x="45" y="25" width="10" height="49" />
          <rect className="hs-wall is-witch" x="15" y="17" width="30" height="57" />
          <rect className="hs-window is-witchy" x="8" y="34" width="4" height="7" rx="2" />
          <rect className="hs-window is-witchy" x="48" y="34" width="4" height="7" rx="2" />
          <rect className="hs-window is-witchy" x="27" y="26" width="6" height="9" rx="3" />
          <path className="hs-flag" d="M30 2v-6l7 3-7 3" />
        </>
      );
  }
}

const DOOR: Record<HouseId, { x: number; y: number; w: number; h: number; rx: number }> = {
  granny: { x: 25, y: 56, w: 10, h: 18, rx: 5 },
  farm: { x: 24, y: 52, w: 12, h: 22, rx: 1 },
  haunted: { x: 24, y: 54, w: 10, h: 20, rx: 1 },
  crypt: { x: 24, y: 48, w: 12, h: 26, rx: 6 },
  castle: { x: 25, y: 50, w: 10, h: 24, rx: 5 },
};

export function House({ id, door, stops, done, disabled, onPick }: HouseProps) {
  const h = HOUSES.find((x) => x.id === id)!;
  const d = DOOR[id];
  return (
    <button
      type="button"
      className={cx('house', `house--${id}`, `is-${door}`, stops.length > 0 && 'is-on-route')}
      onClick={onPick}
      disabled={disabled}
      aria-label={`${h.name}: сладость с шансом ${Math.round(h.chance * 100)}%, x${houseMultiplier(id)}. Добавить в маршрут`}
    >
      <svg className="house__art" viewBox="0 -6 60 86" aria-hidden="true">
        <HouseArt id={id} />
        <rect className="hs-doorway" x={d.x} y={d.y} width={d.w} height={d.h} rx={d.rx} />
        <rect className="hs-door" x={d.x} y={d.y} width={d.w} height={d.h} rx={d.rx} />
      </svg>
      {stops.length > 0 && (
        <span className="house__stops" aria-hidden="true">
          {stops.map((n) => (
            <i key={n}>{n}</i>
          ))}
        </span>
      )}
      {done > 0 && (
        <span className="house__candy" aria-hidden="true">
          <i />
          {done > 1 ? `×${done}` : ''}
        </span>
      )}
      <span className="house__name">{h.name}</span>
      <span className="house__odds">
        <b>x{houseMultiplier(id)}</b>
        <small>{Math.round(h.chance * 100)}%</small>
      </span>
    </button>
  );
}

/** The trick-or-treater: a kid in a ghost sheet with a pumpkin bucket that fills up with candy. */
export function Walker({ at, walking, scared, candy }: { at: number; walking: boolean; scared: boolean; candy: number }) {
  return (
    <span className={cx('walker', walking && 'is-walking', scared && 'is-scared')} style={{ '--at': at } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 40 52">
        <ellipse className="walker__shadow" cx="20" cy="50" rx="12" ry="2.5" />
        <path className="walker__sheet" d="M8 46V20a12 12 0 0 1 24 0v26l-4-3-4 3-4-3-4 3-4-3z" />
        <ellipse className="walker__eye" cx="16" cy="20" rx="2" ry="3" />
        <ellipse className="walker__eye" cx="24" cy="20" rx="2" ry="3" />
        <path className="walker__handle" d="M29 30c3-4 8-4 9 1" />
        <path className="walker__bucket" d="M28 32h11l-1.5 9a3 3 0 0 1-3 2.5h-2a3 3 0 0 1-3-2.5z" />
        <path className="walker__face" d="M31 35l1.5-1.5 1.5 1.5zM34.5 35l1.5-1.5 1.5 1.5zM31.5 38.5c1.5 1 3.5 1 5 0" />
        {candy > 0 && <circle className="walker__candy" cx="33.5" cy="31.5" r={Math.min(4.5, 1.5 + candy)} />}
      </svg>
    </span>
  );
}
