import { forwardRef } from 'react';
import { cx } from '../../lib/format';

/** Art of «Бутылочка» (2027-01): a barrel top seen from above, our goo bottle and the props in the corners. All drawn here. */

const INK = '#1c0d31';
const WOOD = { hi: '#ffb871', base: '#e0853f', lo: '#a9521f', dark: '#7a3517' };
const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [200 + r * Math.sin(a), 200 - r * Math.cos(a)] as const;
};
const f = (n: number) => n.toFixed(1);
const wedge = (slot: number, r: number) => {
  const [x0, y0] = polar(r, slot * 60 - 30);
  const [x1, y1] = polar(r, slot * 60 + 30);
  return `M200 200 L${f(x0)} ${f(y0)} A${r} ${r} 0 0 1 ${f(x1)} ${f(y1)} Z`;
};
const band = (slot: number, r0: number, r1: number) => {
  const [x0, y0] = polar(r1, slot * 60 - 30);
  const [x1, y1] = polar(r1, slot * 60 + 30);
  const [x2, y2] = polar(r0, slot * 60 + 30);
  const [x3, y3] = polar(r0, slot * 60 - 30);
  return `M${f(x0)} ${f(y0)} A${r1} ${r1} 0 0 1 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} A${r0} ${r0} 0 0 0 ${f(x3)} ${f(y3)} Z`;
};
const ray = (slot: number, k: number) => {
  const [x0, y0] = polar(158, slot * 60 - 30 + k * 15);
  const [x1, y1] = polar(158, slot * 60 - 22.5 + k * 15);
  return `M200 200 L${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)} Z`;
};

export interface WedgeView {
  /** tier-* class: paints the slice; null = an empty one. */
  tier: string | null;
  hit: boolean;
  dim: boolean;
}

export function BarrelTop({ wedges }: { wedges: WedgeView[] }) {
  return (
    <svg className="btl-barrel" viewBox="0 0 400 412" aria-hidden="true">
      {/* the barrel's side under the rim */}
      <circle cx="200" cy="210" r="196" fill={INK} />
      <circle cx="200" cy="207" r="192" fill={WOOD.dark} />
      <circle cx="200" cy="200" r="196" fill={INK} />
      {/* the iron hoop */}
      <circle cx="200" cy="200" r="192" fill="#8e80b4" />
      <path d="M19 246 A192 192 0 0 1 200 8 A192 192 0 0 1 300 36 A200 200 0 0 0 200 20 A180 180 0 0 0 28 250 Z" fill="#f0eaff" opacity=".85" />
      <circle cx="200" cy="200" r="179" fill={WOOD.base} stroke={INK} strokeWidth="4.5" />
      {/* staves of the rim */}
      <path d="M26 228 A176 176 0 0 1 226 26 A172 172 0 0 0 34 226 Z" fill={WOOD.hi} />
      {Array.from({ length: 24 }, (_, i) => {
        const [x0, y0] = polar(160, i * 15 + 7.5);
        const [x1, y1] = polar(178, i * 15 + 7.5);
        return <path key={i} d={`M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)}`} stroke={WOOD.lo} strokeWidth="3.5" strokeLinecap="round" />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = polar(186, i * 30 + 15);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="4.6" fill="#c9bfe0" stroke={INK} strokeWidth="2.5" />
          </g>
        );
      })}
      {wedges.map((w, slot) => (
        <g key={slot} className={cx('btl-wedge', w.tier ?? (slot % 2 ? 'is-blank is-odd' : 'is-blank'), w.hit && 'is-hit', w.dim && 'is-dim')}>
          <path className="btl-wedge__fill" d={wedge(slot, 158)} />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={ray(slot, k)} fill="#fff" opacity=".13" />
          ))}
          <path className="btl-wedge__band" d={band(slot, 147, 158)} />
          <path className="btl-wedge__veil" d={wedge(slot, 158)} />
          <path d={wedge(slot, 158)} fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        </g>
      ))}
      {/* the round mat the bottle turns on */}
      <circle cx="200" cy="200" r="47" fill={INK} />
      <circle cx="200" cy="200" r="42" fill="#492e85" />
      <circle cx="200" cy="200" r="33" fill="none" stroke="#7f5fcc" strokeWidth="4" strokeDasharray="5 9" strokeLinecap="round" />
    </svg>
  );
}

