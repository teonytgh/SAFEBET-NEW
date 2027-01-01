import type { CSSProperties } from 'react';

/**
 * Крашик — our slime mascot (2027-01, «Goo Park» look): a thick-outlined cartoon blob drawn by hand as SVG, so it is
 * crisp at any size, weighs nothing and can react. Poses: `stand` (whole body), `peek` (top half holding an edge, for a
 * card's upper rim), `drape` (lies on top of the upgrader's ring and drips over it), `face` (round badge).
 * Moods change eyes, brows and mouth. The pupils follow `--lx` / `--ly` (−1…1) set on the element or a parent.
 */
export type KrashMood = 'idle' | 'wow' | 'win' | 'sad' | 'sleep' | 'sly';
export type KrashPose = 'stand' | 'peek' | 'drape' | 'face';

const INK = '#1c0d31';
const BODY = '#a4ee2c';
const SHADE = '#6fc81b';
const LIGHT = '#e4ff9a';
const o = { stroke: INK, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

function Eye({ x, y, r = 1, mood }: { x: number; y: number; r?: number; mood: KrashMood }) {
  if (mood === 'win') return <path d={`M${x - 15 * r} ${y + 5} Q${x} ${y - 17 * r} ${x + 15 * r} ${y + 5}`} fill="none" {...o} strokeWidth={7} />;
  if (mood === 'sleep') return <path d={`M${x - 14 * r} ${y} Q${x} ${y + 11 * r} ${x + 14 * r} ${y}`} fill="none" {...o} strokeWidth={6} />;
  const big = mood === 'wow' ? 1.14 : 1;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={17 * r * big} ry={20 * r * big} fill="#fff" {...o} strokeWidth={5} />
      <g className="krash__pupil">
        <ellipse cx={x} cy={y + 2} rx={(mood === 'wow' ? 6 : 8.5) * r} ry={(mood === 'wow' ? 7 : 10.5) * r} fill={INK} />
        <circle cx={x + 3.4 * r} cy={y - 3 * r} r={3.4 * r} fill="#fff" />
      </g>
      {mood === 'sly' && <path d={`M${x - 17.5 * r} ${y - 3 * r} A${17.5 * r} ${20 * r} 0 0 1 ${x + 17.5 * r} ${y - 3 * r} Z`} fill={SHADE} {...o} strokeWidth={5} />}
    </g>
  );
}

function Face({ x, y, mood }: { x: number; y: number; mood: KrashMood }) {
  return (
    <g className="krash__face">
      <g className="krash__eyes">
        <Eye x={x - 25} y={y} mood={mood} />
        <Eye x={x + 23} y={y - 2} r={1.1} mood={mood} />
      </g>
      {mood === 'sad' && (
        <>
          <path d={`M${x - 46} ${y - 21} L${x - 18} ${y - 30}`} fill="none" {...o} />
          <path d={`M${x + 46} ${y - 24} L${x + 16} ${y - 33}`} fill="none" {...o} />
        </>
      )}
      <ellipse cx={x - 50} cy={y + 24} rx={9} ry={6} fill="#ff8fb4" opacity=".75" />
      <ellipse cx={x + 51} cy={y + 22} rx={9} ry={6} fill="#ff8fb4" opacity=".75" />
      {mood === 'idle' && (
        <>
          <path d={`M${x - 24} ${y + 27} Q${x} ${y + 36} ${x + 24} ${y + 25} Q${x + 22} ${y + 52} ${x} ${y + 52} Q${x - 21} ${y + 52} ${x - 24} ${y + 27} Z`} fill="#5b1740" {...o} strokeWidth={5} />
          <path d={`M${x - 11} ${y + 46} Q${x} ${y + 36} ${x + 13} ${y + 45} Q${x + 6} ${y + 50} ${x} ${y + 50} Q${x - 6} ${y + 50} ${x - 11} ${y + 46}`} fill="#ff6f91" />
          <path d={`M${x + 5} ${y + 32.5} l1 8 q5 1 8 -1 l1 -8.5 z`} fill="#fff" {...o} strokeWidth={3} />
        </>
      )}
      {mood === 'sly' && <path d={`M${x - 20} ${y + 32} Q${x + 2} ${y + 44} ${x + 26} ${y + 24} l4 -5`} fill="none" {...o} strokeWidth={6} />}
      {(mood === 'wow' || mood === 'win') && (
        <>
          <path d={`M${x - 26} ${y + 24} Q${x} ${y + 31} ${x + 27} ${y + 22} Q${x + 27} ${y + 62} ${x} ${y + 62} Q${x - 25} ${y + 62} ${x - 26} ${y + 24} Z`} fill="#5b1740" {...o} strokeWidth={5} />
          <path d={`M${x - 16} ${y + 53} Q${x} ${y + 38} ${x + 18} ${y + 52} Q${x + 9} ${y + 60} ${x} ${y + 60} Q${x - 9} ${y + 60} ${x - 16} ${y + 53}`} fill="#ff6f91" />
          <path d={`M${x + 4} ${y + 29} l1 9 q6 1 10 -1 l1 -9.5 z`} fill="#fff" {...o} strokeWidth={3} />
        </>
      )}
      {mood === 'sad' && <path d={`M${x - 45} ${y + 16} q-13 19 0 23 q13 -4 0 -23`} fill="#8fd8ff" {...o} strokeWidth={4} />}
      {mood === 'sad' && <path d={`M${x - 18} ${y + 46} Q${x} ${y + 27} ${x + 19} ${y + 44}`} fill="none" {...o} strokeWidth={6} />}
      {mood === 'sleep' && <ellipse cx={x + 2} cy={y + 34} rx={8} ry={9} fill="#5b1740" {...o} strokeWidth={5} />}
    </g>
  );
}

