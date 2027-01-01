import { useRef } from 'react';
import type { Brainrot } from '../../shared/types';
import { Flapper, ReelLane, type ReelSize } from './goo/Reel';

const SIZE: ReelSize = { w: 92, h: 112, length: 48, winIndex: 40, names: true };

interface Props {
  pool: { brainrot: Brainrot; weight: number }[];
  won: Brainrot;
  durationMs: number;
  /** Mystery cases keep every card a «?» until the winner flips over. */
  mystery?: boolean;
  /** Only one of several simultaneous reels should click, or the ticks double up. */
  ticks?: boolean;
  onLanded?: () => void;
}

/** A small prize reel in its own window (battles) that spins once on mount and lands the given drop under the flapper. */
export function SpinReel({ pool, won, durationMs, mystery, ticks = true, onLanded }: Props) {
  const marker = useRef<HTMLSpanElement>(null);
  return (
    <div className="greelbox">
      <Flapper innerRef={marker} />
      <ReelLane pool={pool} won={won} size={SIZE} durationMs={durationMs} running mystery={mystery} ticks={ticks} marker={marker} onLanded={onLanded} />
    </div>
  );
}
