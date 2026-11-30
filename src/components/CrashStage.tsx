import { useEffect, useRef, useState } from 'react';
import { cx } from '../lib/format';
import { multiplierAt } from '../../shared/crash';

export type CrashPhase = 'betting' | 'flying' | 'crashed';

interface Props {
  phase: CrashPhase;
  /** The flight's start on this device's clock. */
  flightStart: number;
  crashPoint: number | null;
  /** Called on every frame of the flight with the multiplier (the engine sound). */
  onFrame?: (m: number) => void;
}

/**
 * The shared round's stage (2026-11-05, the owner: «улучши дизайн ракетки»): a launch pad with the countdown, then the
 * rocket climbing a curve while the multiplier grows, then the blast. Everything that moves per frame is written
 * straight to the DOM (text and a transform) — no React render per frame — and the stars are one canvas.
 */
export function CrashStage({ phase, flightStart, crashPoint, onFrame }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rocketRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const unitRef = useRef<HTMLElement>(null);
  const speedRef = useRef(0.15);
  const live = useRef({ phase, flightStart, crashPoint, onFrame });
  live.current = { phase, flightStart, crashPoint, onFrame };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    // z follows the bucket (i % 3), so speed and look match the bucket a star is drawn in.
    const stars = Array.from({ length: 60 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: 0.35 + (i % 3) * 0.3 }));
    let w = 0;
    let h = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    let frame = 0;
    let last = performance.now();
    let lastText = '';
    let lastTf = '';
    let idleFrame = 0;
    const draw = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const L = live.current;
      const now = Date.now();
      // The countdown ends on this clock: fly at once instead of waiting for the server's next answer.
      const ph: CrashPhase = L.phase === 'betting' && now >= L.flightStart ? 'flying' : L.phase;
      if (rootRef.current && rootRef.current.dataset.ph !== ph) {
        rootRef.current.dataset.ph = ph;
        rootRef.current.classList.toggle('stage--flying', ph === 'flying');
        rootRef.current.classList.toggle('stage--betting', ph === 'betting');
        if (labelRef.current) labelRef.current.textContent = ph === 'betting' ? 'Старт через' : ph === 'flying' ? 'В полёте' : 'Взорвалась';
        if (unitRef.current) unitRef.current.textContent = ph === 'betting' ? 'с' : 'x';
      }
      let m = 1;
      if (ph === 'flying') m = multiplierAt(now - L.flightStart);
      else if (L.phase === 'crashed' && L.crashPoint) m = L.crashPoint;
      speedRef.current = ph === 'flying' ? 0.6 + Math.log(m) * 1.6 : 0.12;
      // Readouts: written only when they change.
      const text = ph === 'betting' ? `${Math.max(0, (L.flightStart - now) / 1000).toFixed(1)}` : m.toFixed(2);
      if (text !== lastText && valueRef.current) valueRef.current.textContent = lastText = text;
      // The rocket rides a curve from the pad (bottom-left) towards the top-right: x10 ≈ the end of it.
      const p = ph === 'betting' ? 0 : Math.min(1, Math.log(Math.max(1, m)) / Math.log(10));
      const tf = `translate(${(p * 0.56 * w).toFixed(1)}px, ${(-Math.pow(p, 1.35) * 0.5 * h).toFixed(1)}px) rotate(${(35 + p * 10).toFixed(2)}deg)`;
      // Written only when it moved (on the pad it never does).
      if (tf !== lastTf && rocketRef.current) rocketRef.current.style.transform = lastTf = tf;
      if (ph === 'flying') L.onFrame?.(m);
      // Stars streak with the speed; between flights they drift slowly, so every other frame is enough.
      if (ph !== 'flying' && ++idleFrame % 2) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const speed = reduceMotion ? 0 : speedRef.current;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      // Three depth buckets, one path and one stroke each (was one stroke per star).
      for (let bucket = 0; bucket < 3; bucket++) {
        ctx.beginPath();
        for (let i = bucket; i < stars.length; i += 3) {
          const s = stars[i]!;
          s.x -= speed * s.z * dt * 0.45;
          s.y += speed * s.z * dt * 0.45;
          if (s.x < -0.05) s.x += 1.1;
          if (s.y > 1.05) s.y -= 1.1;
          const len = 1 + speed * s.z * 14;
          const x = s.x * w;
          const y = s.y * h;
          ctx.moveTo(x, y);
          ctx.lineTo(x + len * 0.7, y - len * 0.7);
        }
        ctx.strokeStyle = `rgba(214, 226, 255, ${0.35 + bucket * 0.25})`;
        ctx.lineWidth = 0.8 + bucket * 0.6;
        ctx.stroke();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div className={cx('stage', 'stage2', `stage--${phase}`)} ref={rootRef}>
      <canvas ref={canvasRef} className="stage__stars" aria-hidden="true" />
      <svg className="stage2__curve" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M6 56 Q 40 52 68 4" />
      </svg>
      <div className="stage2__pad" aria-hidden="true" />
      <div className="stage2__rocket" ref={rocketRef} aria-hidden="true">
        {phase === 'crashed' ? <Boom /> : <LottieRocket flying={phase === 'flying'} />}
      </div>
      <div className="stage__readout stage2__readout">
        <span className="stage__label" ref={labelRef}>
          {phase === 'betting' ? 'Старт через' : phase === 'flying' ? 'В полёте' : 'Взорвалась'}
        </span>
        <span className="stage__mult">
          <span ref={valueRef}>{phase === 'crashed' && crashPoint ? crashPoint.toFixed(2) : phase === 'betting' ? '10.0' : '1.00'}</span>
          <small ref={unitRef}>{phase === 'betting' ? 'с' : 'x'}</small>
        </span>
      </div>
    </div>
  );
}

