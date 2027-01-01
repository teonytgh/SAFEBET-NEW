import { memo, useMemo, type CSSProperties, type ReactNode, type Ref } from 'react';
import { cx } from '../../lib/format';
import type { MachineTone } from '../../../shared/machines';

/**
 * The claw machines of «Автоматы», drawn by us (2027-01 «Goo Park»): one body, four very different heads — a kiosk with an awning, a
 * slime-covered tower, a circus tent, a crown. The pile inside is the real number of capsules left. Layers, bottom up: back (body,
 * inside), pile, claw (HTML layers: only transform/opacity move), front (glass, panel, head). All share one 360 × 500 space, so a
 * translate in % of a layer is a place in the drawing.
 */
const INK = '#1c0d31';
const o = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const o4 = { ...o, strokeWidth: 4 } as const;

type Paint = [base: string, hi: string, lo: string];
export const PAINT: Record<MachineTone, Paint> = {
  lime: ['#a4ee2c', '#ddff8c', '#68bd17'],
  mint: ['#4fe3b0', '#b0ffdf', '#1ba67a'],
  orange: ['#ff9a3d', '#ffcf91', '#dd6716'],
  sun: ['#ffd23f', '#fff0a3', '#ee9f1b'],
  sky: ['#5cc8ff', '#b9ebff', '#2a8fd8'],
  pink: ['#ff7fb6', '#ffc2dd', '#dc4587'],
  grape: ['#b57bff', '#dfc4ff', '#7f43d6'],
  red: ['#ff5f63', '#ffaba6', '#cc2f42'],
};
const CAPS: Paint[] = [PAINT.pink, PAINT.sun, PAINT.sky, PAINT.lime, PAINT.grape, PAINT.orange];

const W = 360;
const H = 500;
/** The claw hangs over the chute at rest; its grip is this far down. */
export const HOME_X = 78;
const GRIP_Y = 163;

/** Symbols every pile uses; one per page. */
export function CapsuleDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      {CAPS.map(([t, hi, lo], i) => (
        <symbol key={i} id={`mach-cap-${i}`} viewBox="-20 -20 40 40" overflow="visible">
          <circle r={16.5} fill="#f6efff" />
          <path d="M-16.5 1 A16.5 16.5 0 0 0 16.5 1 Z" fill={t} />
          <path d="M-13 9.5 A16.5 16.5 0 0 0 16.5 1 L10 1 Q6 11 -13 9.5 Z" fill={lo} />
          <path d="M-16.5 -1.5 H16.5 V3.5 H-16.5 Z" fill={hi} />
          <circle r={16.5} fill="none" stroke={INK} strokeWidth={3.6} />
          <path d="M-9.5 -6 Q-7 -11.5 -1 -12" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          <path d="M6 -10 Q11 -7 12 -3" fill="none" stroke="#d5c4ee" strokeWidth={3} strokeLinecap="round" />
        </symbol>
      ))}
    </svg>
  );
}

interface Spot {
  x: number;
  y: number;
  a: number;
  c: number;
}

const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Places of the capsules, the lowest first: a heap leaning on the back of the glass. The last one is what the claw takes. */
export function pileSpots(total: number): Spot[] {
  const spots: (Spot & { k: number })[] = [];
  for (let row = 0; row < 12; row++) {
    const wide = row % 2 === 0;
    const n = wide ? 7 : 6;
    for (let i = 0; i < n; i++) {
      const s = row * 13 + i;
      const x = (wide ? 129 : 143.5) + i * 28.6 + (noise(s) - 0.5) * 5;
      const y = 322 - row * 15.6 + (noise(s + 40) - 0.5) * 4;
      // The heap is higher at the right, lower next to the chute.
      const k = row * 15.6 + Math.abs(x - 232) * 0.16 + noise(s + 90) * 9;
      spots.push({ x, y, a: Math.round(noise(s + 7) * 360), c: Math.floor(noise(s + 23) * CAPS.length), k });
    }
  }
  return spots.sort((a, b) => a.k - b.k).slice(0, total);
}

