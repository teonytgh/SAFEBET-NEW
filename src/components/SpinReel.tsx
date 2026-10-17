import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { pickWeighted } from '../../shared/cases';
import type { Brainrot } from '../../shared/types';
import { cx } from '../lib/format';
import { reelPool } from '../lib/reel';
import { sfx } from '../lib/sound';
import { tierOf } from '../lib/tier';

const REEL_LENGTH = 48;
const WIN_INDEX = 40;
const CARD = 112;

interface Props {
  pool: { brainrot: Brainrot; weight: number }[];
  won: Brainrot;
  durationMs: number;
  /** Mystery cases keep every card a glowing «?» until the winner flips over. */
  mystery?: boolean;
  /** Only one of several simultaneous reels should click, or the ticks double up. */
  ticks?: boolean;
  onLanded?: () => void;
}

/** A horizontal case reel that spins once on mount and lands the given drop under the marker. */
export function SpinReel({ pool, won, durationMs, mystery, ticks = true, onLanded }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState(0);
  const [landed, setLanded] = useState(false);
  const items = useMemo(() => {
    const filler = reelPool(pool);
    return Array.from({ length: REEL_LENGTH }, (_, i) => (i === WIN_INDEX ? won : pickWeighted(filler, Math.random).brainrot));
  }, [won, pool]);
  const jitter = useMemo(() => (Math.random() - 0.5) * (CARD - 34), []);
  const landedRef = useRef(onLanded);
  landedRef.current = onLanded;

  useLayoutEffect(() => {
    const width = viewport.current?.clientWidth ?? 0;
    setTarget(-(WIN_INDEX * CARD + CARD / 2 - width / 2 + jitter));
  }, [jitter]);

  useEffect(() => {
    if (!target) return;
    let frame = 0;
    let last = -1;
    const width = viewport.current?.clientWidth ?? 0;
    const loop = () => {
      if (ticks && track.current) {
        const x = new DOMMatrixReadOnly(getComputedStyle(track.current).transform).m41;
        const index = Math.floor((-x + width / 2) / CARD);
        if (index !== last) {
          if (last !== -1) sfx.tick();
          last = index;
        }
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    const done = setTimeout(() => {
      setLanded(true);
      landedRef.current?.();
    }, durationMs + 80);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(done);
    };
  }, [target, durationMs, ticks]);

  const style: CSSProperties = {
    transform: `translateX(${target}px)`,
    transition: target ? `transform ${durationMs}ms cubic-bezier(0.08, 0.7, 0.12, 1)` : 'none',
  };

  return (
    <div className="reel reel--battle" ref={viewport}>
      <span className="reel__marker" aria-hidden="true" />
      <div className="reel__track" ref={track} style={style}>
        {items.map((b, i) => {
          const reveal = landed && i === WIN_INDEX;
          if (mystery && !reveal) {
            return (
              <div key={i} className="reel__card reel__card--mystery" aria-hidden="true">
                <span className="reel__q">?</span>
              </div>
            );
          }
          return (
            <div key={i} className={cx('reel__card', `tier-${tierOf(b.price)}`, reveal && 'is-won', reveal && mystery && 'is-flipped')}>
              <img src={b.image} alt="" />
              <span>{b.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
