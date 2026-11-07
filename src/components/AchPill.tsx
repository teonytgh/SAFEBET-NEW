import { useState } from 'react';
import type { AchTier } from '../../shared/achievements';
import { cx } from '../lib/format';

export interface WornAch {
  id: string;
  title: string;
  desc: string;
  tier: AchTier;
  icon: string;
}

/** The worn achievement title under a player's name; a tap shows what it was earned for. */
export function AchPill({ t }: { t: WornAch | null | undefined }) {
  const [open, setOpen] = useState(false);
  if (!t) return null;
  return (
    <span className="ach-pill-wrap">
      <button type="button" className={cx('ach-pill', `ach-tier--${t.tier}`)} aria-expanded={open} onClick={() => setOpen((x) => !x)}>
        <img src={`/brainrots/${t.icon}.webp`} alt="" />
        {t.title}
      </button>
      {open && <span className="ach-pill__desc">🏆 {t.desc}</span>}
    </span>
  );
}
