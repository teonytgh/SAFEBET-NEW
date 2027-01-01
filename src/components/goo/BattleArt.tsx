/** Art of «Кейс-батлы» (2027-01): the fight-night poster, the ring, the gloves, the champion's belt. */

const INK = '#1c0d31';
const RED = { c: '#ff5f63', hi: '#ffaba6', lo: '#c92b45' };
const BLUE = { c: '#5cc8ff', hi: '#b9ebff', lo: '#2a8fd8' };

/** A boxing glove, fist to the right; mirror it with CSS. */
export function Glove({ blue, className }: { blue?: boolean; className?: string }) {
  const k = blue ? BLUE : RED;
  return (
    <svg className={className} viewBox="0 0 170 130" aria-hidden="true">
      <path d="M4 46 L40 38 L46 100 L10 104 Z" fill="#fff" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
      <path d="M8 84 L44 80 L46 98 L11 102 Z" fill="#cfd9f2" />
      <path d="M12 62 L42 57" stroke={k.c} strokeWidth="7" />
      <path d="M38 36 C46 14 84 4 116 10 C150 16 166 42 162 72 C158 104 130 120 96 116 C70 114 50 110 44 102 Z" fill={k.c} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
      <path d="M158 74 C154 102 128 116 96 112 C72 110 54 106 48 100 L46 84 C70 96 130 104 158 62 Z" fill={k.lo} />
      <path d="M62 62 C58 42 76 34 92 38 C112 42 116 58 108 66 C100 74 84 72 74 72" fill={k.c} stroke={INK} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M58 28 Q80 14 106 18" stroke={k.hi} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M120 21 L126 23" stroke={k.hi} strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}

const rope = (y: number, c: string, hi: string, sag: number) => (
  <g key={y}>
    <path d={`M22 ${y} Q181 ${y + sag} 340 ${y}`} fill="none" stroke={INK} strokeWidth="13" />
    <path d={`M22 ${y} Q181 ${y + sag} 340 ${y}`} fill="none" stroke={c} strokeWidth="7" />
    <path d={`M24 ${y - 2} Q181 ${y + sag - 2} 338 ${y - 2}`} fill="none" stroke={hi} strokeWidth="2.4" strokeDasharray="34 18" />
  </g>
);
const post = (x: number, k: typeof RED, h: number) => (
  <g key={x}>
    <rect x={x - 12} y="8" width="24" height={h} rx="7" fill="#cfd9f2" stroke={INK} strokeWidth="5" />
    <rect x={x + 2} y="12" width="6" height={h - 8} rx="3" fill="#8e80b4" />
    <rect x={x - 16} y="26" width="32" height={h * 0.56} rx="10" fill={k.c} stroke={INK} strokeWidth="5" />
    <rect x={x - 10} y="32" width="6" height={h * 0.56 - 16} rx="3" fill={k.hi} />
    <circle cx={x} cy="8" r="9" fill="#ffd23f" stroke={INK} strokeWidth="4.5" />
  </g>
);

/** The front of the ring: two corner posts and three ropes (Крашик leans on them). */
export function RingRopes() {
  return (
    <svg className="bat-ropes" viewBox="0 0 362 150" aria-hidden="true" preserveAspectRatio="none">
      {rope(44, '#fff', '#cfd9f2', 10)}
      {rope(74, '#ff7fb6', '#ffc2dd', 12)}
      {rope(104, '#fff', '#cfd9f2', 14)}
      {post(20, RED, 136)}
      {post(342, BLUE, 136)}
    </svg>
  );
}

/** The lobby's poster: sunburst, spotlights, canvas. */
export function PosterBack() {
  const rays = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI + (i * Math.PI) / 10.5;
    const b = a + Math.PI / 21;
    return `M181 190 L${(181 + 420 * Math.cos(a)).toFixed(0)} ${(190 + 420 * Math.sin(a)).toFixed(0)} L${(181 + 420 * Math.cos(b)).toFixed(0)} ${(190 + 420 * Math.sin(b)).toFixed(0)} Z`;
  });
  return (
    <svg className="bat-poster__back" viewBox="0 0 362 232" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      <rect width="362" height="232" fill="#ff9138" />
      <path d={rays.join(' ')} fill="#ffd23f" />
      <path d="M-10 168 H372 V240 H-10 Z" fill="#8f6ee0" stroke={INK} strokeWidth="5" />
      <path d="M-10 172 H372 V182 H-10 Z" fill="#c4abff" />
      <path d="M-10 208 H372 V240 H-10 Z" fill="#5d3ea4" stroke={INK} strokeWidth="5" />
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M${i * 30 - 6} 210 h15 l-7 24 h-15 Z`} fill="#ff7fb6" />
      ))}
    </svg>
  );
}

/** Canvas under the two corners, in perspective. */
export function ArenaFloor() {
  return (
    <svg className="bat-floor" viewBox="0 0 362 120" aria-hidden="true" preserveAspectRatio="none">
      <path d="M34 4 H328 L358 92 H4 Z" fill="#8f6ee0" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M181 6 H326 L355 90 H181 Z" fill="#7a59cf" />
      <ellipse cx="181" cy="48" rx="74" ry="26" fill="none" stroke="#c4abff" strokeWidth="5" />
      <path d="M4 92 H358 V108 Q358 116 350 116 H12 Q4 116 4 108 Z" fill="#ff7fb6" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${18 + i * 38} 94 h19 v20 h-19 Z`} fill="#fff" />
      ))}
      <path d="M4 92 H358 V108 Q358 116 350 116 H12 Q4 116 4 108 Z" fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
    </svg>
  );
}

