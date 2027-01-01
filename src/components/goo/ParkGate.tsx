import { useRef, useState, type CSSProperties } from 'react';
import type { CaseDef } from '../../../shared/types';
import { FREE_CASE_COOLDOWN_MS } from '../../../shared/types';
import { PROMO_WINDOW_MS } from '../../../shared/promo';
import { useMe } from '../../api/queries';
import { cx } from '../../lib/format';
import { routeHref } from '../../lib/router';
import { sfx } from '../../lib/sound';
import { Countdown, useReached } from '../../lib/useNow';
import { toast } from '../../store/toast';
import { openSheet } from '../../store/ui';
import { CaseArt } from '../CaseArt';
import { Glyph } from '../Glyph';
import { Icon } from '../Icon';
import { useHat } from './hat';
import { Krash, type KrashMood } from './Krash';

const INK = '#1c0d31';
const ln = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** Points of a quadratic curve — the bulbs along the sign's rims. */
const along = (p0: [number, number], c: [number, number], p1: [number, number], n: number) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]] as const;
  });
const BULBS = [...along([66, 112], [200, -25], [334, 112], 14), ...along([86, 149], [200, 47], [314, 149], 12)];

/** A ticket booth with a striped body and a pointed tent roof; its left edge sits at x. */
function Booth({ x, flag, children }: { x: number; flag: string; children?: React.ReactNode }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M40 46 V20" {...ln} />
      <path d={flag === 'l' ? 'M40 20 q-12 -7 -24 0 q5 7 0 14 q12 -6 24 0 z' : 'M40 20 q12 -7 24 0 q-5 7 0 14 q-12 -6 -24 0 z'} fill="#a4ee2c" {...ln} strokeWidth={3.5} />
      <rect x={6} y={124} width={68} height={146} fill="#fff" {...ln} />
      <path d="M17 126h12v142h-12zM40 126h12v142h-12zM63 126h9v142h-9z" fill="#ff7fb6" />
      <path d="M6 124h68v14h-68z" fill={INK} opacity=".28" />
      <rect x={6} y={124} width={68} height={146} fill="none" {...ln} />
      <path d="M0 122 C16 106 32 80 40 44 C48 80 64 106 80 122 Z" fill="#ffd23f" {...ln} />
      <path d="M18 119 C28 100 37 74 40 50 C43 74 52 100 62 119 Z" fill="#ff5f63" />
      <path d="M33 119 C36 96 39 76 40 54 C41 76 44 96 47 119 Z" fill="#ffd23f" />
      <path d="M12 112 C22 100 30 84 35 66" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity=".75" />
      <path d="M0 122 C16 106 32 80 40 44 C48 80 64 106 80 122 Z" fill="none" {...ln} />
      <path d="M-3 120h86v8c0 6-4 10-8.6 10s-8.6-4-8.6-10c0 6-4 10-8.6 10s-8.6-4-8.6-10c0 6-4 10-8.6 10s-8.6-4-8.6-10c0 6-4 10-8.6 10s-8.6-4-8.6-10c0 6-4 10-8.6 10s-8.6-4-8.6-10z" fill="#a4ee2c" {...ln} strokeWidth={3.5} />
      <circle cx={40} cy={44} r={5.5} fill="#fff" {...ln} strokeWidth={3} />
      {children}
    </g>
  );
}