/** Where the claw goes for the top capsule of a pile of `left`: shifts in % of the cabinet from its rest. */
export function grabAt(left: number): { x: number; y: number; cap: number } {
  const s = pileSpots(left).at(-1) ?? { x: 220, y: 320, a: 0, c: 0 };
  return { x: ((s.x - HOME_X) / W) * 100, y: ((s.y - GRIP_Y) / H) * 100, cap: s.c };
}
export const CHUTE_DROP = ((318 - GRIP_Y) / H) * 100;

const svg = (children: ReactNode, className: string) => (
  <svg viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden="true">
    {children}
  </svg>
);

// ---------- Body ----------

const BODY: Record<string, string> = {
  kiosk: 'M30 96 H330 V452 Q330 470 312 470 H48 Q30 470 30 452 Z',
  goo: 'M34 92 H326 C334 150 322 196 330 250 C338 300 326 330 332 380 C338 424 350 470 318 470 H42 C10 470 22 424 28 380 C34 330 22 300 30 250 C38 196 26 150 34 92 Z',
  tent: 'M40 96 H320 L344 452 Q345 470 326 470 H34 Q15 470 16 452 Z',
  crown: 'M30 92 H330 V128 H320 V344 H336 V452 Q336 470 318 470 H42 Q24 470 24 452 V344 H40 V128 H30 Z',
};

function Wall({ art }: { art: string }) {
  if (art === 'kiosk')
    return (
      <g fill="#6a46a8" opacity=".55">
        {[[76, 214], [196, 176], [286, 226]].map(([x, y]) => <path key={x} d={`M${x! - 30} ${y} q0 -15 15 -14 q5 -14 20 -9 q16 -5 19 10 q14 0 12 13 Z`} />)}
      </g>
    );
  if (art === 'tent')
    return <g fill="#6a46a8" opacity=".5">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${62 + i * 56} 116 h28 l${(i - 2) * 9} 230 h-34 Z`} />)}</g>;
  if (art === 'crown')
    return (
      <g fill="#6a46a8" opacity=".55">
        {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${70 + (i % 5) * 54 + (Math.floor(i / 5) % 2) * 26} ${150 + Math.floor(i / 5) * 48} l9 12 l-9 12 l-9 -12 Z`} />)}
      </g>
    );
  return (
    <g fill="#6a46a8" opacity=".55">
      <path d="M42 116 H318 V150 q-8 26 -18 4 q-6 -12 -14 2 v26 q-8 16 -16 0 v-26 q-10 -16 -24 -4 q-10 20 -20 2 q-12 -14 -26 0 v44 q-9 18 -18 0 v-42 q-14 -16 -28 -2 q-10 16 -20 0 q-14 -12 -24 4 v22 q-8 14 -16 0 v-26 q-10 -14 -18 -2 q-8 10 -14 -2 Z" />
    </g>
  );
}

const Back = memo(function Back({ art, tone }: { art: string; tone: MachineTone }) {
  const [t, hi, lo] = PAINT[tone];
  return svg(
    <>
      <ellipse cx={180} cy={487} rx={168} ry={11} fill={INK} opacity=".45" />
      {[62, 262].map((x) => <path key={x} d={`M${x} 462 h36 l6 22 q0 5 -6 5 h-36 q-6 0 -6 -5 Z`} fill="#5d4391" {...o} />)}
      <path d={BODY[art] ?? BODY.kiosk} fill={t} {...o} />
      <path d={BODY[art] ?? BODY.kiosk} fill="none" stroke={lo} strokeWidth={9} transform="translate(180 281) scale(.955 .968) translate(-180 -281)" />
      <path d="M40 132 V330" stroke={hi} strokeWidth={6} strokeLinecap="round" />
      <rect x={42} y={110} width={276} height={236} rx={18} fill="#2b1650" {...o} />
      <rect x={45} y={113} width={270} height={230} rx={15} fill="#4a2d80" />
      <Wall art={art} />
      <path d="M45 300 H315 V328 Q315 343 300 343 H60 Q45 343 45 328 Z" fill="#2b1650" />
      {/* light from the lamp above */}
      <path d="M150 116 H214 L300 343 H84 Z" fill="#fff" opacity=".09" />
      <rect x={45} y={121} width={270} height={11} fill="#cdbdf0" stroke={INK} strokeWidth={3.5} />
      <path d="M48 124.5 H312" stroke="#fff" strokeWidth={2.5} />
    </>,
    'mach-cab__layer',
  );
});

