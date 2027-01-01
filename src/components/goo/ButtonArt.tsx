/** Art of «Кнопка» (2027-01): the striped box with the big red button, the glass dome, the high-striker's bell and base. */

const INK = '#1c0d31';

export function ButtonBox() {
  return (
    <svg className="btg-box" viewBox="0 0 240 250" aria-hidden="true">
      <defs>
        <pattern id="btg-haz" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="34" height="34" fill="#ffd23f" />
          <rect width="17" height="34" fill={INK} />
        </pattern>
      </defs>
      <ellipse cx="120" cy="240" rx="116" ry="9" fill={INK} opacity=".45" />
      {/* lid seat + top face */}
      <path d="M30 104 H210 L234 156 H6 Z" fill="#8f6ee0" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M36 109 H204 L207 116 H33 Z" fill="#c4abff" />
      <rect x="6" y="154" width="228" height="86" rx="12" fill="url(#btg-haz)" stroke={INK} strokeWidth="5" />
      <rect x="9" y="157" width="222" height="7" rx="3.5" fill="#fff" opacity=".45" />
      <path d="M8 226 H232 V230 Q232 237 224 237 H16 Q8 237 8 230 Z" fill={INK} opacity=".34" />
      <rect x="38" y="166" width="164" height="62" rx="13" fill="#fff" stroke={INK} strokeWidth="5" />
      <path d="M43 216 H197 Q197 224 189 224 H51 Q43 224 43 216 Z" fill="#cfd9f2" />
      {[
        [49, 177],
        [191, 177],
        [49, 213],
        [191, 213],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" fill="#8e80b4" stroke={INK} strokeWidth="2" />
      ))}
      {/* the collar the button sinks into */}
      <ellipse cx="120" cy="124" rx="86" ry="27" fill={INK} />
      <ellipse cx="120" cy="120" rx="82" ry="25" fill="#cfd9f2" />
      <path d="M40 116 A82 25 0 0 1 200 116 A82 21 0 0 0 40 116 Z" fill="#fff" />
      <ellipse cx="120" cy="120" rx="69" ry="19" fill={INK} />
    </svg>
  );
}

/** The cap alone: it moves down by transform, the collar above hides its foot. */
export function ButtonCap() {
  return (
    <svg className="btg-cap" viewBox="0 0 240 150" aria-hidden="true">
      <g transform="translate(120 139) scale(1.07 .74) translate(-120 -139)">
      <path d="M56 66 C56 34 84 20 120 20 C156 20 184 34 184 66 V118 C184 130 156 139 120 139 C84 139 56 130 56 118 Z" fill="#ff5f63" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
      <path d="M165 84 Q181 78 181 66 V118 C181 127 158 136 120 136 C82 136 59 127 59 118 V104 C66 118 92 124 120 124 C150 124 163 108 165 84 Z" fill="#c92b45" />
      <path d="M59 66 C59 37 86 23 120 23 C154 23 181 37 181 66 C181 84 153 92 120 92 C87 92 59 84 59 66 Z" fill="#ff7f80" />
      <path d="M67 64 C67 44 90 32 120 32 C150 32 173 44 173 64 C173 77 149 84 120 84 C91 84 67 77 67 64 Z" fill="#ff5f63" />
      <path d="M78 58 C80 46 94 39 108 37" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none" />
      <circle cx="122" cy="36" r="4" fill="#fff" />
      </g>
    </svg>
  );
}

/** Over the button before a round; on Крашик's head while it runs. */
export function GlassDome() {
  return (
    <svg className="btg-dome" viewBox="0 0 220 176" preserveAspectRatio="none" aria-hidden="true">
      <circle cx="110" cy="17" r="12" fill="#ffd23f" stroke={INK} strokeWidth="5" />
      <path d="M104 13 Q107 9 112 10" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M14 152 C10 66 52 28 110 28 C168 28 210 66 206 152 Z" fill="#b9ebff" fillOpacity=".24" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
      <path d="M35 128 C36 84 56 56 84 46" stroke="#fff" strokeWidth="10" strokeLinecap="round" fill="none" opacity=".92" />
      <path d="M96 42 L101 41" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".92" />
      <path d="M186 138 C188 112 181 92 170 78" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".5" />
      <rect x="4" y="146" width="212" height="22" rx="11" fill="#ffd23f" stroke={INK} strokeWidth="5" />
      <path d="M17 153 H150" stroke="#fff0a3" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}

export function StrikerBell() {
  return (
    <svg className="btg-bell" viewBox="0 0 110 76" aria-hidden="true">
      <g className="btg-bell__rays" stroke="#ffd23f" strokeWidth="6" strokeLinecap="round">
        <path d="M10 26 L2 20 M100 26 L108 20 M28 8 L23 1 M82 8 L87 1" />
      </g>
      <g className="btg-bell__body">
        <path d="M20 56 C20 24 34 13 55 13 C76 13 90 24 90 56 Z" fill="#ffd23f" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M72 22 Q84 32 85 53 H70 Q76 38 72 22 Z" fill="#ee9f1b" />
        <path d="M31 46 Q32 30 43 24" stroke="#fff0a3" strokeWidth="6.5" strokeLinecap="round" fill="none" />
        <rect x="12" y="52" width="86" height="13" rx="6.5" fill="#ffd23f" stroke={INK} strokeWidth="5" />
        <circle cx="55" cy="9" r="6" fill="#ff7fb6" stroke={INK} strokeWidth="4.5" />
      </g>
    </svg>
  );
}

export function StrikerBase() {
  return (
    <svg className="btg-base" viewBox="0 0 140 52" aria-hidden="true">
      <path d="M22 4 H118 L134 48 H6 Z" fill="#ff7fb6" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M52 6 L44 46 H70 V6 Z M96 6 H118 L132 46 H104 Z" fill="#fff" />
      <path d="M22 4 H118 L134 48 H6 Z" fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M10 41 H130" stroke={INK} strokeWidth="4" opacity=".3" />
    </svg>
  );
}

/** The bang of a burnt stake. */
export function Bang({ text, className = 'btg-bang' }: { text: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 190" aria-hidden="true">
      <path d="M120 6 L143 40 L184 14 L182 58 L234 60 L196 94 L232 130 L182 130 L180 176 L142 148 L118 184 L98 146 L54 174 L58 130 L8 128 L44 94 L8 56 L60 58 L58 14 L98 40 Z" fill="#ff9138" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M120 36 L137 60 L165 44 L163 72 L196 74 L172 95 L194 118 L163 118 L160 146 L138 128 L119 152 L105 127 L77 144 L80 118 L46 116 L68 94 L46 72 L79 73 L79 44 L105 60 Z" fill="#ffd23f" />
      <text x="120" y="111" textAnchor="middle" fontFamily="'Dela Gothic One', sans-serif" fontSize="40" fill="#fff" stroke={INK} strokeWidth="9" strokeLinejoin="round" paintOrder="stroke" transform="rotate(-6 120 100)">
        {text}
      </text>
    </svg>
  );
}
