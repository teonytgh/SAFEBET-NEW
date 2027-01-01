import { useEffect, useRef, useState, type ReactNode } from 'react';
import { msToReach, multiplierAt } from '../../shared/crash';
import sheet from '../lib/crash-sky.json';
import { Krash, type KrashMood } from './goo/Krash';
import { useHat } from './goo/hat';

export type CrashPhase = 'betting' | 'flying' | 'crashed';

interface Props {
  phase: CrashPhase;
  /** The flight's start on this device's clock. */
  flightStart: number;
  crashPoint: number | null;
  /** Called on every frame of the flight with the multiplier (the engine sound). */
  onFrame?: (m: number) => void;
  /** My auto cash-out: a board stands at that height in the sky. */
  auto?: number | null;
  /** Крашик in the cockpit cheers once my bet is out. */
  cheer?: boolean;
  children?: ReactNode;
}

type Sprite = keyof typeof sheet.boxes;
const BOX = sheet.boxes as unknown as Record<Sprite, [number, number, number, number]>;

/** The height flown after t seconds, in px of the sky: slow off the pad, then faster and faster. */
const altitude = (t: number) => 46 * t + 5 * t * t;
/** The sky's colour by height: dusk over the park → night → deep space. Flat, mixed between the stops. */
const SKY: [number, number, number, number][] = [
  [0, 0x5f, 0x36, 0xa8], [500, 0x4b, 0x28, 0x8c], [1300, 0x32, 0x1a, 0x6c], [2400, 0x22, 0x10, 0x52], [4200, 0x1a, 0x0b, 0x3c], [6500, 0x35, 0x11, 0x50], [9500, 0x17, 0x12, 0x52], [13000, 0x3c, 0x10, 0x44], [18000, 0x1a, 0x0b, 0x35],
];
const LIME = '#a4ee2c';
const INK = '#1c0d31';

interface Thing { alt: number; x: number; id: Sprite; s: number; f: number }
/** What floats by, the same every flight: clouds and birds low down, then the moon, satellites, planets, galaxies. */
const THINGS: Thing[] = (() => {
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out: Thing[] = [
    { alt: 120, x: 0.1, id: 'cloudB', s: 0.9, f: 0.8 },
    { alt: 205, x: 0.9, id: 'cloudA', s: 0.8, f: 0.8 },
  ];
  const bands: [number, number, Sprite[]][] = [
    [300, 1000, ['balloon', 'cloudA', 'bird', 'cloudB']],
    [1000, 2100, ['moon', 'cloudB', 'bird', 'balloon', 'sat']],
    [2100, 4600, ['ring', 'rock', 'donut', 'sat', 'planet', 'comet', 'ufo']],
    [4600, 17600, ['galaxy', 'planet', 'rock', 'comet', 'donut', 'ufo', 'ring', 'sat']],
  ];
  let side = 0;
  for (const [from, to, ids] of bands) {
    let i = 0;
    for (let alt = from; alt < to; alt += 120 + rnd() * 110) {
      side = 1 - side;
      out.push({ alt, x: side ? 0.02 + rnd() * 0.2 : 0.78 + rnd() * 0.2, id: ids[i++ % ids.length]!, s: 0.75 + rnd() * 0.4, f: 0.55 + rnd() * 0.3 });
    }
  }
  return out;
})();
const STARS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 0.618034) % 1, y: (i * 0.754877) % 1, r: 1 + (i % 4) * 0.6, big: i % 7 === 0 }));
/** Boards standing exactly where the rocket passes these multipliers. */
const MARKS = [1.5, 2, 3, 5, 10, 20, 50];
const LEVELS = [1.5, 2, 5, 10, 25];
const levelOf = (m: number) => LEVELS.filter((l) => m >= l).length;
const PUFF_EVERY = 0.075;
const PUFF_LIFE = 1.5;

/**
 * The shared round's stage, the park's rocket ride (2027-01): Крашик sits in the porthole on the launch pad while five lamps
 * count the seconds; then the sky runs down past him — clouds, the moon, planets — with a goo trail behind, and the blast is a
 * cartoon «БАМ!» from which he floats down on a parachute. Everything that moves per frame is written straight to the DOM (digits, two
 * transforms) or to one canvas: no React render per frame.
 */