export function Mic() {
  return (
    <svg className="bat-mic" viewBox="0 0 60 92" aria-hidden="true">
      <path d="M30 0 V26" stroke={INK} strokeWidth="6" />
      <rect x="18" y="58" width="24" height="28" rx="7" fill="#5d3ea4" stroke={INK} strokeWidth="5" />
      <rect x="7" y="20" width="46" height="44" rx="19" fill="#cfd9f2" stroke={INK} strokeWidth="5" />
      <path d="M9 42 H51 M20 24 V60 M40 24 V60" stroke="#8e80b4" strokeWidth="4" />
      <rect x="6" y="37" width="48" height="11" rx="5" fill="#ffd23f" stroke={INK} strokeWidth="4.5" />
      <path d="M15 32 Q17 26 23 25" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** The champion's belt. */
export function Belt() {
  return (
    <svg className="bat-belt" viewBox="0 0 190 84" aria-hidden="true">
      <path d="M6 24 Q95 4 184 24 L180 62 Q95 44 10 62 Z" fill="#ff5f63" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M9 52 Q95 34 181 52 L180 62 Q95 44 10 62 Z" fill="#c92b45" />
      {[36, 154].map((x) => (
        <g key={x}>
          <circle cx={x} cy="39" r="15" fill="#ffd23f" stroke={INK} strokeWidth="4.5" />
          <path d={`M${x} 29 l3.2 6.6 7.3 1 -5.3 5.1 1.3 7.2 -6.5 -3.4 -6.5 3.4 1.3 -7.2 -5.3 -5.1 7.3 -1 Z`} fill="#fff" />
        </g>
      ))}
      <path d="M95 2 L112 10 L130 8 L134 27 L146 41 L134 55 L130 74 L112 72 L95 81 L78 72 L60 74 L56 55 L44 41 L56 27 L60 8 L78 10 Z" fill="#ffd23f" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M58 58 L60 74 L78 72 L95 81 L112 72 L130 74 L133 57 Q96 80 58 58 Z" fill="#ee9f1b" />
      <circle cx="95" cy="41" r="23" fill="#a4ee2c" stroke={INK} strokeWidth="4.5" />
      <ellipse cx="87" cy="38" rx="4.5" ry="6.5" fill={INK} />
      <ellipse cx="103" cy="38" rx="4.5" ry="6.5" fill={INK} />
      <path d="M84 49 Q95 59 106 49" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M68 18 L77 20" stroke="#fff0a3" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** The house's bot: a tin head, so nobody takes him for a player. */
export function BotFace() {
  return (
    <svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <rect width="80" height="80" fill="#4fe3b0" />
      <path d="M40 22 V12" stroke={INK} strokeWidth="5" />
      <circle cx="40" cy="10" r="6" fill="#ff5f63" stroke={INK} strokeWidth="4" />
      <rect x="6" y="38" width="10" height="18" rx="4" fill="#ffd23f" stroke={INK} strokeWidth="4" />
      <rect x="64" y="38" width="10" height="18" rx="4" fill="#ffd23f" stroke={INK} strokeWidth="4" />
      <rect x="14" y="22" width="52" height="46" rx="13" fill="#cfd9f2" stroke={INK} strokeWidth="4.5" />
      <path d="M21 29 H44" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="29" cy="42" r="7.5" fill={INK} />
      <circle cx="51" cy="42" r="7.5" fill={INK} />
      <circle cx="31" cy="40" r="2.6" fill="#a4ee2c" />
      <circle cx="53" cy="40" r="2.6" fill="#a4ee2c" />
      <path d="M28 57 H52 M34 54 V60 M40 54 V60 M46 54 V60" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
