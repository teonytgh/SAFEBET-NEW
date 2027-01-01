/** Art of «Winter Fuse» (2027-01): Крашик's fusion lab — four jars, pipes, a glass reactor, a gauge, a hatch and a lever. */

const INK = '#1c0d31';

const PIPE = 'M45 92 V112 Q45 124 57 124 H303 Q315 124 315 112 V92 M135 92 V124 M225 92 V124 M180 124 V150';
const pipe = (d: string, c: string, hi: string) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth="27" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth="17" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={hi} strokeWidth="4.5" strokeLinejoin="round" transform="translate(-4 -4)" strokeDasharray="46 14" />
  </>
);

/** Everything that stands still; Крашик, the jars, the needle, the door and the lever are laid over it. */
export function FuseMachine() {
  const bolt = (x: number, y: number) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4.2" fill="#cfd9f2" stroke={INK} strokeWidth="2.5" />;
  const bulb = (x: number, y: number, c: string) => (
    <g key={x}>
      <path d={`M${x} ${y} c7 0 8 7 5 12 c-2 4 -8 4 -10 0 c-3 -5 -2 -12 5 -12 Z`} fill={c} stroke={INK} strokeWidth="2.5" />
    </g>
  );
  return (
    <svg className="fus-machine" viewBox="0 0 360 392" aria-hidden="true">
      <ellipse cx="180" cy="379" rx="172" ry="11" fill={INK} opacity=".45" />
      {pipe('M52 262 H110 M308 276 H250', '#ff9138', '#ffc28a')}
      {pipe(PIPE, '#5cc8ff', '#b9ebff')}
      {[90, 180, 270].map((x) => (
        <rect key={x} x={x - 8} y="108" width="16" height="32" rx="5" fill="#ffd23f" stroke={INK} strokeWidth="4" />
      ))}
      {/* the body */}
      <path d="M84 284 H276 L306 358 Q310 374 294 374 H66 Q50 374 54 358 Z" fill="#ff7fb6" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M87 288 H272 L276 297 H83 Z" fill="#ffc2dd" />
      <path d="M58 355 Q54 371 66 371 H294 Q306 371 302 355 Z" fill="#dc4587" />
      {[bolt(80, 340), bolt(280, 340), bolt(94, 308), bolt(266, 308)]}
      <path d="M36 378 L62 366 H92 L84 378 Z M324 378 L298 366 H268 L276 378 Z" fill="#5d3ea4" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
      {/* the hatch */}
      <rect x="118" y="296" width="124" height="66" rx="17" fill="#ffd23f" stroke={INK} strokeWidth="5" />
      <path d="M126 303 H226" stroke="#fff0a3" strokeWidth="5" strokeLinecap="round" />
      <rect x="129" y="308" width="102" height="46" rx="10" fill={INK} />
      <path d="M140 348 Q180 332 220 348 L222 352 H138 Z" fill="#a4ee2c" opacity=".9" />
      {/* the reactor */}
      <circle cx="180" cy="220" r="86" fill={INK} />
      <circle cx="180" cy="220" r="81" fill="#8f6ee0" />
      <path d="M103 232 A78 78 0 0 1 226 156 A84 84 0 0 0 103 232 Z" fill="#d9c8ff" />
      <circle cx="180" cy="220" r="68" fill="#2c1857" stroke={INK} strokeWidth="5" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const r = ((a + 22) * Math.PI) / 180;
        return bolt(Math.round(180 + 75 * Math.cos(r)), Math.round(220 + 75 * Math.sin(r)));
      })}
      <path d="M114 234 Q128 222 146 232 Q164 243 182 232 Q200 221 216 232 Q232 242 246 234 A68 68 0 0 1 114 234 Z" fill="#68bd17" />
      {/* the gauge */}
      <circle cx="42" cy="250" r="36" fill="#ffd23f" stroke={INK} strokeWidth="5" />
      <circle cx="42" cy="250" r="26" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M24 254 A18 18 0 0 1 33 235" stroke="#ff5f63" strokeWidth="6" fill="none" />
      <path d="M36 233 A18 18 0 0 1 48 233" stroke="#ffd23f" strokeWidth="6" fill="none" />
      <path d="M51 235 A18 18 0 0 1 60 254" stroke="#68bd17" strokeWidth="6" fill="none" />
      {/* it is the winter machine: snow on top, a string of lights */}
      <path d="M118 158 Q128 138 152 140 Q166 128 184 136 Q206 128 218 142 Q240 144 243 160 Q232 170 224 158 Q212 172 202 154 Q190 166 178 152 Q166 168 154 155 Q146 170 136 158 Q126 168 118 158 Z" fill="#fff" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M130 152 Q142 144 152 147 M192 142 Q206 138 214 147" stroke="#cfd9f2" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M62 364 Q90 378 118 364 Q150 384 180 368 Q212 384 242 364 Q270 378 298 364" fill="none" stroke={INK} strokeWidth="3" />
      {bulb(76, 368, '#5cc8ff')}
      {bulb(104, 368, '#ffd23f')}
      {bulb(146, 373, '#a4ee2c')}
      {bulb(212, 374, '#5cc8ff')}
      {bulb(256, 368, '#ffd23f')}
      {bulb(284, 368, '#a4ee2c')}
    </svg>
  );
}

/** The glass over Крашик with its gloss. */
export function ReactorGlass() {
  return (
    <svg className="fus-glass" viewBox="0 0 140 140" aria-hidden="true">
      <circle cx="70" cy="70" r="66" fill="#b9ebff" opacity=".13" />
      <path d="M18 74 A52 52 0 0 1 52 21" stroke="#fff" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M64 17 L68 17" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      <path d="M118 90 A52 52 0 0 1 100 113" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".6" />
    </svg>
  );
}

export function JarArt() {
  return (
    <svg className="fus-jar__art" viewBox="0 0 84 100" aria-hidden="true" preserveAspectRatio="none">
      <path d="M8 18 H76 V66 Q76 84 56 88 H28 Q8 84 8 66 Z" fill="#b9ebff" fillOpacity=".2" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M17 30 V60" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".9" />
      <rect x="3" y="6" width="78" height="15" rx="7.5" fill="#ffd23f" stroke={INK} strokeWidth="4.5" />
      <path d="M12 11 H50" stroke="#fff0a3" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="26" y="84" width="32" height="13" rx="4" fill="#8f6ee0" stroke={INK} strokeWidth="4.5" />
    </svg>
  );
}

export function LeverArt() {
  return (
    <svg viewBox="0 0 84 120" aria-hidden="true">
      <g className="fus-lever__arm">
        <path d="M42 86 V34" stroke={INK} strokeWidth="17" strokeLinecap="round" />
        <path d="M42 86 V34" stroke="#cfd9f2" strokeWidth="8" strokeLinecap="round" />
        <circle cx="42" cy="23" r="18" fill="#ff5f63" stroke={INK} strokeWidth="5" />
        <path d="M32 21 Q34 13 42 12" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
      </g>
      <rect x="10" y="74" width="64" height="40" rx="12" fill="#ffd23f" stroke={INK} strokeWidth="5" />
      <path d="M13 102 H71 V104 Q71 111 63 111 H21 Q13 111 13 104 Z" fill="#ee9f1b" />
      <rect x="26" y="83" width="32" height="11" rx="5.5" fill={INK} />
    </svg>
  );
}
