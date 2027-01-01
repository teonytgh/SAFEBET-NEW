import { useEffect, useRef, type ReactNode } from 'react';
import type { CaseDef } from '../../../shared/types';
import { cx } from '../../lib/format';
import { CaseArt } from '../CaseArt';
import { useHat } from './hat';
import { Krash, type KrashMood } from './Krash';

const INK = 'var(--ink)';
const ol = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** Ten stripes of a shop awning: narrower at the back, a round flap at the front of each. */
const AWNING = Array.from({ length: 10 }, (_, i) => {
  const t = (k: number) => 18 + 36.4 * k;
  const b = (k: number) => 3 + 39.4 * k;
  return `M${t(i)} 16 L${t(i + 1)} 16 L${b(i + 1)} 56 A19.7 17 0 0 1 ${b(i)} 56 Z`;
});

/** One side curtain, tied in the middle; the other one is its mirror. */
function Curtain() {
  return (
    <>
      <path d="M12 44 H78 C80 84 66 116 42 133 C60 146 66 184 64 226 H12 Z" fill="var(--c)" {...ol} />
      <path d="M60 48 C60 84 50 112 36 128 M36 48 C36 82 32 108 24 124" fill="none" stroke="var(--c-lo)" strokeWidth={7} strokeLinecap="round" />
      <path d="M48 150 C54 172 54 200 52 224 M31 146 C34 172 34 200 32 224" fill="none" stroke="var(--c-lo)" strokeWidth={7} strokeLinecap="round" />
      <path d="M71 60 C70 84 62 104 50 118" fill="none" stroke="var(--c-hi)" strokeWidth={5} strokeLinecap="round" />
      <path d="M12 126 C24 133 36 133 47 127 L50 140 C36 147 24 147 12 141 Z" fill="var(--sun)" {...ol} />
      <path d="M41 142 l-5 21 h15 l-4 -20 Z" fill="var(--sun)" {...ol} strokeWidth={3.5} />
    </>
  );
}

/** The booth drawn for the case: back wall with a sunburst and two spotlights, curtains, plank floor, a round podium, a striped awning. */
function Booth() {
  return (
    <svg className="cstage__booth" viewBox="0 -24 400 250" aria-hidden="true">
      <defs>
        <clipPath id="cstage-wall"><rect x="12" y="30" width="376" height="196" /></clipPath>
        <pattern id="cstage-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3.500" cy="3.500" r="2.600" fill="#fff" /></pattern>
      </defs>
      <g clipPath="url(#cstage-wall)">
        <rect x="12" y="30" width="376" height="196" fill="var(--t)" />
        <g fill="#fff" opacity=".26">
          {Array.from({ length: 13 }, (_, i) => {
            const a = ((i * 360) / 13) * (Math.PI / 180) + 0.1;
            const p = (x: number) => `${(190 + 320 * Math.cos(x)).toFixed(1)} ${(112 + 320 * Math.sin(x)).toFixed(1)}`;
            return <path key={i} d={`M190 112 L${p(a)} L${p(a + Math.PI / 13)} Z`} />;
          })}
        </g>
        <circle cx="190" cy="112" r="74" fill="#fff" opacity=".3" />
        <rect x="12" y="30" width="376" height="140" fill="url(#cstage-dots)" opacity=".16" />
        <path d="M84 40 L120 40 L266 176 H112 Z M316 40 L280 40 L122 176 H276 Z" fill="#fff" opacity=".16" />
        {/* floor */}
        <path d="M0 168 H400 V230 H0 Z" fill="var(--t-lo)" />
        <path d="M0 168 H400" {...ol} />
        <path d="M118 170 L84 226 M166 170 L154 226 M234 170 L246 226 M282 170 L318 226" stroke={INK} strokeWidth={3} opacity=".28" />
      </g>
      {/* podium */}
      <ellipse cx="190" cy="207" rx="122" ry="13" fill={INK} opacity=".4" />
      <path d="M78 180 V200 C78 218 302 218 302 200 V180 Z" fill="#fff" {...ol} />
      <path d="M96 196 V207 C104 210 112 211.500 120 212.500 V201 Z M150 204 V215 C160 215.800 170 216 178 216 V205 Z M206 205 V216 C216 216 226 215.500 234 214.800 V203.500 Z M262 200.500 V212 C270 210.800 278 209 286 206 V194 Z" fill="var(--c)" />
      <path d="M78 180 V200 C78 218 302 218 302 200 V180" fill="none" {...ol} />
      <ellipse cx="190" cy="180" rx="112" ry="16" fill="var(--t-hi)" {...ol} />
      <ellipse cx="190" cy="179" rx="88" ry="10" fill="#fff" opacity=".5" />
      <Curtain />
      <g transform="translate(400 0) scale(-1 1)"><Curtain /></g>
      {/* the awning's shadow on the wall, then the awning */}
      <path d="M12 52 H388 V66 C360 84 344 84 330 70 C310 86 290 86 272 70 C250 86 230 86 212 70 C192 86 172 86 152 70 C132 86 112 86 92 70 C72 86 40 86 12 66 Z" fill={INK} opacity=".28" />
      {AWNING.map((d, i) => (
        <path key={i} d={d} fill={i % 2 ? '#fff' : 'var(--c)'} {...ol} />
      ))}
      {AWNING.map((_, i) => i % 2 === 0 && <path key={i} d={`M${24 + 36.4 * i} 22 L${13 + 39.4 * i} 50`} stroke="var(--c-hi)" strokeWidth={5} strokeLinecap="round" />)}
      <path d="M12 8 H388 V20 H12 Z" fill="var(--t)" {...ol} />
      <path d="M20 12.500 H380" stroke="var(--t-hi)" strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
}

/** Крашик at the edge of the stage: while the reel flies he follows the plates with his eyes. */
function Watcher({ mood, watching }: { mood: KrashMood; watching: boolean }) {
  const hat = useHat();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const look = (x: number, y: number) => {
      el.style.setProperty('--lx', String(x));
      el.style.setProperty('--ly', String(y));
    };
    look(watching ? -0.9 : -0.5, watching ? 0.9 : 0.35);
    if (!watching || document.documentElement.hasAttribute('data-lite')) return;
    let left = false;
    const id = setInterval(() => look((left = !left) ? 0.1 : -1.1, 1), 620);
    return () => clearInterval(id);
  }, [watching]);
  return (
    <span className={cx('cstage__krash', `is-${mood}`)} ref={ref}>
      <Krash pose="peek" mood={mood} hat={hat} />
    </span>
  );
}

/**
 * The case's own attraction: its chest on a podium in a fairground booth, the name on a marquee board, a price tag on a string,
 * Крашик hanging over the edge towards the reel below. `children` = stickers laid over the scene (badge, sold-out stamp).
 */
export function CaseStage({ kase, title, tag, mood, watching, hop, children }: { kase: CaseDef; title: string; tag: ReactNode; mood: KrashMood; watching: boolean; hop: number; children?: ReactNode }) {
  return (
    <div className="cstage">
      <Booth />
      <Watcher mood={mood} watching={watching} />
      <span key={hop} className={cx('cstage__chest', hop > 0 && 'is-hop')}>
        <CaseArt kase={kase} className="cstage__art" />
      </span>
      <span className="cstage__tag">{tag}</span>
      {children}
      <div className="cstage__sign g-snow">
        <h1 id="case-title" className={cx(title.length > 12 && 'is-long')}>{title}</h1>
      </div>
    </div>
  );
}