/** The gate itself: arch with bulbs and dripping goo, two booths, the lit stage where the case stands. Still art, no loops. */
function GateArt() {
  return (
    <svg className="pgate__art" viewBox="0 0 400 290" aria-hidden="true" focusable="false">
      <defs>
        <path id="pgate-line" d="M88 131 Q200 21 312 131" />
        <clipPath id="pgate-disc">
          <circle cx={200} cy={178} r={96} />
        </clipPath>
      </defs>
      {/* the park's fence runs on to both sides (wide screens) */}
      <g>
        {[-400, -352, -304, -256, -208, -160, -112, -64, -16, 384, 432, 480, 528, 576, 624, 672, 720, 768].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M0 224h48M0 248h48" stroke={INK} strokeWidth={11} />
            <path d="M0 224h48M0 248h48" stroke="#b57bff" strokeWidth={5} />
            <path d="M14 272v-62l10-12 10 12v62z" fill="#dfc4ff" {...ln} strokeWidth={3.5} />
          </g>
        ))}
      </g>
      {/* the lit stage behind the case */}
      <circle cx={200} cy={178} r={96} fill="#ff9a3d" />
      <g clipPath="url(#pgate-disc)" fill="#ffd23f">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d="M200 186 L181 40 H219 Z" transform={`rotate(${i * 36 + 10} 200 186)`} />
        ))}
        <circle cx={200} cy={180} r={46} fill="#fff0a3" />
      </g>
      <circle cx={200} cy={178} r={96} fill="none" {...ln} strokeWidth={5} />
      <Booth x={18} flag="l">
        <rect x={19} y={156} width={42} height={44} rx={8} fill="#26134b" {...ln} strokeWidth={3.5} />
      </Booth>
      <Booth x={302} flag="r">
        {/* the height sign of this park: 18+ */}
        <rect x={17} y={154} width={46} height={46} rx={23} fill="#fff" {...ln} strokeWidth={3.5} />
        <circle cx={40} cy={177} r={17.5} fill="none" stroke="#ff5f63" strokeWidth={5.5} />
        <text x={40} y={182.5} textAnchor="middle" fontFamily="'Rubik Variable', sans-serif" fontWeight={900} fontSize={15} fill={INK}>18+</text>
      </Booth>
      {/* the arch */}
      <path d="M60 112 Q200 -36 340 112 L318 158 Q200 52 82 158 Z" fill="#7f43d6" {...ln} strokeWidth={5} />
      <path d="M76 112 Q200 -14 324 112 L311 141 Q200 42 89 141 Z" fill="#38216a" stroke="#5d3ea4" strokeWidth={3} />
      <g className="pgate__bulbs">
        {BULBS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={4.6} fill={i % 2 ? '#fff' : '#ffd23f'} stroke={INK} strokeWidth={2.4} style={{ '--i': i } as CSSProperties} />
        ))}
      </g>
      <text className="pgate__word" fontFamily="'Dela Gothic One', sans-serif" fontSize={31} fill="#a4ee2c" stroke={INK} strokeWidth={7} strokeLinejoin="round" paintOrder="stroke" textAnchor="middle">
        <textPath href="#pgate-line" startOffset="50%" textLength={222} lengthAdjust="spacingAndGlyphs">
          СЛАЙМ-ПАРК
        </textPath>
      </text>
      {/* goo over the top of the sign */}
      <path
        d="M134 62 C150 48 172 40 200 40 C230 40 252 48 270 62 C276 67 274 75 267 73 C260 71 258 70 257 77 C256 86 245 86 245 77 C245 66 240 62 232 60 C226 59 224 62 223 66 C222 72 213 72 212 65 C211 58 204 56 196 56 C186 56 182 60 182 68 C182 80 169 80 169 69 C169 62 163 62 158 65 C150 70 148 72 147 78 C146 85 137 84 137 76 C137 70 128 68 134 62 Z"
        fill="#a4ee2c"
        {...ln}
        transform="translate(0 -32)"
      />
      <path d="M152 24 C166 16 184 13 202 13" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" opacity=".85" />
      {/* the podium and the ground */}
      <path d="M-420 266 Q200 240 820 266 V330 H-420 Z" fill="#5d3ea4" {...ln} strokeWidth={5} />
      <path d="M-420 276 Q200 250 820 276" fill="none" stroke="#7f5fcc" strokeWidth={5} />
      <path d="M104 236 V256 Q200 282 296 256 V236 Z" fill="#dc4587" {...ln} />
      <ellipse cx={200} cy={236} rx={96} ry={17} fill="#ff7fb6" {...ln} />
      <ellipse cx={200} cy={234} rx={72} ry={10} fill="#ffc2dd" />
    </svg>
  );
}

/**
 * The hidden way into «Ритуал» (2026-11-09, the owner gives players the hint): three quick taps on the mascot.
 */
let taps: number[] = [];
function secretTap() {
  const now = Date.now();
  taps = [...taps.filter((t) => now - t < 900), now];
  if (taps.length < 3) return false;
  taps = [];
  sfx.charge(0.6);
  window.location.hash = '#/ritual';
  return true;
}