/** Santa's hat; its base sits at (x, y). */
function Hat({ x, y, s = 1, a = -8 }: { x: number; y: number; s?: number; a?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} className="krash__hat">
      <path d="M-40 -4 Q-30 -56 14 -62 Q52 -64 64 -28 Q66 -18 58 -16 Q50 -32 36 -34 Q42 -18 40 -4 Z" fill="#ff4b55" {...o} />
      <path d="M-24 -18 Q-14 -44 10 -50" fill="none" stroke="#ff8d8d" strokeWidth={6} strokeLinecap="round" />
      <rect x={-49} y={-12} width={98} height={21} rx={10.5} fill="#fff" {...o} />
      <circle cx={61} cy={-13} r={13} fill="#fff" {...o} />
      <path d="M-34 3 H30" stroke="#cfd9f2" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
}

const hand = (x: number, y: number, flip = 1) => (
  <g transform={`translate(${x} ${y}) scale(${flip} 1)`}>
    <path d="M-17 -12 Q-20 14 -12 19 Q-5 22 -4 12 Q-2 24 5 23 Q12 21 10 10 Q16 18 20 11 Q24 2 16 -14 Z" fill={BODY} {...o} />
    <path d="M-9 -7 Q-2 -12 7 -9" stroke={LIGHT} strokeWidth={5} strokeLinecap="round" fill="none" />
  </g>
);

