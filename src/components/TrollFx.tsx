import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { useMe } from '../api/queries';
import type { TrollEvent } from '../../shared/troll';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import '../styles/troll.css';

/** How long each prank holds the screen (ms) before the next one in the queue plays. */
const LENGTH: Record<TrollEvent['kind'], number> = { text: 6000, cursor: 6500, boo: 2600, flip: 4200, shake: 2200, spin: 1600, rain: 5200, sleep: 5200, tiny: 1800 };

/** The app's root: whole-page pranks (flip, shake, spin, tiny) move it, by transform only. */
const appRoot = () => document.getElementById('root');

function moveRoot(kind: TrollEvent['kind']) {
  const el = appRoot();
  if (!el || !el.animate) return;
  const o: KeyframeAnimationOptions = { duration: LENGTH[kind], easing: 'ease-in-out' };
  if (kind === 'flip') el.animate([{ transform: 'none' }, { transform: 'rotate(180deg)', offset: 0.12 }, { transform: 'rotate(180deg)', offset: 0.88 }, { transform: 'none' }], o);
  if (kind === 'spin') el.animate([{ transform: 'none' }, { transform: 'rotate(360deg)' }], { duration: LENGTH.spin, easing: 'cubic-bezier(.6,0,.3,1)' });
  if (kind === 'tiny')
    el.animate([{ transform: 'none' }, { transform: 'scale(.55)', offset: 0.35 }, { transform: 'scale(.55)', offset: 0.6 }, { transform: 'scale(1.06)', offset: 0.85 }, { transform: 'none' }], { duration: LENGTH.tiny, easing: 'ease-in-out' });
  if (kind === 'shake') {
    const k: Keyframe[] = [];
    for (let i = 0; i <= 22; i++) k.push({ transform: i === 0 || i === 22 ? 'none' : `translate(${((i * 37) % 21) - 10}px, ${((i * 53) % 17) - 8}px) rotate(${((i * 29) % 5) - 2}deg)` });
    el.animate(k, { duration: LENGTH.shake, easing: 'linear' });
  }
}

/**
 * «Троллинг» (2026-11-12): plays the pranks an admin sent — only for a player who allowed them (Настройки). The
 * overlays never take a tap (pointer-events: none) and the fake cursor never clicks: it is a picture that wanders.
 * Each prank carries a small «🤡 тебя троллит <admin>» tag, so a streamer always knows it's a joke.
 */
export function TrollFx() {
  const me = useMe();
  const allowed = me.user.trollOk === true;
  const { data } = useQuery({
    queryKey: ['troll'],
    queryFn: () => api<{ events: TrollEvent[] }>('/api/troll'),
    enabled: allowed,
    // The live socket pings 'troll' at once; this is the fallback without it.
    refetchInterval: allowed ? 20_000 : false,
    staleTime: 0,
  });
  const queue = useRef<TrollEvent[]>([]);
  const seen = useRef(new Set<number>());
  const [cur, setCur] = useState<TrollEvent | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // In the top layer (like the toasts): above an open sheet or the case opening too.
  useEffect(() => {
    const el = box.current;
    if (!el || typeof el.showPopover !== 'function') return;
    if (!el.hasAttribute('popover')) el.setAttribute('popover', 'manual');
    if (el.matches(':popover-open')) el.hidePopover();
    el.showPopover();
  }, [cur]);

  useEffect(() => {
    for (const e of data?.events ?? []) if (!seen.current.has(e.id)) {
      seen.current.add(e.id);
      queue.current.push(e);
    }
    if (!cur && queue.current.length) setCur(queue.current.shift()!);
  }, [data, cur]);

  useEffect(() => {
    if (!cur) return;
    moveRoot(cur.kind);
    if (cur.kind === 'boo') {
      sfx.boom();
      setTimeout(() => sfx.catMeow(), 120);
      haptic('land');
    } else if (cur.kind === 'shake') haptic('land');
    else sfx.announce();
    const t = setTimeout(() => setCur(queue.current.shift() ?? null), LENGTH[cur.kind] + 250);
    return () => clearTimeout(t);
  }, [cur]);

  if (!allowed || !cur) return null;
  return (
    <div ref={box} className={`troll troll--${cur.kind}`} aria-live="polite" key={cur.id}>
      {cur.kind === 'text' && <div className="troll__text">{cur.text}</div>}
      {cur.kind === 'boo' && (
        <div className="troll__boo">
          <img src="/meowl/body.webp" alt="" />
          <b>БУ!</b>
        </div>
      )}
      {cur.kind === 'cursor' && <GhostCursor />}
      {cur.kind === 'rain' && (
        <div className="troll__rain">
          {Array.from({ length: 18 }, (_, i) => (
            <img key={i} src="/sky/meowl-face.webp" alt="" style={{ left: `${(i * 53) % 100}%`, animationDelay: `${(i * 0.27) % 2.6}s`, width: `${36 + ((i * 17) % 40)}px` }} />
          ))}
        </div>
      )}
      {cur.kind === 'sleep' && (
        <div className="troll__sleep">
          <span className="troll__zzz">Zzz…</span>
          <b>{cur.text || 'Спокойной ночи 🌙'}</b>
        </div>
      )}
      <span className="troll__tag">🤡 тебя троллит {cur.from}</span>
    </div>
  );
}

/** A second mouse that wanders over the page and «clicks» at nothing: a picture with ripples, it never clicks. */
function GhostCursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el?.animate) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const pts: Keyframe[] = [];
    for (let i = 0; i <= 8; i++) {
      const x = i === 0 ? w * 0.9 : ((Math.sin(i * 2.3) + 1) / 2) * (w - 60) + 10;
      const y = i === 0 ? h * 0.9 : ((Math.cos(i * 1.7) + 1) / 2) * (h - 80) + 20;
      pts.push({ transform: `translate(${x}px, ${y}px)` });
    }
    const a = el.animate(pts, { duration: LENGTH.cursor - 300, easing: 'ease-in-out', fill: 'forwards' });
    return () => a.cancel();
  }, []);
  return (
    <div ref={ref} className="troll__cursor">
      <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true">
        <path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      <span className="troll__ripple" />
    </div>
  );
}