/**
 * The rocket (2026-11-28, the owner: «в игре ракетке поставь эту анимированную ракетку json» — his Telegram animated
 * sticker, public/crash/rocket.json, 512², 180 frames at 60 fps). lottie-web's light canvas player is loaded only here
 * (its own chunk); it plays while the rocket flies and rests on frame 0 on the pad. Until it is in (or with reduced
 * motion / «Облегчённые эффекты» — then it stays still) the old SVG rocket stands in.
 */
function LottieRocket({ flying }: { flying: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const anim = useRef<{ play(): void; goToAndStop(v: number, f: boolean): void; destroy(): void } | null>(null);
  const [ready, setReady] = useState(false);
  const still = typeof window !== 'undefined' && (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-lite'));
  useEffect(() => {
    let dead = false;
    void import('lottie-web/build/player/lottie_light_canvas').then(({ default: lottie }) => {
      if (dead || !box.current) return;
      const a = lottie.loadAnimation({
        container: box.current,
        renderer: 'canvas',
        loop: true,
        autoplay: false,
        path: '/crash/rocket.json',
        rendererSettings: { clearCanvas: true, preserveAspectRatio: 'xMidYMid meet' },
      });
      // The owner (2026-11-30): «побольше… ускорь 1.5х».
      a.setSpeed(1.5);
      a.addEventListener('DOMLoaded', () => !dead && setReady(true));
      anim.current = a;
    });
    return () => {
      dead = true;
      anim.current?.destroy();
      anim.current = null;
    };
  }, []);
  useEffect(() => {
    const a = anim.current;
    if (!a || !ready) return;
    if (flying && !still) a.play();
    else a.goToAndStop(0, true);
  }, [flying, ready, still]);
  return (
    <>
      {!ready && <Rocket />}
      <div className={cx('stage2__lottie', ready && 'is-ready')} ref={box} />
    </>
  );
}

/** The old SVG rocket — now only the stand-in while the animated one loads. */
function Rocket() {
  return (
    <>
      {/* The flame is its own HTML layer, flickered by a CSS transform on the compositor. */}
      <div className="stage2__flame">
        <svg viewBox="0 0 120 150" width="100%" height="100%">
          <defs>
            <linearGradient id="r2-flame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fffbe0" />
              <stop offset="0.3" stopColor="#ffd23f" />
              <stop offset="0.7" stopColor="#ff6a2b" />
              <stop offset="1" stopColor="#ff3b2b" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M44 104c0 20 8 32 16 44 8-12 16-24 16-44z" fill="url(#r2-flame)" />
          <path d="M52 104c0 11 4 19 8 26 4-7 8-15 8-26z" fill="#fffef3" opacity="0.9" />
        </svg>
      </div>
    <svg className="stage2__body" viewBox="0 0 120 150" width="100%" height="100%">
      <defs>
        <linearGradient id="r2-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#aeb8cf" />
          <stop offset="0.38" stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#dfe5f2" />
          <stop offset="1" stopColor="#8390ab" />
        </linearGradient>
        <linearGradient id="r2-nose" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b3122a" />
          <stop offset="0.45" stopColor="#ff4a5d" />
          <stop offset="1" stopColor="#9c0f22" />
        </linearGradient>
        <radialGradient id="r2-glass" cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#b8d4ff" />
          <stop offset="0.6" stopColor="#3b6fe0" />
          <stop offset="1" stopColor="#14275e" />
        </radialGradient>
      </defs>
      <path d="M38 70L16 104l8 7 18-13z" fill="#d61f33" />
      <path d="M82 70l22 34-8 7-18-13z" fill="#d61f33" />
      <path d="M20 103l6 5" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <path d="M100 103l-6 5" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <path d="M60 4c21 18 27 46 22 86H38C33 50 39 22 60 4z" fill="url(#r2-body)" />
      <path d="M60 4c11 10 18 22 20.7 36H39.3C42 26 49 14 60 4z" fill="url(#r2-nose)" />
      <path d="M39 40h42" stroke="#7a0b18" strokeWidth="2" opacity="0.5" />
      <rect x="40" y="78" width="40" height="5" rx="1" fill="#2d5be8" />
      <circle cx="60" cy="58" r="12" fill="url(#r2-glass)" stroke="#e9eef9" strokeWidth="4" />
      <circle cx="56" cy="54" r="3.4" fill="#fff" opacity="0.75" />
      <path d="M58 72v14" stroke="#c8d0e2" strokeWidth="2" />
      <rect x="45" y="90" width="30" height="10" rx="3" fill="#5d687f" />
      <rect x="49" y="100" width="22" height="5" rx="2" fill="#3e475a" />
      <path d="M50 12c-6 10-9 24-9 40" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
    </svg>
    </>
  );
}

function Boom() {
  const rays = Array.from({ length: 12 }, (_, i) => i);
  return (
    <svg className="stage__boom" viewBox="0 0 200 200" aria-hidden="true">
      <circle className="boom__wave" cx="100" cy="100" r="40" fill="none" stroke="#ffd36b" strokeWidth="6" />
      <g className="boom__rays">
        {rays.map((i) => (
          <path key={i} d="M100 100 L94 30 L100 14 L106 30 Z" fill={i % 2 ? '#ff5a2b' : '#ffc531'} transform={`rotate(${i * 30} 100 100)`} />
        ))}
      </g>
      <circle className="boom__core" cx="100" cy="100" r="30" fill="#fff3c4" />
    </svg>
  );
}
