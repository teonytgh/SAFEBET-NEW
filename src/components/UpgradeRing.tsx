import { forwardRef, memo, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Krash, type KrashMood } from './goo/Krash';
import { useHat } from './goo/hat';
import { cx, formatChance } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { UPGRADE_CURVE } from '../lib/spinCurve';

/** The chance in words under the number. */
export function chanceWord(chance: number): string {
  if (chance < 0.15) return 'очень низкий шанс';
  if (chance < 0.35) return 'низкий шанс';
  if (chance < 0.6) return 'средний шанс';
  return 'высокий шанс';
}

export interface UpgradeRingHandle {
  /** Spins the needle forward to `angle` (0° = top, clockwise) over `ms`, several full turns first. */
  spin(angle: number, ms: number, turns: number): Promise<void>;
}

interface Props {
  chance: number | null;
  multiplier: number | null;
  result: 'win' | 'lose' | null;
  /** What to do next while there is no chance to show («Кинь брейнрота в ящик», «Выбери цель»). */
  idle?: string;
  /** The target's picture, shown in the middle of the wheel. */
  art?: string | null;
  /** The target's tier class: paints the sunburst behind it. */
  tone?: string;
  /** Крашик's mood while nothing is turning (asleep with nothing staked). */
  mood: KrashMood;
  /** Where he looks while the wheel rests: −1…1 each (to the crate, to the podium). */
  look?: readonly [number, number];
  spinning: boolean;
  /** A tap on the middle opens the picker. */
  onCore?: () => void;
}

/** A soft tick every 15° (was 7.5°: «будто каждую проверяет» — too many clicks). */
const TICK_DEG = 15;

/** The spin's curve (2026-11-17, the owner: «2 с медленно, 2 с разогнался, 2 с медленно остановился») — see spinCurve.ts. */
const spinAt = UPGRADE_CURVE.at;

const still = () => document.documentElement.hasAttribute('data-lite') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A number that glides to its new value instead of jumping (the goo in the tube and the chance in the middle). */
function useGlide(value: number | null, ms = 380) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (value === null || from.current === null || still()) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = performance.now();
    const a = from.current;
    if (a === value) return;
    let frame = 0;
    const loop = (now: number) => {
      const k = Math.min(1, (now - start) / ms);
      const v = a + (value - a) * (1 - (1 - k) ** 3);
      from.current = v;
      setShown(v);
      if (k < 1) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [value, ms]);
  return shown;
}

/* ------------------------------------------------------------------------------------------------ the goo in the tube
   The tube is r 92.5…126 of the wheel's 300-unit box. The zone is a ring sector with round ends whose TIPS sit exactly on the
   zone's borders (the round ends are cut inside, never added outside): what is green is what wins. It lies centred at the bottom,
   like goo that ran down — the same turn is applied to the needle (`--dial`), so the server's roll frame is untouched. */
const R0 = 92.5;
const R1 = 126;
const rad = (deg: number) => (deg * Math.PI) / 180;
const xy = (r: number, a: number) => `${(150 + r * Math.sin(a)).toFixed(2)} ${(150 - r * Math.cos(a)).toFixed(2)}`;

/** A ring sector from angle a to b (radians from the top, clockwise) between two radii, corners rounded as far as they fit. */
function sector(a: number, b: number, r0: number, r1: number): string {
  const span = b - a;
  if (span <= 0) return '';
  const p = Math.min((r1 - r0) / 2, (span * r0) / 2.2);
  const oA = Math.asin(Math.min(1, p / (r1 - p)));
  const iA = Math.asin(Math.min(1, p / (r0 + p)));
  const big = (x: number) => (x > Math.PI ? 1 : 0);
  const yo = (r1 - p) * Math.cos(oA);
  const yi = (r0 + p) * Math.cos(iA);
  return [
    `M${xy(r1, a + oA)}`,
    `A${r1} ${r1} 0 ${big(span - 2 * oA)} 1 ${xy(r1, b - oA)}`,
    `A${p} ${p} 0 0 1 ${xy(yo, b)}`,
    yo > yi ? `L${xy(yi, b)}` : '',
    `A${p} ${p} 0 0 1 ${xy(r0, b - iA)}`,
    `A${r0} ${r0} 0 ${big(span - 2 * iA)} 0 ${xy(r0, a + iA)}`,
    `A${p} ${p} 0 0 1 ${xy(yi, a)}`,
    yo > yi ? `L${xy(yo, a)}` : '',
    `A${p} ${p} 0 0 1 ${xy(r1, a + oA)}`,
    'Z',
  ].join(' ');
}