export function CrashStage({ phase, flightStart, crashPoint, onFrame, auto = null, cheer = false, children }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLImageElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const live = useRef({ phase, flightStart, crashPoint, onFrame, auto });
  live.current = { phase, flightStart, crashPoint, onFrame, auto };
  const [level, setLevel] = useState(0);
  const [up, setUp] = useState(false);
  const hat = useHat();

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    const ctx = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !root || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lite = document.documentElement.hasAttribute('data-lite');
    const dpr = lite ? 1 : Math.min(2, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    /** Sprite scale, the rocket's box and where the pad's deck is. */
    let k = 1;
    let rw = 110;
    let deck = 0;
    let room = 50;
    const art = document.createElement('canvas');
    let artReady = false;
    const img = new Image();
    const bake = () => {
      if (!img.complete || !img.naturalWidth) return;
      const q = k * dpr;
      art.width = Math.ceil(sheet.w * q);
      art.height = Math.ceil(sheet.h * q);
      art.getContext('2d')!.drawImage(img, 0, 0, art.width, art.height);
      artReady = true;
      dirty = true;
    };
    let dirty = true;
    const resize = () => {
      const rect = root.getBoundingClientRect();
      w = root.clientWidth || rect.width;
      h = root.clientHeight || rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const before = k;
      k = Math.max(0.66, Math.min(1.1, h / 430));
      rw = Math.round(Math.min(w * 0.3, h * 0.3, 150));
      const pad = padRef.current;
      if (pad) pad.style.width = `${Math.round(1100 * k)}px`;
      deck = h - 64 * k;
      // The nozzle ends its climb on the screen here; from then on the sky moves instead.
      room = Math.max(20, deck - (h * 0.545 + rw * 0.52));
      if (flyRef.current) {
        flyRef.current.style.width = `${rw}px`;
        flyRef.current.style.setProperty('--bw', `${Math.round(rw * 0.36)}px`);
      }
      if (before !== k || !artReady) bake();
      dirty = true;
    };
    resize();
    img.onload = bake;
    img.src = '/goo/games1/sky.svg';
    const observer = new ResizeObserver(resize);
    observer.observe(root);

    const cells = [...(numRef.current?.querySelectorAll<HTMLElement>('i') ?? [])];
    const shown = cells.map((c) => c.textContent ?? '');
    const write = (v: number, decimals: number) => {
      const [int = '0', dec = ''] = v.toFixed(decimals).split('.');
      const next = [int[int.length - 3] ?? '', int[int.length - 2] ?? '', int[int.length - 1]!, dec[0] ?? '', dec[1] ?? ''];
      for (let i = 0; i < 5; i++) if (shown[i] !== next[i] && cells[i]) cells[i]!.textContent = shown[i] = next[i]!;
    };

    /** Where the nozzle is after t seconds: [x, y, tilt°, camera]. */
    const pose = (t: number): [number, number, number, number] => {
      if (t <= 0) return [w / 2, deck, 0, 0];
      const alt = altitude(t) * k;
      const rise = room * (1 - Math.exp(-alt / (room * 1.3)));
      const grip = Math.min(1, t / 3);
      const shake = t < 1.1 ? Math.sin(t * 70) * 1.6 : 0;
      return [w / 2 + Math.sin(t * 0.85) * grip * Math.min(26, w * 0.05) + shake, deck - rise, grip * (5 + Math.cos(t * 0.85) * 7), alt - rise];
    };

    const sprite = (id: Sprite, x: number, y: number, s: number) => {
      const [sx, sy, sw, sh] = BOX[id];
      const q = k * dpr;
      const dw = sw * s * k;
      const dh = sh * s * k;
      ctx.drawImage(art, sx * q, sy * q, sw * q, sh * q, x - dw / 2, y - dh / 2, dw, dh);
    };

    const paint = (t: number, cam: number, y: number) => {
      const up = cam / k;
      let i = 1;
      while (i < SKY.length - 1 && SKY[i]![0] < up) i++;
      const a = SKY[i - 1]!;
      const b = SKY[i]!;
      const m = Math.min(1, Math.max(0, (up - a[0]) / (b[0] - a[0])));
      ctx.fillStyle = `rgb(${Math.round(a[1] + (b[1] - a[1]) * m)},${Math.round(a[2] + (b[2] - a[2]) * m)},${Math.round(a[3] + (b[3] - a[3]) * m)})`;
      ctx.fillRect(0, 0, w, h);
      // two flat discs of light around the rocket
      const cy = Math.min(h * 0.62, y - rw * 0.6);
      ctx.fillStyle = 'rgba(255,255,255,0.055)';
      ctx.beginPath();
      ctx.arc(w / 2, cy, h * 0.62, 0, 6.2832);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(w / 2, cy, h * 0.4, 0, 6.2832);
      ctx.fill();
      // stars
      ctx.fillStyle = '#fff';
      ctx.globalAlpha = Math.min(0.95, 0.35 + up / 2600);
      ctx.beginPath();
      for (const s of STARS) {
        const sx = s.x * w;
        const sy = ((s.y * h + cam * 0.22 * (0.6 + s.r * 0.3)) % (h + 20)) - 10;
        if (s.big) {
          const q = 6 * k + 2;
          ctx.moveTo(sx, sy - q); ctx.lineTo(sx + q * 0.28, sy - q * 0.28); ctx.lineTo(sx + q, sy); ctx.lineTo(sx + q * 0.28, sy + q * 0.28); ctx.lineTo(sx, sy + q); ctx.lineTo(sx - q * 0.28, sy + q * 0.28); ctx.lineTo(sx - q, sy); ctx.lineTo(sx - q * 0.28, sy - q * 0.28);
        } else ctx.rect(sx, sy, s.r, s.r);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
      if (artReady) {
        for (const s of THINGS) {
          const dy = (s.alt * k - cam) * s.f;
          if (dy > h || dy < -h) continue;
          sprite(s.id, s.x * w, h * 0.5 - dy, s.s);
        }
        const board = (v: number, left: boolean, mine: boolean) => {
          const at = altitude(msToReach(v) / 1000) * k;
          const by = y - rw * 0.55 - (at - (cam + (deck - y)));
          if (by < -60 || by > h + 60) return;
          const bx = left ? w * 0.17 : w * 0.84;
          sprite('cloudB', bx, by + 24 * k, 0.95);
          sprite('sign', bx, by, mine ? 0.95 : 0.8);
          ctx.fillStyle = INK;
          ctx.textAlign = 'center';
          ctx.font = `400 ${Math.round((mine ? 15 : 20) * k)}px "Dela Gothic One", sans-serif`;
          if (mine) {
            ctx.font = `800 ${Math.round(12 * k)}px "Rubik Variable", sans-serif`;
            ctx.fillText('АВТО', bx, by - 7 * k);
            ctx.font = `400 ${Math.round(16 * k)}px "Dela Gothic One", sans-serif`;
            ctx.fillText(`x${v.toFixed(2)}`, bx, by + 9 * k);
          } else ctx.fillText(`x${v}`, bx, by + 1 * k);
        };
        for (const v of MARKS) board(v, true, false);
        if (live.current.auto) board(live.current.auto, false, true);
      }
      if (t <= 0 || still) return;
      // speed lines
      if (!lite && t > 1) {
        ctx.strokeStyle = `rgba(255,255,255,${Math.min(0.34, 0.06 + t * 0.014)})`;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let j = 0; j < 9; j++) {
          const len = 16 + Math.min(70, t * 4) * (0.6 + (j % 3) * 0.3);
          const lx = ((j * 0.381966 + 0.07) % 1) * w;
          const ly = ((j * 197 + cam * (1.5 + (j % 3) * 0.25)) % (h + 200)) - 100;
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx, ly + len);
        }
        ctx.stroke();
      }
      // the goo trail: round puffs, one ink rim around the lot
      const every = lite ? PUFF_EVERY * 2.2 : PUFF_EVERY;
      const puffs: [number, number, number, number][] = [];
      for (let n = Math.max(0, Math.ceil((t - PUFF_LIFE) / every)); n * every < t; n++) {
        const te = n * every;
        const age = t - te;
        const [nx, ny, , c0] = pose(te);
        const j = (((n * 7919) % 97) / 97 - 0.5) * 2;
        const wide = te < 1.3 ? (1.3 - te) * 74 * k : 0;
        const px = nx + j * (9 + age * 13) * k + j * wide * Math.min(1, age * 1.6);
        const py = ny + (cam - c0) + age * 46 * k + 4;
        const r = (7 + 13 * Math.min(1, age * 2.6)) * k * (age > 0.95 ? Math.max(0, (PUFF_LIFE - age) / 0.55) : 1);
        if (r > 0.6 && py < h + 30) puffs.push([px, py, r, age]);
      }
      const disc = (grow: number, from: number, to: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (const [px, py, r, age] of puffs) {
          if (age < from || age >= to) continue;
          const q = Math.max(0.1, r + grow);
          ctx.moveTo(px + q, py);
          ctx.arc(px, py, q, 0, 6.2832);
        }
        ctx.fill();
      };
      disc(3.2, 0, 9, INK);
      disc(0, 0.3, 9, LIME);
      disc(0, 0.14, 0.3, '#ff9a3d');
      disc(0, 0, 0.14, '#ffd23f');
      ctx.fillStyle = '#ddff8c';
      ctx.beginPath();
      for (const [px, py, r, age] of puffs) {
        if (age < 0.3 || r < 7) continue;
        ctx.moveTo(px - r * 0.1, py - r * 0.35);
        ctx.arc(px - r * 0.35, py - r * 0.35, r * 0.26, 0, 6.2832);
      }
      ctx.fill();
    };

    let frame = 0;
    let odd = 0;
    let lit = -1;
    let lv = 0;
    let lastPh: CrashPhase | null = null;
    let lastTf = '';
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const L = live.current;
      const now = Date.now();
      // The countdown ends on this clock: fly at once instead of waiting for the server's next answer.
      const ph: CrashPhase = L.phase === 'betting' && now >= L.flightStart ? 'flying' : L.phase;
      if (ph !== lastPh) {
        lastPh = ph;
        root.dataset.ph = ph;
        setUp(ph !== 'betting');
        dirty = true;
        if (labelRef.current) labelRef.current.textContent = ph === 'betting' ? 'Старт через' : ph === 'flying' ? 'В полёте' : 'Взорвалась';
      }
      const m = ph === 'flying' ? multiplierAt(now - L.flightStart) : ph === 'crashed' ? L.crashPoint ?? 1 : 1;
      const left = Math.max(0, (L.flightStart - now) / 1000);
      if (ph === 'betting') write(left, 1);
      else write(m, 2);
      const lamps = ph === 'betting' ? Math.max(0, 5 - Math.ceil(left / 2)) : 5;
      if (lamps !== lit) root.dataset.lit = String((lit = lamps));
      const nextLv = ph === 'betting' ? 0 : levelOf(m);
      if (nextLv !== lv) {
        lv = nextLv;
        root.dataset.lv = String(lv);
        setLevel(lv);
      }
      if (ph === 'flying') L.onFrame?.(m);
      const t = ph === 'betting' ? 0 : still ? 0 : msToReach(Math.max(1, m)) / 1000;
      // Nothing moves between flights: one picture is enough. Weak phones redraw the sky every other frame.
      if (ph !== 'flying' && !dirty && lastTf) return;
      const [x, y, tilt, cam] = pose(t);
      const tf = `translate3d(${(x - rw / 2).toFixed(1)}px,${(y - rw * 1.089).toFixed(1)}px,0)`;
      if (tf !== lastTf && flyRef.current) flyRef.current.style.transform = lastTf = tf;
      if (tiltRef.current) tiltRef.current.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
      if (padRef.current) {
        const gone = cam > h;
        padRef.current.style.visibility = gone ? 'hidden' : 'visible';
        if (!gone) padRef.current.style.transform = `translate3d(-50%,${cam.toFixed(1)}px,0)`;
      }
      if (lite && ph === 'flying' && odd++ % 2) return;
      paint(ph === 'crashed' ? 0 : t, cam, y);
      dirty = false;
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  const mood: KrashMood = cheer ? 'win' : !up ? 'idle' : level >= 3 ? 'wow' : level >= 1 ? 'sly' : 'wow';
  return (
    <div className="cr-stage" ref={rootRef} data-ph={phase} data-lv="0" data-lit="0">
      <canvas ref={canvasRef} className="cr-sky" aria-hidden="true" />
      <img ref={padRef} className="cr-pad" src="/goo/games1/pad.svg" alt="" decoding="async" />
      <div className="cr-fly" ref={flyRef} aria-hidden="true">
        {phase === 'crashed' ? (
          <>
            <span className="cr-bang">
              <img src="/goo/games1/bang.svg" alt="" />
              <b>БАМ!</b>
            </span>
            <span className="cr-chute">
              <img src="/goo/games1/chute.svg" alt="" />
              <Krash pose="stand" mood={cheer ? 'win' : 'sad'} hat={hat} />
            </span>
          </>
        ) : (
          <div className="cr-rocket" ref={tiltRef}>
            <span className="cr-flame"><i /><i /></span>
            <span className="cr-port"><Krash pose="stand" mood={mood} hat={false} /></span>
            <img src="/goo/games1/rocket.svg" alt="" />
          </div>
        )}
      </div>
      <div className="cr-read">
        <span className="cr-read__label" ref={labelRef}>{phase === 'betting' ? 'Старт через' : phase === 'flying' ? 'В полёте' : 'Взорвалась'}</span>
        <span className="cr-num" ref={numRef}>
          <small className="cr-num__x">x</small>
          <i /><i /><i>1</i><em>.</em><i>0</i><i>0</i>
          <small className="cr-num__s">с</small>
        </span>
        <span className="cr-lamps" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      </div>
      {children}
    </div>
  );
}