/** The bottle, neck up = 0°; it turns about its middle. */
export const GooBottle = forwardRef<SVGSVGElement, { angle: number; landed: boolean }>(function GooBottle({ angle, landed }, ref) {
  return (
    <svg ref={ref} className={cx('btl-bottle', landed && 'is-landed')} viewBox="-60 -110 120 220" aria-hidden="true" style={{ transform: `rotate(${angle}deg)` }}>
      <ellipse cx="6" cy="6" rx="31" ry="78" fill={INK} opacity=".35" />
      <g className="btl-splash">
        <path d="M-5 -86 Q-9 -99 0 -106 Q9 -99 5 -86 Z" fill="#a4ee2c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="-20" cy="-95" r="5.5" fill="#a4ee2c" stroke={INK} strokeWidth="3.5" />
        <circle cx="21" cy="-91" r="4.5" fill="#a4ee2c" stroke={INK} strokeWidth="3.5" />
      </g>
      <path d="M-11 -68 L-11 -46 C-11 -31 -27 -27 -27 -8 L-27 56 Q-27 74 -9 74 L9 74 Q27 74 27 56 L27 -8 C27 -27 11 -31 11 -46 L11 -68 Z" fill="#8ff3d1" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M-22 -4 Q-14 -12 -6 -5 Q2 2 10 -5 Q17 -11 22 -5 L22 55 Q22 69 9 69 L-9 69 Q-22 69 -22 55 Z" fill="#a4ee2c" />
      <path d="M13 -7 Q18 -10 22 -5 L22 55 Q22 69 9 69 L3 69 Q14 66 14 54 Z" fill="#68bd17" />
      <circle cx="-9" cy="7" r="3.6" fill="#e4ff9a" />
      <circle cx="3" cy="1" r="2.5" fill="#e4ff9a" />
      <rect x="-27" y="16" width="54" height="38" fill="#fff" stroke={INK} strokeWidth="5" />
      <rect x="-24.5" y="46" width="49" height="5.5" fill="#ff7fb6" />
      <ellipse cx="-8" cy="29" rx="5" ry="6.5" fill={INK} />
      <ellipse cx="8" cy="29" rx="5" ry="6.5" fill={INK} />
      <circle cx="-6.5" cy="26.5" r="1.8" fill="#fff" />
      <circle cx="9.5" cy="26.5" r="1.8" fill="#fff" />
      <path d="M-6 39 Q0 44 6 39" stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <rect x="-15" y="-84" width="30" height="17" rx="6" fill="#4fe3b0" stroke={INK} strokeWidth="6" />
      <path d="M-9 -78 H1" stroke="#e4fff5" strokeWidth="4" strokeLinecap="round" />
      <path d="M-5 -58 V-46" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M-19 -12 Q-20 2 -19 10" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  );
});

/** Крашик's hands on the near side of the rim (he stands behind the barrel). */
export function RimHands() {
  const hand = (x: number, y: number, flip: number, rot: number) => (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip} 1)`}>
      <path d="M-17 -12 Q-20 14 -12 19 Q-5 22 -4 12 Q-2 24 5 23 Q12 21 10 10 Q16 18 20 11 Q24 2 16 -14 Z" fill="#a4ee2c" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M-9 -7 Q-2 -12 7 -9" stroke="#e4ff9a" strokeWidth="5" strokeLinecap="round" fill="none" />
    </g>
  );
  return (
    <svg className="btl-hands" viewBox="0 0 220 50" aria-hidden="true">
      {hand(26, 28, 1, -10)}
      {hand(194, 28, -1, 10)}
    </svg>
  );
}

/** Left corner: a crate of goo bottles; right corner: a mug and a cookie plate. Top: a string of bulbs. */
export function TavernProps() {
  const bulb = (x: number, y: number, c: string, hi: string) => (
    <g key={x} transform={`translate(${x} ${y})`}>
      <rect x="-5" y="-3" width="10" height="9" rx="2.5" fill="#5d3ea4" stroke={INK} strokeWidth="2.5" />
      <path d="M0 5 C10 5 11 15 8 20 C5 25 -5 25 -8 20 C-11 15 -10 5 0 5 Z" fill={c} stroke={INK} strokeWidth="2.8" />
      <path d="M-4 11 Q-5 15 -3 18" stroke={hi} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    </g>
  );
  const small = (x: number, c: string, hi: string, lo: string) => (
    <g transform={`translate(${x} 0)`}>
      <path d="M-7 8 V22 C-7 30 -15 31 -15 42 V72 H15 V42 C15 31 7 30 7 22 V8 Z" fill={c} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M8 44 V70 H13 V43 Q12 38 8 35 Z" fill={lo} />
      <path d="M-9 42 V60" stroke={hi} strokeWidth="4" strokeLinecap="round" />
      <rect x="-10" y="1" width="20" height="11" rx="4" fill="#ffd23f" stroke={INK} strokeWidth="4.5" />
    </g>
  );
  return (
    <>
      <svg className="btl-lights" viewBox="0 0 390 74" aria-hidden="true" preserveAspectRatio="none">
        <path d="M-4 6 Q60 44 130 22 M260 22 Q330 44 394 6" fill="none" stroke="#7f5fcc" strokeWidth="3.5" />
        {bulb(24, 18, '#ff5f63', '#ffaba6')}
        {bulb(58, 27, '#ffd23f', '#fff0a3')}
        {bulb(94, 26, '#5cc8ff', '#b9ebff')}
        {bulb(296, 26, '#4fe3b0', '#b0ffdf')}
        {bulb(332, 27, '#ff7fb6', '#ffc2dd')}
        {bulb(366, 18, '#ffd23f', '#fff0a3')}
      </svg>
      <svg className="btl-crate" viewBox="0 0 120 124" aria-hidden="true">
        {small(28, '#ff7fb6', '#ffc2dd', '#dc4587')}
        {small(62, '#5cc8ff', '#b9ebff', '#2a8fd8')}
        {small(95, '#b57bff', '#dfc4ff', '#7f43d6')}
        <rect x="4" y="54" width="112" height="65" rx="7" fill={WOOD.base} stroke={INK} strokeWidth="5" />
        <rect x="7" y="57" width="106" height="8" rx="4" fill={WOOD.hi} />
        <path d="M7 86 H113" stroke={INK} strokeWidth="4" />
        <path d="M7 92 H113 M7 113 H113" stroke={WOOD.lo} strokeWidth="5" />
        <path d="M46 72 h28 v26 h-28 z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" transform="rotate(-5 60 85)" />
        <path d="M54 90 q6 -17 12 0 q-6 6 -12 0" fill="#a4ee2c" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      </svg>
      <svg className="btl-mug" viewBox="0 -12 120 136" aria-hidden="true">
        <path d="M52 40 L70 2 L96 -4" fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M52 40 L70 2 L96 -4" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M52 40 L70 2 L96 -4" fill="none" stroke="#ff5f63" strokeWidth="6.5" strokeDasharray="7 8" strokeLinejoin="round" />
        <path d="M78 56 Q112 52 110 80 Q108 104 76 100" fill="none" stroke={INK} strokeWidth="20" strokeLinecap="round" />
        <path d="M78 56 Q112 52 110 80 Q108 104 76 100" fill="none" stroke="#ff7fb6" strokeWidth="10" strokeLinecap="round" />
        <path d="M14 42 H84 L80 112 Q79 120 70 120 H28 Q19 120 18 112 Z" fill="#ff7fb6" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M68 46 H81 L77 112 Q76 117 70 117 H60 Q67 100 68 46 Z" fill="#dc4587" />
        <path d="M30 62 L32 100 M48 62 V100" stroke="#ffc2dd" strokeWidth="7" strokeLinecap="round" />
        <path d="M8 44 C0 26 18 20 24 26 C28 10 50 10 54 22 C66 12 86 20 84 32 C98 36 92 52 82 50 C80 60 70 58 68 50 C64 66 54 64 54 51 C40 56 34 54 30 50 C22 56 10 54 8 44 Z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M22 36 Q28 28 36 32" stroke="#cfd9f2" strokeWidth="5" strokeLinecap="round" fill="none" />
      </svg>
    </>
  );
}