/** Bubbles stay where they are; the goo covers them as it rises: [degrees from the bottom, radius in the tube, size]. */
const BUBBLES: [number, number, number][] = [
  [-7, 104, 4.2], [9, 116, 2.6], [17, 101, 3], [-22, 113, 3.4], [31, 111, 4.6], [-37, 103, 2.6], [46, 102, 3], [-52, 114, 4.4], [60, 115, 2.6], [-67, 104, 3.2],
  [75, 104, 4.4], [-83, 115, 2.6], [90, 114, 3.2], [-98, 102, 4.2], [106, 103, 2.8], [-113, 113, 3], [121, 112, 4],
];

const Goo = memo(function Goo({ chance }: { chance: number | null }) {
  const shown = useGlide(chance) ?? 0;
  const half = Math.min(shown, 1) * Math.PI;
  if (half <= 0) return <svg className="uw__goo" viewBox="0 0 300 300" aria-hidden="true" />;
  // An ink outline only where there is room for it INSIDE the zone.
  const inked = half * R0 > 9;
  const inset = inked ? 2.8 : 0;
  const d = inset / 109;
  const body = sector(Math.PI - half + d, Math.PI + half - d, R0 + (inked ? 1 : 0), R1 - (inked ? 1 : 0));
  const light = half - 15 / 99;
  const arc = (r: number, h: number) => `M${xy(r, Math.PI + h)} A${r} ${r} 0 ${2 * h > Math.PI ? 1 : 0} 0 ${xy(r, Math.PI - h)}`;
  return (
    <svg className="uw__goo" viewBox="0 0 300 300" aria-hidden="true">
      {inked && <path d={sector(Math.PI - half, Math.PI + half, R0, R1)} fill="#1c0d31" />}
      <path d={body} fill="#a4ee2c" />
      {light > 0.05 && (
        <>
          <path d={arc(120.5, light)} fill="none" stroke="#68bd17" strokeWidth="8" strokeLinecap="round" />
          <path d={arc(98.5, light)} fill="none" stroke="#ddff8c" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {BUBBLES.map(([a, r, s]) =>
        rad(Math.abs(a)) < half - 0.09 ? (
          <g key={a} transform={`translate(${xy(r, Math.PI + rad(a))})`}>
            <circle r={s} fill="#c8ff5e" stroke="#4f9a10" strokeWidth="1.6" />
            <circle cx={-s * 0.3} cy={-s * 0.35} r={s * 0.3} fill="#fff" />
          </g>
        ) : null,
      )}
    </svg>
  );
});

/** The chance, gliding; its size follows its length so «37,5%» and «0,01%» both fit the middle. */
const Pct = memo(function Pct({ chance }: { chance: number }) {
  const shown = useGlide(chance) ?? chance;
  const text = formatChance(shown);
  return (
    <b className="uw__pct" data-len={Math.min(7, text.length)} aria-hidden="true">
      {text}
    </b>
  );
});

/** Крашик on top of the wheel. A poke makes him jiggle (never while it turns). */
const Rider = memo(
  forwardRef<HTMLDivElement, { mood: KrashMood; hat: boolean; onPoke: () => void }>(function Rider({ mood, hat, onPoke }, ref) {
    return (
      <div className={cx('uw__krash', `is-${mood}`)} ref={ref} onClick={onPoke} aria-hidden="true">
        <Krash pose="drape" mood={mood} hat={hat} />
        {mood === 'sleep' && (
          <svg className="uw__zzz" viewBox="0 0 60 60">
            <g fill="#fff" stroke="#1c0d31" strokeWidth="7" strokeLinejoin="round" paintOrder="stroke">
              <path d="M6 40 H22 V45 L13 54 H22 V59 H5 V54 L14 45 H6 Z" transform="translate(0 -4)" />
              <path d="M26 20 H45 V26 L35 37 H45 V43 H25 V37 L35 26 H26 Z" transform="translate(2 -14)" />
            </g>
          </svg>
        )}
      </div>
    );
  }),
);

/**
 * «Колесо Крашика» (2027-01, «Goo Park»): a round glass tube in a carnival rim; the win chance is the goo that ran down into it,
 * the pointer turns over it, Крашик lies on top and follows the pointer with his eyes. The pointer and its trail run on the
 * compositor (WAAPI); the rAF loop times the ticks' sound and moves his pupils about 15 times a second through two CSS
 * variables on his own box — nothing else is touched while it turns.
 */
export const UpgradeRing = forwardRef<UpgradeRingHandle, Props>(function UpgradeRing({ chance, multiplier, result, idle, art, tone, mood, look, spinning: turning, onCore }, ref) {
  const needle = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLImageElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const krash = useRef<HTMLDivElement>(null);
  const lamps = useRef<HTMLSpanElement>(null);
  const hat = useHat();
  const angle = useRef(0);
  const frame = useRef(0);
  const spinning = useRef(false);
  const dial = useRef(180);
  dial.current = 180 - (chance ?? 0) * 180;

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      anims.current.forEach((a) => a.cancel());
    },
    [],
  );

  /** His pupils point at a place on the wheel (screen degrees from the top): he sits at twelve o'clock. */
  function lookAt(screen: number) {
    const el = krash.current;
    if (!el) return;
    const a = rad(screen);
    const x = 0.72 * Math.sin(a);
    const y = 1.16 - 0.72 * Math.cos(a);
    const n = Math.hypot(x, y) || 1;
    el.style.setProperty('--lx', (x / n).toFixed(2));
    el.style.setProperty('--ly', (y / n).toFixed(2));
  }

  // Spins run on the compositor (2026-11-05, the owner: «у всех лагает — плавно ценой всего»): the needle and its
  // trail are turned by the Web Animations API (transform only), so a busy main thread can't make them stutter.
  const anims = useRef<Animation[]>([]);
  useImperativeHandle(ref, () => ({
    spin(target, ms, turns) {
      cancelAnimationFrame(frame.current);
      anims.current.forEach((a) => a.cancel());
      const from = angle.current;
      const base = from - (from % 360);
      const to = base + turns * 360 + target;
      const started = performance.now();
      let lastTick = Math.floor(from / TICK_DEG);
      let lastA = from;
      let lastT = started;
      let lastLook = 0;
      const top = (UPGRADE_CURVE.peak * (to - from)) / ms;
      spinning.current = true;
      root.current?.classList.add('is-spinning');
      const turn = UPGRADE_CURVE.frames(from, to, (v) => `rotate(${v}deg)`);
      const opts: KeyframeAnimationOptions = { duration: ms, easing: 'linear', fill: 'forwards' };
      const els = [needle.current, trail.current].filter((e): e is HTMLDivElement | HTMLImageElement => !!e);
      anims.current = els.map((e) => e.animate(turn, opts));
      // The trail fades as the wheel slows (opacity — also on the compositor).
      if (trail.current) anims.current.push(trail.current.animate([{ opacity: 1 }, { opacity: 0.85, offset: 0.4 }, { opacity: 0 }], { duration: ms, easing: 'ease-in', fill: 'forwards' }));
      // The rim's lamps run in step with the wheel and slow down with it: two still layers taking turns (opacity only).
      if (!still()) {
        const flips = Math.round(turns * 5);
        [...(lamps.current?.children ?? [])].forEach((el, k) => {
          const keys: Keyframe[] = [];
          let n = -1;
          for (let i = 0; i <= 300; i++) {
            const f = Math.floor(spinAt(i / 300) * flips);
            if (f !== n) keys.push({ offset: i / 300, opacity: (f + k) % 2 ? 0 : 1, easing: 'step-end' });
            n = f;
          }
          keys.push({ offset: 1, opacity: 0 });
          anims.current.push(el.animate(keys, { duration: ms }));
        });
      }
      return new Promise((resolve) => {
        // The animation's own clock (2026-11-16): a late first compositor frame must not end the spin early.
        const flight = anims.current[0];
        const step = (now: number) => {
          const ct = flight?.currentTime;
          const t = Math.min(1, (typeof ct === 'number' ? ct : now - started) / ms);
          const a = from + (to - from) * spinAt(t);
          const speed = Math.min(1, Math.abs(a - lastA) / Math.max(1, now - lastT) / top);
          lastA = a;
          lastT = now;
          const tick = Math.floor(a / TICK_DEG);
          if (tick !== lastTick) {
            lastTick = tick;
            sfx.pegTick(speed);
            if (speed < 0.25) haptic('tick');
          }
          if (now - lastLook > 66) {
            lastLook = now;
            lookAt(a + dial.current);
          }
          if (t < 1) frame.current = requestAnimationFrame(step);
          else {
            angle.current = to;
            // Pin the end pose in plain style and drop the animations (no fill left running).
            for (const e of els) e.style.transform = `rotate(${to}deg)`;
            anims.current.forEach((x) => x.cancel());
            anims.current = [];
            spinning.current = false;
            root.current?.classList.remove('is-spinning');
            resolve();
          }
        };
        frame.current = requestAnimationFrame(step);
      });
    },
  }));

  // At rest the pointer sits in the middle of the win zone: the zone lies centred at the bottom, so the pointer waits at the
  // bottom; a new chance moves the zone around it. Never while a spin is running or its result is on the wheel.
  useLayoutEffect(() => {
    if (spinning.current || result) return;
    const rest = (chance ?? 0) * 180;
    angle.current = rest;
    for (const e of [needle.current, trail.current]) if (e) e.style.transform = `rotate(${rest}deg)`;
  }, [chance, result]);
  const [lx, ly] = look ?? [0, 1];
  useEffect(() => {
    if (spinning.current || result) return;
    krash.current?.style.setProperty('--lx', String(lx));
    krash.current?.style.setProperty('--ly', String(ly));
  }, [lx, ly, result]);

  const poke = useRef(() => {});
  poke.current = () => {
    if (spinning.current) return;
    sfx.liquid();
    haptic('press');
    if (!still()) krash.current?.animate([{ transform: 'none' }, { transform: 'scale(1.09, 0.84)' }, { transform: 'scale(0.94, 1.09)' }, { transform: 'scale(1.03, 0.97)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  };
  const onPoke = useRef(() => poke.current()).current;

  const style = { '--dial': `${dial.current}deg` } as CSSProperties;
  const say = result === 'win' ? 'Победа' : result === 'lose' ? 'Мимо' : chance === null ? '' : `Шанс ${formatChance(chance)}`;

  return (
    <div className={cx('uw', chance === null && !result && 'is-empty', result && `is-${result}`)} style={style} ref={root}>
      {result === 'win' && <img className="uw__splash" src="/goo/upg/splash.svg" alt="" aria-hidden="true" />}
      <img className="uw__wheel" src="/goo/upg/wheel.svg" width="300" height="300" alt="" aria-hidden="true" draggable={false} />
      <Goo chance={chance} />
      <img className="uw__glass" src="/goo/upg/glass.svg" width="300" height="300" alt="" aria-hidden="true" draggable={false} />
      <span className="uw__lamps" ref={lamps} aria-hidden="true">
        <img src="/goo/upg/lamps-0.svg" alt="" />
        <img src="/goo/upg/lamps-1.svg" alt="" />
      </span>
      <div className="uw__dial" aria-hidden="true">
        <img className="uw__trail" ref={trail} src="/goo/upg/trail.svg" alt="" />
      </div>
      <button type="button" className={cx('uw__core', art && 'has-art', art && tone)} onClick={onCore} disabled={!onCore} aria-label={art ? 'Сменить цель' : idle ?? 'Выбрать цель'}>
        {art && <img key={art} className="uw__art" src={art} alt="" decoding="async" draggable={false} />}
        {result ? (
          <b className="uw__word" aria-hidden="true">
            {result === 'win' ? 'Победа!' : 'Мимо'}
          </b>
        ) : chance === null ? (
          <span className="uw__idle">{idle}</span>
        ) : (
          <>
            <Pct chance={chance} />
            <small className="uw__label" aria-hidden="true">
              {chanceWord(chance)}
            </small>
          </>
        )}
        <span className="visually-hidden" aria-live="polite">
          {say}
          {multiplier !== null ? `, x${multiplier.toFixed(2)}` : ''}
        </span>
      </button>
      <Rider ref={krash} mood={turning ? 'wow' : mood} hat={hat} onPoke={onPoke} />
      <div className="uw__dial" aria-hidden="true">
        <div className="uw__needle" ref={needle}>
          <svg viewBox="0 0 300 300">
            <path d="M143 36 Q150 23 157 36 L175 72 Q180 88 164 90 Q150 93 136 90 Q120 88 125 72 Z" fill="#ff5f63" stroke="#1c0d31" strokeWidth="5" strokeLinejoin="round" />
            <path d="M147 42 L133 72 Q131 78 134 82" fill="none" stroke="#ffaba6" strokeWidth="5" strokeLinecap="round" />
            <path d="M166 84 Q171 79 168 72" fill="none" stroke="#cc2f42" strokeWidth="5" strokeLinecap="round" />
            <circle cx="150" cy="74" r="8" fill="#ffd23f" stroke="#1c0d31" strokeWidth="4" />
            <circle cx="147.500" cy="71.500" r="2.200" fill="#fff" />
          </svg>
        </div>
      </div>
    </div>
  );
});