export function Krash({
  pose = 'stand',
  mood = 'idle',
  hat = false,
  className = '',
  style,
  title,
}: {
  pose?: KrashPose;
  mood?: KrashMood;
  hat?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
}) {
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true as const };
  const cls = `krash krash--${pose} is-${mood} ${className}`;
  if (pose === 'face') {
    return (
      <svg viewBox="0 0 160 150" className={cls} style={style} {...a11y}>
        <path d="M76 20 C70 8 88 2 94 11 C99 19 92 23 95 29 C128 34 150 58 150 92 C150 126 122 142 80 142 C38 142 10 126 10 92 C10 58 36 34 70 30 C76 28 79 26 76 20 Z" fill={BODY} {...o} strokeWidth={7} />
        <path d="M20 104 C26 128 50 136 80 136 C112 136 136 126 142 100 C140 118 116 126 80 126 C48 126 26 120 20 104 Z" fill={SHADE} />
        <path d="M34 62 Q44 46 60 43" fill="none" stroke={LIGHT} strokeWidth={9} strokeLinecap="round" />
        <Face x={80} y={74} mood={mood} />
        {hat && <Hat x={88} y={40} s={0.85} />}
      </svg>
    );
  }
  if (pose === 'peek') {
    return (
      <svg viewBox="0 0 220 150" className={cls} style={style} {...a11y}>
        <g className="krash__body">
          <path d="M104 24 C98 10 118 4 124 14 C129 23 120 27 124 35 C164 41 188 74 190 150 H30 C32 74 60 41 98 37 C104 35 107 31 104 24 Z" fill={BODY} {...o} />
          <path d="M183 150 C181 112 172 82 156 62 C168 92 170 118 168 150 Z" fill={SHADE} />
          <path d="M50 92 Q58 62 84 53" fill="none" stroke={LIGHT} strokeWidth={10} strokeLinecap="round" />
          <circle cx={48} cy={112} r={5} fill={LIGHT} />
          <Face x={110} y={84} mood={mood} />
          {hat && <Hat x={118} y={46} />}
        </g>
        {hand(28, 132)}
        {hand(192, 132, -1)}
      </svg>
    );
  }
  if (pose === 'drape') {
    // Lies on the ring: the ring's top edge is the arc of a circle r=150 centred at (160, 262) — the goo follows it.
    return (
      <svg viewBox="0 -14 320 210" className={cls} style={style} {...a11y}>
        <g className="krash__body">
          <path
            d="M152 12 C146 -2 168 -8 174 3 C179 12 170 16 174 24 C218 29 246 56 250 97 C264 104 280 116 290 132 C300 148 290 158 282 150 C276 144 272 150 274 164 C276 180 258 182 257 166 C256 152 248 146 240 150 C232 154 236 176 226 178 C215 180 219 156 210 148 C196 137 176 134 160 134 C142 134 124 138 112 146 C102 153 107 192 94 193 C81 194 86 160 78 152 C71 145 64 150 64 160 C64 172 49 172 50 158 C51 148 46 146 40 152 C32 160 22 150 30 134 C40 116 58 104 70 97 C74 58 102 30 146 26 C152 24 155 20 152 12 Z"
            fill={BODY}
            {...o}
          />
          <path d="M243 104 C240 72 226 50 206 38 C222 62 225 88 221 110 C244 117 264 127 279 142 C273 126 258 112 243 104 Z" fill={SHADE} />
          <path d="M86 84 Q96 54 124 43" fill="none" stroke={LIGHT} strokeWidth={10} strokeLinecap="round" />
          <circle cx={88} cy={104} r={5} fill={LIGHT} />
          <path d="M92 172 v8 M58 156 v3" stroke={LIGHT} strokeWidth={6} strokeLinecap="round" />
          <g transform="translate(160 76) scale(1.14)"><Face x={0} y={0} mood={mood} /></g>
          {hat && <Hat x={166} y={35} s={1.08} />}
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 220" className={cls} style={style} {...a11y}>
      <ellipse cx={112} cy={204} rx={84} ry={11} fill={INK} opacity=".35" />
      <g className="krash__body">
        <path d="M170 128 C196 124 214 100 212 78 C211 64 196 62 193 76 C191 90 182 98 168 102 Z" fill={BODY} {...o} className="krash__arm krash__arm--r" />
        <path d="M50 112 C26 116 6 132 9 148 C12 160 26 158 30 146 C34 138 42 136 54 136 Z" fill={BODY} {...o} className="krash__arm krash__arm--l" />
        <path
          d="M104 24 C98 10 118 4 124 14 C129 23 120 27 124 35 C164 42 188 78 192 124 C194 148 206 168 204 184 C202 200 186 196 180 190 C174 184 168 188 164 196 C158 208 140 206 138 194 C136 186 126 186 122 194 C116 208 98 206 94 194 C90 185 82 187 78 195 C70 208 52 204 52 192 C52 184 44 184 38 190 C28 200 14 196 16 182 C18 166 32 148 34 124 C38 78 60 41 98 37 C104 35 107 31 104 24 Z"
          fill={BODY}
          {...o}
        />
        <path d="M184 124 C182 96 172 72 156 58 C170 86 172 116 168 142 C166 160 172 172 184 180 C198 190 200 182 196 174 C188 158 186 142 184 124 Z" fill={SHADE} />
        <path d="M52 94 Q60 62 86 53" fill="none" stroke={LIGHT} strokeWidth={10} strokeLinecap="round" />
        <circle cx={49} cy={114} r={5} fill={LIGHT} />
        <path d="M30 180 q2 -8 6 -12 M104 192 q2 3 5 3" stroke={LIGHT} strokeWidth={5} strokeLinecap="round" fill="none" />
        <Face x={112} y={90} mood={mood} />
        {hat && <Hat x={118} y={46} />}
      </g>
    </svg>
  );
}