export const Pile = memo(function Pile({ left }: { left: number }) {
  const spots = useMemo(() => {
    // Nearer (lower) capsules cover the ones behind.
    return pileSpots(left).sort((a, b) => a.y - b.y);
  }, [left]);
  return svg(
    spots.map((s, i) => <use key={i} href={`#mach-cap-${s.c}`} x={-20} y={-20} width={40} height={40} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.a})`} />),
    'mach-cab__layer mach-cab__pile',
  );
});

export const Capsule = ({ cap, className }: { cap: number; className?: string }) => (
  <svg viewBox="-20 -20 40 40" className={className} aria-hidden="true">
    <use href={`#mach-cap-${cap}`} x={-20} y={-20} width={40} height={40} />
  </svg>
);

// ---------- Claw ----------

export interface ClawRefs {
  x: Ref<HTMLDivElement>;
  y: Ref<HTMLDivElement>;
  l: Ref<SVGSVGElement>;
  r: Ref<SVGSVGElement>;
  load: Ref<HTMLDivElement>;
  drop: Ref<HTMLDivElement>;
}

function Claw({ gold, refs, cap }: { gold: boolean; refs?: ClawRefs; cap: number }) {
  const [t, hi, lo] = gold ? PAINT.sun : (['#d9cff0', '#ffffff', '#9c8cc2'] as Paint);
  const finger = (dir: 1 | -1) => (
    <g transform={`translate(${HOME_X} 0) scale(${dir} 1)`}>
      <path d="M8 133 L27 150 Q30 154 28 159 L20 174 Q17 180 11 177 Q7 174 10 169 L16 157 L2 144 Z" fill={t} {...o4} />
      <path d="M12 139 L23 150" stroke={hi} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
  return (
    <div className="mach-cab__window">
      <div className="mach-cab__layer" ref={refs?.drop} style={{ opacity: 0 }}>
        <Loaded cap={cap} />
      </div>
      <div className="mach-cab__layer mach-claw" ref={refs?.x}>
        {svg(
          <>
            <rect x={HOME_X - 21} y={113} width={42} height={18} rx={6} fill="#7f43d6" {...o4} />
            <path d={`M${HOME_X - 13} 118 h16`} stroke="#dfc4ff" strokeWidth={3} strokeLinecap="round" />
          </>,
          'mach-cab__layer mach-claw__trolley',
        )}
        <div className="mach-cab__layer" ref={refs?.y}>
          <div className="mach-cab__layer" ref={refs?.load} style={{ opacity: 0 }}>
            <Loaded cap={cap} />
          </div>
          {svg(
            <>
              <path d={`M${HOME_X} -80 V126`} stroke={INK} strokeWidth={10} />
              <path d={`M${HOME_X} -80 V126`} stroke={lo} strokeWidth={4} strokeDasharray="6 4" />
              <path d={`M${HOME_X - 4} 140 L${HOME_X - 5} 160 Q${HOME_X} 167 ${HOME_X + 5} 160 L${HOME_X + 4} 140 Z`} fill={lo} {...o4} />
            </>,
            'mach-cab__layer',
          )}
          <svg viewBox={`0 0 ${W} ${H}`} className="mach-cab__layer mach-claw__f" ref={refs?.l} aria-hidden="true">{finger(-1)}</svg>
          <svg viewBox={`0 0 ${W} ${H}`} className="mach-cab__layer mach-claw__f" ref={refs?.r} aria-hidden="true">{finger(1)}</svg>
          {svg(
            <>
              <path d={`M${HOME_X - 19} 145 Q${HOME_X - 20} 124 ${HOME_X} 123 Q${HOME_X + 20} 124 ${HOME_X + 19} 145 Q${HOME_X} 152 ${HOME_X - 19} 145 Z`} fill={t} {...o4} />
              <path d={`M${HOME_X - 12} 138 Q${HOME_X - 11} 130 ${HOME_X - 3} 129`} stroke={hi} strokeWidth={4} strokeLinecap="round" fill="none" />
              <circle cx={HOME_X + 7} cy={138} r={4} fill={gold ? PAINT.red[0] : PAINT.lime[0]} stroke={INK} strokeWidth={3} />
            </>,
            'mach-cab__layer',
          )}
        </div>
      </div>
    </div>
  );
}

const Loaded = ({ cap }: { cap: number }) =>
  svg(<use href={`#mach-cap-${cap}`} x={HOME_X - 20} y={GRIP_Y - 16} width={40} height={40} />, 'mach-cab__layer');

// ---------- Front ----------

/** Name on the sign: Dela Gothic is wide, long names shrink. */
function Sign({ name, x, y, w, fill = '#fff', size = 33 }: { name: string; x: number; y: number; w: number; fill?: string; size?: number }) {
  const s = Math.min(size, (w / Math.max(4, name.length)) * 1.42);
  return (
    <text x={x} y={y} fontSize={s} textAnchor="middle" dominantBaseline="central" fill={fill} stroke={INK} strokeWidth={s * 0.24} strokeLinejoin="round" paintOrder="stroke" className="mach-cab__sign">
      {name}
    </text>
  );
}

const bulbs = (pts: [number, number][]) =>
  pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill={i % 2 ? '#fff0a3' : '#ffd23f'} stroke={INK} strokeWidth={3} />);

function Head({ art, tone, name }: { art: string; tone: MachineTone; name: string }) {
  const [t, hi, lo] = PAINT[tone];
  if (art === 'goo')
    return (
      <g>
        <path
          d="M180 20 C236 12 318 20 334 62 C346 86 342 112 332 126 C322 138 312 128 314 112 C312 102 300 104 300 116 V150 C300 166 280 166 280 150 V122 C276 106 258 108 256 122 C252 136 236 134 234 120 C228 106 138 104 128 120 C126 136 108 134 106 120 C102 108 90 108 88 120 V176 C88 192 66 192 66 176 V118 C64 104 50 104 46 116 C46 132 30 138 22 124 C12 108 12 84 26 62 C48 22 122 14 180 20 Z"
          fill={t}
          {...o}
        />
        <path d="M322 62 C334 84 332 104 326 118 C318 108 306 94 286 100 C256 92 250 104 238 108 C214 96 138 96 116 108 C98 94 84 98 74 106 C58 92 42 98 34 108 C28 104 24 94 26 86 C60 100 300 100 322 62 Z" fill={lo} />
        <path d="M52 52 Q84 30 132 30" fill="none" stroke={hi} strokeWidth={9} strokeLinecap="round" />
        <circle cx={40} cy={67} r={4.5} fill={hi} />
        <path d="M76 168 v8 M290 136 v8" stroke={hi} strokeWidth={5} strokeLinecap="round" />
        <Sign name={name} x={180} y={70} w={250} />
      </g>
    );
  if (art === 'tent') {
    const stripe = (a: number, b: number) => `M180 4 C${180 + (a - 180) * 0.25} 34 ${180 + (a - 180) * 0.8} 44 ${a} 84 L${b} 84 C${180 + (b - 180) * 0.8} 44 ${180 + (b - 180) * 0.25} 34 180 4 Z`;
    const xs = [18, 64, 111, 157, 203, 249, 296, 342];
    return (
      <g>
        <path d="M180 8 V-34" stroke={INK} strokeWidth={9} />
        <path d="M182 -34 q16 -8 28 1 t26 -2 l-7 11 l9 11 q-14 7 -27 0 t-29 3 Z" fill={PAINT.sun[0]} {...o4} />
        <path d="M180 2 C214 34 314 40 342 84 L18 84 C46 40 146 34 180 2 Z" fill="#fff6ff" {...o} />
        {xs.slice(0, -1).map((x, i) => i % 2 === 0 && <path key={x} d={stripe(x, xs[i + 1]!)} fill={t} />)}
        <path d="M180 4 C213 36 300 42 336 84 L296 84 C284 46 206 30 180 4 Z" fill={INK} opacity=".16" />
        <path d="M180 2 C214 34 314 40 342 84 L18 84 C46 40 146 34 180 2 Z" fill="none" {...o} />
        {xs.slice(0, -1).map((x, i) => <path key={x} d={`M${x} 84 H${xs[i + 1]} V112 Q${(x + xs[i + 1]!) / 2} 138 ${x} 112 Z`} fill={i % 2 ? '#fff6ff' : lo} {...o4} />)}
        <path d="M34 56 Q180 34 326 56 L320 104 Q180 84 40 104 Z" fill="#5b2fa3" {...o} />
        <path d="M44 62 Q180 43 316 62" fill="none" stroke="#b57bff" strokeWidth={4} strokeLinecap="round" />
        {bulbs([[52, 94], [308, 94], [48, 72], [312, 72]])}
        <Sign name={name} x={180} y={72} w={236} fill={PAINT.sun[0]} />
      </g>
    );
  }
  if (art === 'crown')
    return (
      <g>
        <path d="M44 62 L26 -6 Q62 22 84 40 Q102 4 112 -26 Q138 8 148 32 Q166 -6 180 -44 Q194 -6 212 32 Q222 8 248 -26 Q258 4 276 40 Q298 22 334 -6 L316 62 Z" fill={t} {...o} />
        <path d="M44 62 L34 18 Q58 34 84 52 L112 -4 L148 46 L180 -18 L190 4 L172 62 Z" fill={hi} opacity=".75" />
        {([[26, -10, PAINT.red], [112, -30, PAINT.sky], [180, -48, PAINT.red], [248, -30, PAINT.sky], [334, -10, PAINT.red]] as const).map(([x, y, p]) => (
          <g key={x}>
            <circle cx={x} cy={y} r={13} fill={p[0]} {...o4} />
            <path d={`M${x - 6} ${y - 3} q2 -5 7 -5`} stroke={p[1]} strokeWidth={4} strokeLinecap="round" fill="none" />
          </g>
        ))}
        <path d="M22 50 Q180 30 338 50 V104 Q338 118 324 118 H36 Q22 118 22 104 Z" fill="#8a2440" {...o} />
        <path d="M31 58 Q180 39 329 58" fill="none" stroke="#d9546c" strokeWidth={4} strokeLinecap="round" />
        <path d="M22 100 H338 V106 Q338 118 324 118 H36 Q22 118 22 106 Z" fill={lo} stroke={INK} strokeWidth={4} />
        {bulbs([[40, 109], [75, 109], [110, 109], [145, 109], [180, 109], [215, 109], [250, 109], [285, 109], [320, 109]])}
        <Sign name={name} x={180} y={74} w={292} fill={PAINT.sun[1]} />
      </g>
    );
  // kiosk
  const n = 7;
  const step = 336 / n;
  return (
    <g>
      {/* a tower of pennies next to the sign */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <ellipse cx={312 + (i % 2) * 3} cy={62 - i * 13} rx={25} ry={11} fill={PAINT.sun[2]} {...o4} />
          <ellipse cx={312 + (i % 2) * 3} cy={57 - i * 13} rx={25} ry={11} fill={PAINT.sun[0]} {...o4} />
          <path d={`M${298 + (i % 2) * 3} ${55 - i * 13} q6 -5 14 -5`} stroke={PAINT.sun[1]} strokeWidth={4} strokeLinecap="round" fill="none" />
        </g>
      ))}
      <path d="M30 -4 Q150 -18 272 -4 Q282 -2 281 8 L277 62 H25 L21 8 Q20 -2 30 -4 Z" fill="#5b2fa3" {...o} />
      <path d="M36 6 Q150 -7 266 6" fill="none" stroke="#b57bff" strokeWidth={4} strokeLinecap="round" />
      {bulbs([[36, 17], [35, 44], [266, 17], [267, 44]])}
      <Sign name={name} x={151} y={30} w={196} fill={PAINT.sun[0]} size={36} />
      <path d="M26 58 H334 L348 104 H12 Z" fill="#fff6ff" {...o} />
      {Array.from({ length: n }, (_, i) => i % 2 === 0 && <path key={i} d={`M${26 + (i * 308) / n} 60 h${308 / n} L${12 + (i + 1) * step} 103 h${-step} Z`} fill={t} />)}
      {Array.from({ length: n }, (_, i) => <path key={i} d={`M${12 + i * step} 102 h${step} v10 q${-step / 2} 28 ${-step} 0 Z`} fill={i % 2 ? '#e3d3f7' : lo} {...o4} />)}
      <path d="M26 58 H334 L348 104 H12 Z" fill="none" {...o} />
    </g>
  );
}

