import type { ReactNode } from 'react';
import { Krash, type KrashMood, type KrashPose } from './Krash';
import { useHat } from './hat';
import { cx } from '../../lib/format';
import '../../styles/goo/scene.css';

/**
 * A page's illustrated hero (the gift alley: bonuses, quests, friends, mail…): a wide scene from public/goo/rewards
 * (scripts/goo/rewards-art.mjs, 1000 × 240 — a phone shows its right half, a PC all of it) with Крашик standing in it.
 * `krash` is placed in the scene's own units, so he keeps his spot at any size and may stick out above the frame.
 */
export interface SceneKrash {
  x: number;
  /** From the floor of the scene up to his feet (units of 240). */
  y: number;
  w: number;
  pose?: KrashPose;
  mood?: KrashMood;
}

export function Scene({ art, krash, children, className, over }: { art: string; krash?: SceneKrash; children?: ReactNode; className?: string; over?: ReactNode }) {
  const hat = useHat();
  return (
    <header className={cx('scene', `scene--${art}`, className)}>
      <span className="scene__clip" aria-hidden="true">
        <img className="scene__art" src={`/goo/rewards/hero-${art}.svg`} alt="" width={1000} height={240} decoding="async" />
      </span>
      <span className="scene__stage" aria-hidden="true">
        {krash && (
          <span className="scene__krash" style={{ left: `${krash.x / 10}%`, bottom: `${krash.y / 2.4}%`, width: `${krash.w / 10}%` }}>
            <Krash pose={krash.pose ?? 'stand'} mood={krash.mood ?? 'idle'} hat={hat} />
          </span>
        )}
        {over}
      </span>
      <div className="scene__copy">{children}</div>
    </header>
  );
}