const hm = (ms: number) => {
  const m = Math.max(0, Math.ceil(ms / 60_000));
  return `${Math.floor(m / 60)} ч ${String(m % 60).padStart(2, '0')} м`;
};

const MOODS: KrashMood[] = ['wow', 'win', 'sly'];

/** The top of the home page: the park's gate with the free case on its podium and Крашик waving next to it. */
export function ParkGate({ freeCase }: { freeCase: CaseDef | undefined }) {
  const me = useMe();
  const hat = useHat();
  const freeAt = me.user.freeCaseAt ? me.user.freeCaseAt + FREE_CASE_COOLDOWN_MS : 0;
  const ready = useReached(freeAt);
  const [poke, setPoke] = useState(0);
  const calm = useRef(0);
  const [mood, setMood] = useState<KrashMood | null>(null);

  function tap() {
    if (secretTap()) return;
    setPoke((n) => n + 1);
    setMood(MOODS[poke % MOODS.length]!);
    window.clearTimeout(calm.current);
    calm.current = window.setTimeout(() => setMood(null), 1600);
  }

  return (
    <section className="pgate" aria-label="Слайм-парк">
      <h1 className="visually-hidden">BrainrotCrash — кейсы с брейнротами</h1>
      <div className="pgate__scene">
        <GateArt />
        {freeCase && (
          <a className={cx('pgate__case', ready && 'is-ready')} href={routeHref('case', freeCase.id)} data-tour="free-case">
            <CaseArt kase={freeCase} className="pgate__box" />
            {ready ? (
              <span className="btn btn--primary pgate__cta">Забрать бесплатно</span>
            ) : (
              <span className="pgate__wait">
                <Glyph name="hourglass" size={30} />
                <span>
                  <small>Бесплатный кейс через</small>
                  <b>
                    <Countdown to={freeAt} format={hm} />
                  </b>
                </span>
              </span>
            )}
          </a>
        )}
        <button type="button" className="pgate__krash" onClick={tap} aria-label="Крашик машет тебе">
          <span key={poke} className="pgate__krash-in">
            <Krash pose="stand" mood={mood ?? (ready ? 'win' : 'idle')} hat={hat} />
          </span>
        </button>
      </div>
    </section>
  );
}

/** «1:02:12» — hours without padding, like a stopwatch. */
const hms = (ms: number) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

/** What is left of the 2-hour window, drained by ONE linear animation to the next code (no loop). */
function PromoBar({ endsAt }: { endsAt: number }) {
  const [left] = useState(() => Math.max(0, endsAt - Date.now()));
  return (
    <span className="coupon__bar" aria-hidden="true">
      <i style={{ '--f': Math.min(1, left / PROMO_WINDOW_MS), animationDuration: `${left}ms` } as CSSProperties} />
    </span>
  );
}

/** The auto promo as a real ticket: the stub says what it gives, the code tears off (tap = copy), one button to the deposit. */
export function Coupon() {
  const { promo } = useMe();

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(promo.code);
      toast(`Промокод ${promo.code} скопирован`, 'success');
    } catch {
      toast(`Промокод: ${promo.code}`);
    }
  }

  return (
    <section className="coupon" aria-labelledby="coupon-title">
      <div className="coupon__stub">
        <b>+{promo.percent}%</b>
        <small id="coupon-title">к пополнению по промокоду</small>
      </div>
      <div className="coupon__main">
        <button type="button" className="coupon__code" onClick={() => void copyCode()} aria-label={`Скопировать промокод ${promo.code}`}>
          <b>{promo.code}</b>
          <Icon name="copy" size={18} />
        </button>
        <div className="coupon__row">
          <span className="coupon__time">
            <small>смена кода</small>
            <b>
              <Countdown to={promo.endsAt} format={hms} />
            </b>
            <PromoBar key={promo.endsAt} endsAt={promo.endsAt} />
          </span>
          <button type="button" className="btn btn--primary btn--sm" data-private="money" onClick={() => openSheet('deposit')}>
            Пополнить
          </button>
        </div>
        {promo.bonus?.status === 'active' && <span className="coupon__mark">Активирован</span>}
        {promo.bonus?.status === 'used' && <span className="coupon__mark is-used">Использован</span>}
      </div>
    </section>
  );
}
