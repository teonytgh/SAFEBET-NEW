import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Brainrot } from '../../../shared/types';
import '../../styles/goo/reel.css';
import { cx } from '../../lib/format';
import { buildReel } from '../../lib/reel';
import { tierOf } from '../../lib/tier';
import { useReelSpin } from '../../lib/useReelSpin';

/** Sizes of a reel's plates in px: one big strip, or several thinner ones on top of each other. */
export interface ReelSize {
  /** Plate width and height; the gap between plates is `REEL_GAP`. */
  w: number;
  h: number;
  /** Plates in the strip and where the drop lies. */
  length: number;
  winIndex: number;
  /** Names under the pictures (only where there is room to read them). */
  names?: boolean;
}
export const REEL_GAP = 8;

const vars = (s: ReelSize) => ({ '--pw': `${s.w}px`, '--ph': `${s.h}px`, '--pg': `${REEL_GAP}px` }) as CSSProperties;

/** One prize plate: the picture on a sunburst in its rarity colour; `q` = a mystery plate that keeps its secret. */
export function Plate({ b, names, q, className }: { b: Brainrot; names?: boolean; q?: boolean; className?: string }) {
  if (q) {
    return (
      <div className={cx('gplate gplate--q', className)} aria-hidden="true">
        <b>?</b>
      </div>
    );
  }
  const tier = tierOf(b.price);
  return (
    <div data-tier={tier} className={cx('gplate', `tier-${tier}`, names && 'has-name', className)}>
      <img src={b.image} alt="" decoding="async" draggable={false} />
      {names && <span>{b.name}</span>}
    </div>
  );
}

/** The flapper on top of the reel: a drop of goo on a hinge; every plate that passes kicks it (like a prize wheel's). */
export function Flapper({ innerRef }: { innerRef?: React.Ref<HTMLSpanElement> }) {
  return (
    <span className="gflap" ref={innerRef} aria-hidden="true">
      <svg viewBox="0 0 44 52" width="44" height="52">
        <path d="M6 12 C6 3 38 3 38 12 C39 22 31 27 28 35 C26 41 25 48 22 48 C19 48 18 41 16 35 C13 27 5 22 6 12 Z" fill="var(--lime)" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
        <path d="M33 11 C34 19 28 24 25 32 C23.500 37 23 42 22 45 C21 45 20.500 43 20 41 C23 31 29 23 28 9 Z" fill="var(--lime-lo)" />
        <circle cx="22" cy="14" r="6.500" fill="var(--sun)" stroke="var(--ink)" strokeWidth="3.500" />
        <path d="M11 14 C11 11 13 9.500 15 9" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  );
}

const KICK: Keyframe[] = [{ transform: 'translateX(-50%) rotate(17deg)' }, { transform: 'translateX(-50%) rotate(0deg)' }];

interface Props {
  pool: { brainrot: Brainrot; weight: number }[];
  /** The drop the server rolled: the reel makes one flight and stops on it. */
  won: Brainrot;
  size: ReelSize;
  durationMs: number;
  running: boolean;
  instant?: boolean;
  /** Mystery cases keep every plate a «?» until the winner flips over. */
  mystery?: boolean;
  /** Only one of several simultaneous reels clicks and kicks the flapper. */
  ticks?: boolean;
  marker?: React.RefObject<HTMLSpanElement | null>;
  onLanded?: () => void;
}

/** A strip of prize plates that flies once and stops exactly on `won`. */
export function ReelLane({ pool, won, size, durationMs, running, instant, mystery, ticks = true, marker, onLanded }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [landed, setLanded] = useState(false);
  // The strip is built once per flight: a catalog refresh in the middle must not reshuffle the plates on screen.
  const [items] = useState(() => buildReel(pool, size.length, size.winIndex, won));

  useReelSpin({
    viewport,
    track,
    marker: ticks ? marker : undefined,
    kick: KICK,
    winIndex: size.winIndex,
    step: size.w + REEL_GAP,
    durationMs,
    running,
    instant,
    ticks,
    onLanded: () => {
      setLanded(true);
      onLanded?.();
    },
  });

  return (
    <div className={cx('glane', landed && 'is-landed')} style={vars(size)} ref={viewport}>
      <div className="glane__track" ref={track}>
        {items.map((b, i) => {
          const win = landed && i === size.winIndex;
          return <Plate key={i} b={b} names={size.names} q={mystery && !win} className={cx(win && 'is-won', win && mystery && 'is-flipped')} />;
        })}
      </div>
    </div>
  );
}

/** Before an opening: the prizes lie still in the window, dearest first; a finger leafs through them. */
export function PrizeStrip({ prizes, size, mystery, offset = 0 }: { prizes: Brainrot[]; size: ReelSize; mystery?: boolean; offset?: number }) {
  const view = useRef<HTMLDivElement>(null);
  const list = useMemo(() => (offset ? [...prizes.slice(offset % prizes.length), ...prizes.slice(0, offset % prizes.length)] : prizes), [prizes, offset]);
  // The second plate in the middle, so it is clear at a glance that the strip goes on to both sides.
  useEffect(() => {
    const el = view.current;
    if (el) el.scrollLeft = Math.max(0, (size.w + REEL_GAP) * 1.5 + REEL_GAP / 2 - el.clientWidth / 2);
  }, [size, list]);
  return (
    <div className="glane glane--still" style={vars(size)} ref={view} aria-hidden="true">
      <div className="glane__track">
        {list.map((b, i) => (
          <Plate key={`${b.id}-${i}`} b={b} names={size.names} q={mystery} />
        ))}
      </div>
    </div>
  );
}