function Badge({ art, tone }: { art: string; tone: MachineTone }) {
  const [t, hi] = PAINT[tone === 'sun' ? 'red' : 'sun'];
  const mark =
    art === 'goo' ? 'M0 -17 C5 -6 12 -2 12 6 C12 14 6 18 0 18 C-6 18 -12 14 -12 6 C-12 -2 -5 -6 0 -17 Z'
    : art === 'crown' ? 'M-16 12 L-19 -11 L-8 -1 L0 -16 L8 -1 L19 -11 L16 12 Z'
    : art === 'tent' ? 'M0 -18 L5 -6 L18 -5 L8 4 L11 17 L0 10 L-11 17 L-8 4 L-18 -5 L-5 -6 Z'
    : 'M0 -16 A16 16 0 1 1 -.1 -16 Z';
  return (
    <g transform="translate(246 437)">
      <path d={mark} transform="scale(1.3)" fill={art === 'goo' ? PAINT.mint[0] : t} {...o4} strokeWidth={3.4} />
      {art === 'kiosk' && <path d="M-6 9 L6 -9 M-7 -5 h.1 M7 5 h.1" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
      {art !== 'kiosk' && <path d="M-6 -4 q1 -5 4 -7" stroke={hi} strokeWidth={4} strokeLinecap="round" fill="none" />}
    </g>
  );
}

const Front = memo(function Front({ art, tone, name, price }: { art: string; tone: MachineTone; name: string; price: string }) {
  const [t, hi, lo] = PAINT[tone];
  return svg(
    <>
      {/* the chute: a glass tube in the left corner */}
      <path d="M47 262 H110 V343 H60 Q47 343 47 330 Z" fill="#cbb6ff" opacity=".26" />
      <path d="M47 262 H110 V343" fill="none" {...o4} />
      <path d="M56 274 V316" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity=".55" />
      <path d="M69 318 h18 l-9 11 Z" fill={PAINT.sun[0]} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      {/* glass */}
      <path d="M236 118 H284 L214 343 H150 Z" fill="#fff" opacity=".07" />
      <path d="M298 150 V232 M298 250 V262" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity=".5" />
      <rect x={42} y={110} width={276} height={236} rx={18} fill="none" {...o} />
      {/* panel */}
      <path d="M26 346 H334 L346 400 Q347 408 339 408 H21 Q13 408 14 400 Z" fill={hi} {...o} />
      <path d="M17 394 H343 L346 400 Q347 408 339 408 H21 Q13 408 14 400 Z" fill={lo} />
      <path d="M26 346 H334 L346 400 Q347 408 339 408 H21 Q13 408 14 400 Z" fill="none" {...o} />
      {/* price plate with the slot */}
      <rect x={42} y={357} width={122} height={35} rx={10} fill="#2b1650" {...o4} />
      <rect x={145} y={363} width={9} height={23} rx={4} fill={INK} stroke="#b57bff" strokeWidth={2.5} />
      <circle cx={60} cy={374.5} r={10} fill={PAINT.sun[0]} stroke={INK} strokeWidth={3} />
      <path d="M60 368 L56 375 h7 l-3 6" fill="none" stroke={PAINT.sun[2]} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      <text x={106} y={375.5} fontSize={price.length > 5 ? 17 : 22} textAnchor="middle" dominantBaseline="central" fill={PAINT.sun[0]} className="mach-cab__sign">{price}</text>
      {/* stick and buttons */}
      <ellipse cx={208} cy={390} rx={21} ry={8} fill="#5d4391" {...o4} />
      <path d="M208 386 L214 358" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <path d="M208 386 L214 358" stroke="#cdbdf0" strokeWidth={5} strokeLinecap="round" />
      <circle cx={215} cy={350} r={13} fill={PAINT.red[0]} {...o4} />
      <path d="M208 347 q2 -5 7 -6" stroke={PAINT.red[1]} strokeWidth={4} strokeLinecap="round" fill="none" />
      {([[262, PAINT.sky], [304, tone === 'pink' ? PAINT.lime : PAINT.pink]] as const).map(([x, p]) => (
        <g key={x}>
          <ellipse cx={x} cy={385} rx={17} ry={8} fill={p[2]} {...o4} />
          <path d={`M${x - 17} 377 v8 h34 v-8`} fill={p[2]} />
          <path d={`M${x - 17} 377 v8 M${x + 17} 377 v8`} {...o4} />
          <ellipse cx={x} cy={376} rx={17} ry={8} fill={p[0]} {...o4} />
          <path d={`M${x - 9} 374 q4 -3 9 -3`} stroke={p[1]} strokeWidth={3.5} strokeLinecap="round" />
        </g>
      ))}
      {/* tray */}
      <rect x={40} y={416} width={132} height={44} rx={15} fill={lo} {...o} />
      <rect x={51} y={423} width={110} height={31} rx={10} fill="#1f0f3a" {...o4} />
      <rect x={189} y={414} width={118} height={47} rx={13} fill={t} stroke={lo} strokeWidth={4} />
      <Badge art={art} tone={tone} />
      <Head art={art} tone={tone} name={name} />
    </>,
    'mach-cab__layer mach-cab__front',
  );
});

/** The whole cabinet. `refs` = the page drives its claw; without them it stands still (the shelf). */
export function ClawCabinet({ id, art, tone, name, price, left, cap = 0, refs, fillKey, className, style, children }: {
  id?: string;
  art: string;
  tone: MachineTone;
  name: string;
  price: string;
  left: number;
  cap?: number;
  refs?: ClawRefs;
  /** A new pool: its capsules fall in. */
  fillKey?: string | number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div className={cx('mach-cab', `mach-cab--${art}`, className)} style={style} data-machine={id}>
      <Back art={art} tone={tone} />
      <div className="mach-cab__window">
        <div key={fillKey} className="mach-cab__layer mach-cab__heap"><Pile left={left} /></div>
      </div>
      <Claw gold={art === 'crown'} refs={refs} cap={cap} />
      <Front art={art} tone={tone} name={name} price={price} />
      {children}
    </div>
  );
}
