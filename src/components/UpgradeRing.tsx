import { useEffect, useRef } from 'react';
import { cx, formatChance } from '../lib/format';
import { sfx } from '../lib/sound';

const SIZE = 280;
const C = SIZE / 2;
const R = 100;
const CIRC = 2 * Math.PI * R;
const TICKS = Array.from({ length: 72 }, (_, i) => i);
const TICK_DEG = 360 / 24;

interface Props {
  chance: number | null;
  rotation: number;
  spinMs: number;
  spinning: boolean;
  result: 'win' | 'lose' | null;
}

export function UpgradeRing({ chance, rotation, spinMs, spinning, result }: Props) {
  const pointer = useRef<SVGGElement>(null);

  // Clicks every 15° the pointer passes while it spins.
  useEffect(() => {
    if (!spinning) return;
    let frame = 0;
    let last = -1;
    const loop = () => {
      const el = pointer.current;
      if (el) {
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        const deg = (Math.atan2(m.b, m.a) * 180) / Math.PI + 360;
        const bucket = Math.floor(deg / TICK_DEG) % 24;
        if (bucket !== last) {
          if (last !== -1) sfx.tick();
          last = bucket;
        }
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [spinning]);

  return (
    <div className={cx('ring', result && `ring--${result}`, spinning && 'ring--spinning')}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="ring-bezel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--blue)' }} />
            <stop offset="0.5" stopColor="#e6e9f5" />
            <stop offset="1" style={{ stopColor: 'var(--red)' }} />
          </linearGradient>
          <radialGradient id="ring-core" cx="0.5" cy="0.4" r="0.6">
            <stop offset="0" stopColor="#1f2742" />
            <stop offset="1" stopColor="#090d1a" />
          </radialGradient>
        </defs>

        <circle cx={C} cy={C} r={133} fill="none" stroke="url(#ring-bezel)" strokeWidth="3" opacity="0.9" />
        {TICKS.map((i) => {
          const a = (i / TICKS.length) * 2 * Math.PI;
          const inner = i % 6 === 0 ? 117 : 122;
          return (
            <line
              key={i}
              x1={C + Math.sin(a) * inner}
              y1={C - Math.cos(a) * inner}
              x2={C + Math.sin(a) * 126}
              y2={C - Math.cos(a) * 126}
              style={{ stroke: 'var(--line-strong)' }}
              strokeWidth={i % 6 === 0 ? 2 : 1}
            />
          );
        })}

        <circle cx={C} cy={C} r={R} fill="none" strokeWidth="30" className={chance === null ? 'ring__track' : 'ring__lose'} />
        {chance !== null && (
          <circle
            cx={C}
            cy={C}
            r={R}
            fill="none"
            strokeWidth="30"
            className="ring__win"
            strokeDasharray={`${chance * CIRC} ${CIRC}`}
            transform={`rotate(-90 ${C} ${C})`}
          />
        )}
        <circle cx={C} cy={C} r={84} fill="url(#ring-core)" stroke="rgba(255,255,255,0.06)" />

        <g
          ref={pointer}
          className="ring__pointer"
          style={{
            transform: `rotate(${rotation}deg)`,
            transformOrigin: `${C}px ${C}px`,
            transformBox: 'view-box',
            transition: spinning ? `transform ${spinMs}ms var(--ease-spin)` : 'none',
          }}
        >
          <rect x={C - 2.5} y={C - 120} width="5" height="46" rx="2.5" fill="#fff" />
          <path d={`M${C} ${C - 121} L${C - 8} ${C - 134} L${C + 8} ${C - 134} Z`} style={{ fill: 'var(--gold)' }} />
        </g>
      </svg>
      <div className="ring__center">
        <span className="ring__chance">{chance === null ? '—' : formatChance(chance)}</span>
        <span className="ring__label">шанс</span>
      </div>
    </div>
  );
}
