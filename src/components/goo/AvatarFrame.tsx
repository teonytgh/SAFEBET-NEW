import { memo, type ReactNode } from 'react';
import { FRAMES } from '../../../shared/frames';

/**
 * The avatar frames of the day streak (shared/frames.ts): cartoon SVGs in the park's ink style, laid over a round avatar. Flat
 * fills, no ids or filters, so the same frame can be drawn many times on a page. The picture is 128 units wide with the avatar
 * (radius 42) at 64,66: <AvatarFrame size> takes the AVATAR's size and hangs over its edges by itself.
 */
const INK = '#1c0d31';
const CX = 64;
const CY = 66;
const OL = 4.6;

/** A point on a circle around the avatar; 0° = top, clockwise. */
const at = (r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [+(CX + r * Math.cos(a)).toFixed(2), +(CY + r * Math.sin(a)).toFixed(2)];
};
const circle = (r: number) => `M${CX - r} ${CY}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const arc = (r: number, a: number, b: number) => `M${at(r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${at(r, b)}`;
/** A slice of the ring between two radii. */
const slice = (r1: number, r2: number, a: number, b: number) => `${arc(r2, a, b)}L${at(r1, b)}A${r1} ${r1} 0 ${b - a > 180 ? 1 : 0} 0 ${at(r1, a)}Z`;
const star = (x: number, y: number, r: number, turn = 0) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = ((i * 36 + turn - 90) * Math.PI) / 180;
    const k = i % 2 ? r * 0.52 : r;
    return `${(x + k * Math.cos(a)).toFixed(2)} ${(y + k * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join('L')}Z`;
};

/** Ink around the whole silhouette, the fill on top: parts that touch read as one shape. */
const Sticker = ({ d, fill, ol = OL }: { d: string | string[]; fill: string; ol?: number }) => {
  const parts = Array.isArray(d) ? d : [d];
  return (
    <>
      {parts.map((p, i) => (
        <path key={i} d={p} fill={INK} fillRule="evenodd" stroke={INK} strokeWidth={ol * 2} strokeLinejoin="round" />
      ))}
      {parts.map((p, i) => (
        <path key={`f${i}`} d={p} fill={fill} fillRule="evenodd" />
      ))}
    </>
  );
};
const Ring = ({ fill, lip, hi, r = 51 }: { fill: string; lip: string; hi: string; r?: number }) => (
  <>
    <Sticker d={`${circle(r)}${circle(43)}`} fill={fill} />
    <path d={arc(r - 2, 105, 255)} fill="none" stroke={lip} strokeWidth={4} />
    <path d={arc(r - 2.6, -62, -24)} fill="none" stroke={hi} strokeWidth={3.4} strokeLinecap="round" />
  </>
);

/** Slime that runs down over the ring: the outer edge with drips, the inner edge with a few drops over the forehead. */
const GOO_OUT = 'M13 66A51 51 0 0 1 115 66C115 78 112 85 109 90C106 96 110 108 104.5 109.5C99 111 99.5 103 96 103.5C91 104.5 90 109 85 111.5C80.5 113.8 82 124.5 76 124.5C70 124.5 72.5 117 67 117C58 117.4 55 116.8 49 115C43.5 113.5 45 120 39.5 119.5C34 119 36.5 110 33 105.5C29 100.5 27 103.5 23 99.5C17 91 13 79 13 66Z';
const GOO_IN = 'M106 66A42 42 0 0 1 22 66C22 56 26 46 32 39.5C35 36.5 37.5 46.5 42 46C47 45.4 43.5 33 50 29.5C56 26.6 58 27.5 62 27.5C67 27.6 64.5 39.5 70 39.8C75.5 40 73 28.6 79 30C88 33 92 36.5 94.5 40C102 48 106 56 106 66Z';

const flameTongue = (deg: number, h: number, w: number, lean: number) => {
  const [ax, ay] = at(47, deg - w);
  const [bx, by] = at(47, deg + w);
  const [tx, ty] = at(51 + h, deg + lean);
  const [c1x, c1y] = at(51 + h * 0.55, deg - w * 1.1);
  const [c2x, c2y] = at(51 + h * 0.3, deg + lean * 0.2);
  const [c3x, c3y] = at(51 + h * 0.35, deg + w * 1.25);
  return `M${ax} ${ay}C${c1x} ${c1y} ${c2x} ${c2y} ${tx} ${ty}C${c3x} ${c3y} ${bx} ${by} ${bx} ${by}Z`;
};
const TONGUES: [number, number, number, number][] = [
  [-112, 7, 13, -7], [-86, 10, 14, 9], [-58, 9, 14, 9], [-30, 12, 15, 9], [0, 13, 15, 3], [30, 12, 15, -9], [58, 9, 14, -9], [86, 10, 14, -9], [112, 7, 13, 7],
];

const puff = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

const ART: Record<string, () => ReactNode> = {
  goo: () => (
    <>
      <Sticker d={`${GOO_OUT}${GOO_IN}`} fill="#a4ee2c" />
      <path d="M17 82C21 93 27 98 32 101C36 105 36 113 39.5 115M52 112C60 114 66 112.5 70 113.500C74 116 73 120 76 120.500M88 104C96 99 99 99 103 104" fill="none" stroke="#68bd17" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d={arc(47, -66, -34)} fill="none" stroke="#f3ffd6" strokeWidth="4" strokeLinecap="round" />
      <circle cx={at(46.5, -24)[0]} cy={at(46.5, -24)[1]} r="2.2" fill="#f3ffd6" />
      <Sticker d={puff(108, 23, 5)} fill="#a4ee2c" ol={3.6} />
      <circle cx="106.5" cy="21.5" r="1.6" fill="#f3ffd6" />
    </>
  ),
  popcorn: () => (
    <>
      <Sticker d={`${circle(51)}${circle(43)}`} fill="#fff6e0" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={slice(43, 51, i * 30 + 7.5, i * 30 + 22.5)} fill="#ff5f63" />
      ))}
      <path d={`${circle(51)}${circle(43)}`} fill="none" stroke={INK} strokeWidth="2.4" />
      {/* the corn over the rim */}
      <Sticker d={[puff(41, 22, 8), puff(54, 15, 9.5), puff(70, 13.5, 9), puff(84, 20, 9), puff(63, 23, 7), puff(95, 30, 6), puff(32, 31, 6)]} fill="#fff0a3" />
      <path d="M36 26q5 4 9-1M49 21q5 4 9-1M66 19q5 3.5 9-1M80 26q5 3 8-2" fill="none" stroke="#ee9f1b" strokeWidth="3" strokeLinecap="round" />
      <path d="M49 11.500q2.5-3.5 6-3M66 9q3-2.5 6-1.500M80 15q2.5-2.5 5-1.5" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      <Sticker d={puff(114, 100, 5.5)} fill="#fff0a3" ol={3.6} />
      <path d="M111 102.500q3 2 5.5-.5" fill="none" stroke="#ee9f1b" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  ticket: () => {
    // A stub with bitten edges, like a strip of park tickets rolled into a ring.
    const n = 14;
    const bites = Array.from({ length: n }, (_, i) => at(54.5, (i * 360) / n));
    return (
      <>
        <Sticker d={`${circle(53)}${circle(43)}`} fill="#ffd23f" />
        <path d={arc(50.5, 105, 255)} fill="none" stroke="#ee9f1b" strokeWidth="4.5" />
        <path d={`${circle(46.3)}`} fill="none" stroke={INK} strokeWidth="1.8" strokeDasharray="3.4 4.4" opacity="0.55" />
        {bites.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4.8" fill={INK} />
        ))}
        <g transform="rotate(-10 64 112)">
          <Sticker d="M37 102H91V107.500A4.5 4.5 0 0 0 91 116.500V122H37V116.500A4.5 4.5 0 0 0 37 107.500Z" fill="#ff7fb6" ol={4} />
          <path d="M39 120H89" stroke="#dc4587" strokeWidth="3.5" />
          <path d="M48.5 104V120M79.5 104V120" stroke={INK} strokeWidth="2" strokeDasharray="2.5 2.6" />
          <path d={star(64, 111.6, 8)} fill="#fff" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      </>
    );
  },
  stars: () => (
    <>
      <Ring fill="#7f43d6" lip="#5b2aa6" hi="#dfc4ff" />
      {[20, 62, 100, 145, 215, 260, 298, 340].map((a, i) => (
        <circle key={a} cx={at(47, a)[0]} cy={at(47, a)[1]} r="2.1" fill={i % 2 ? '#fff0a3' : '#ff7fb6'} />
      ))}
      {([[0, 13, 0], [42, 8, 14], [318, 8, -14], [122, 9.5, 10], [238, 9.5, -10], [82, 6, 0], [278, 6, 0], [180, 8, 0]] as const).map(([a, r, t]) => {
        const [x, y] = at(a === 0 ? 50 : 49.5, a);
        return (
          <g key={a}>
            <path d={star(x, y, r, t)} fill="#ffd23f" stroke={INK} strokeWidth={OL * 2 - 2} strokeLinejoin="round" />
            <path d={star(x, y, r, t)} fill="#ffd23f" stroke="#ffd23f" strokeWidth="1.6" strokeLinejoin="round" />
            <path d={star(x - r * 0.08, y - r * 0.1, r * 0.5, t)} fill="#fff6c8" />
          </g>
        );
      })}
    </>
  ),
  snow: () => (
    <>
      {/* icicles under an ice ring, a snow cap on top */}
      <Sticker
        d={[`${circle(51)}${circle(43)}`, 'M30 101L35 118L41 109Z', 'M44 110L50 126L57 114Z', 'M62 114L67 122L73 114Z', 'M75 113L82 124L86 108Z', 'M88 106L95 115L98 99Z']}
        fill="#b9ebff"
      />
      <path d={arc(48.8, 100, 260)} fill="none" stroke="#5cc8ff" strokeWidth="4.2" />
      <path d="M48.5 114L50 121M81 113L82 119M34.5 107L35.5 113" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <Sticker d="M21 44C15 43 14 35 20 33C20 26 28 22 33 25C36 15 49 11 56 15C64 9 78 11 82 18C90 15 99 21 99 28C107 29 111 38 105 43C101 46 97 41 93 41C88 41 88 34 82 34C77 34 76 38.5 70 38C65 37.5 65 32 59 32C52 32 52 39 45 39C40 39 39 36 35 37C30 38 27 45 21 44Z" fill="#fff" />
      <path d="M22 41C27 39 28 35.5 35 34C40 33.5 42 36 46 35.500M70 35C76 34 77 31 83 31C90 31.5 89 37.5 94 38C99 38 101 42 104 40" fill="none" stroke="#a5d8f5" strokeWidth="3.4" strokeLinecap="round" />
      <g stroke={INK} strokeLinecap="round" strokeWidth="8.5">
        <path d="M112 84V104M103.3 89L120.7 99M103.3 99L120.7 89" />
      </g>
      <g stroke="#5cc8ff" strokeLinecap="round" strokeWidth="3.6">
        <path d="M112 84V104M103.3 89L120.7 99M103.3 99L120.7 89" />
      </g>
    </>
  ),
  flame: () => (
    <>
      <Sticker d={[...TONGUES.map(([a, h, w, l]) => flameTongue(a, h, w, l)), `${circle(51)}${circle(43)}`]} fill="#ff5f63" />
      {TONGUES.map(([a, h, w, l]) => (
        <path key={a} d={flameTongue(a, h * 0.52, w * 0.66, l * 0.6)} fill="#ffd23f" />
      ))}
      <path d={`${circle(49)}${circle(43)}`} fill="#ff9a3d" fillRule="evenodd" />
      <path d={arc(48.5, 118, 242)} fill="none" stroke="#cc2f42" strokeWidth="5" />
      <path d={arc(46, -60, -22)} fill="none" stroke="#fff0a3" strokeWidth="3.2" strokeLinecap="round" />
      <Sticker d="M17 103C14 99 17 95 20 92C20 96 25 98 23 103C21.5 106 18.5 105.5 17 103Z" fill="#ffd23f" ol={3.4} />
      <Sticker d="M107 106C104 102 108 98 109.5 94C112 98 115 101 113 106C111.5 108.5 108.5 108.5 107 106Z" fill="#ffd23f" ol={3.4} />
    </>
  ),
  crown: () => (
    <>
      <Ring fill="#ffd23f" lip="#ee9f1b" hi="#fff6c8" />
      {[60, 100, 140, 180, 220, 260, 300].map((a, i) => (
        <circle key={a} cx={at(47, a)[0]} cy={at(47, a)[1]} r="4" fill={['#ff7fb6', '#5cc8ff', '#a4ee2c'][i % 3]} stroke={INK} strokeWidth="2.2" />
      ))}
      <Sticker d="M36 37L30.5 12.500L47 22L64 4.500L81 22L97.5 12.500L92 37C74 31 54 31 36 37Z" fill="#ffd23f" />
      <path d="M36.5 36C54 30 74 30 91.5 36L92.8 30.500C75 24.5 53 24.5 35.2 30.500Z" fill="#ee9f1b" />
      <path d="M36 17.500L39 29M62 10L53 20" stroke="#fff6c8" strokeWidth="3" strokeLinecap="round" />
      <Sticker d={[puff(30, 11.5, 3.8), puff(64, 4.8, 4), puff(98, 11.5, 3.8)]} fill="#ff5f63" ol={3.2} />
      <path d="M64 15.500L70 21.500L64 28L58 21.500Z" fill="#5cc8ff" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M62 20.500L64.5 18" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  gold: () => (
    <>
      <Sticker d={[`${GOO_OUT}${GOO_IN}`, 'M40 30C38 14 50 5 64 5C78 5 90 14 88 30C80 24 48 24 40 30Z']} fill="#ffd23f" />
      <path d="M17 82C21 93 27 98 32 101C36 105 36 113 39.5 115M52 112C60 114 66 112.5 70 113.500C74 116 73 120 76 120.500M88 104C96 99 99 99 103 104" fill="none" stroke="#ee9f1b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d={arc(47, -70, -44)} fill="none" stroke="#fffbe0" strokeWidth="4" strokeLinecap="round" />
      {/* the slime itself looks over the top */}
      <circle cx="54.5" cy="18" r="6.6" fill="#fff" stroke={INK} strokeWidth="2.6" />
      <circle cx="73.5" cy="18" r="6.6" fill="#fff" stroke={INK} strokeWidth="2.6" />
      <circle cx="55.8" cy="19" r="3" fill={INK} />
      <circle cx="72.2" cy="19" r="3" fill={INK} />
      <path d="M60 25.500Q64 29 68 25.5" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
      <path d="M45 12C47 9 50 8 52 7.5" stroke="#fffbe0" strokeWidth="3.2" strokeLinecap="round" />
      {([[16, 27, 9], [112, 33, 7], [114, 104, 8]] as const).map(([x, y, r]) => (
        <path key={`${x}`} d={`M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`} fill="#fff6c8" stroke={INK} strokeWidth="3.4" strokeLinejoin="round" paintOrder="stroke" />
      ))}
    </>
  ),
};

/** The overlay: put it in a `position: relative` box of the avatar's size (Avatar.tsx does it for you). */
export const AvatarFrame = memo(function AvatarFrame({ id, size }: { id: string | null | undefined; size: number }) {
  const Art = id ? ART[id] : undefined;
  if (!Art) return null;
  const k = size / 84;
  return (
    <svg
      className="g-aframe"
      viewBox="0 0 128 128"
      width={128 * k}
      height={128 * k}
      aria-hidden="true"
      focusable="false"
      style={{ position: 'absolute', left: -(CX - 42) * k, top: -(CY - 42) * k, maxWidth: 'none', overflow: 'visible', pointerEvents: 'none' }}
    >
      {Art()}
    </svg>
  );
});

/** «Слизь» for a screen reader or a title. */
export const frameName = (id: string | null | undefined) => FRAMES.find((f) => f.id === id)?.name ?? null;
