import type { Rank } from '../../shared/ranks';
import { cx } from '../lib/format';
import '../styles/goo/rank.css';

/** A rosette with 14 soft teeth around (32, 32). */
const ROSETTE = (() => {
  const n = 14;
  const at = (i: number, r: number) => {
    const a = (i * Math.PI) / n - Math.PI / 2;
    return `${(32 + r * Math.cos(a)).toFixed(2)} ${(32 + r * Math.sin(a)).toFixed(2)}`;
  };
  let d = `M${at(0, 26)}`;
  for (let i = 0; i < n; i++) d += ` Q${at(i * 2 + 1, 33.5)} ${at(i * 2 + 2, 26)}`;
  return `${d} Z`;
})();

/** A rank's badge: its brainrot on a rosette of the rank's colour (`rk-<tier>` sets --t, --t-hi, --t-lo). */
export function RankBadge({ rank, size = 56 }: { rank: Rank; size?: number }) {
  return (
    <span className={cx('rkb', `rk-${rank.tier}`)} style={{ width: size, height: size }} title={`Ранг: ${rank.name}`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d={ROSETTE} fill="var(--t)" stroke="#1c0d31" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="32" cy="32" r="21" fill="var(--t-hi)" stroke="#1c0d31" strokeWidth="2.5" />
        <path d="M17 27 A16 16 0 0 1 25 17.500" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <img src={`/brainrots/${rank.mascot}.webp`} alt="" loading="lazy" decoding="async" />
    </span>
  );
}
