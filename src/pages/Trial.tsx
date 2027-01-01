/**
 * «Испытание» (2026-11-09): the world the ritual's participants land in — the owner's «открытый мир, как Небо Meowl».
 * A camera follows you over a world bigger than the screen; walk with the joystick (or tap a spot), an arrow points to
 * the nearest closed chest, walking onto a chest opens it. Everybody in the ritual walks the same world (positions shared
 * about once a second). The payout was rolled and credited when the circle closed — the chests only show it.
 * Movement runs in one rAF loop writing transforms straight to the DOM (no React render per frame).
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { api } from '../api/client';
import { useCatalog } from '../api/queries';
import { Coin } from '../components/Coin';
import { Krash } from '../components/goo/Krash';
import { TRIAL_WORLD, type ChestContent, type TrialView } from '../../shared/ritual';
import { cx, formatCoins, formatCountdown } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { bgMusic } from '../lib/bgMusic';
import { haptic } from '../lib/telegram';
import { Countdown } from '../lib/useNow';
import { GUARDIANS } from './Ritual';
import '../styles/ritual.css';
import '../styles/goo/ritual.css';

const SPEED = 380; // world units a second
const REACH = 70;
/** How many world units the screen shows across. */
const VIEW = 420;
const DECOR = ['pine', 'rock', 'pine', 'oak-autumn', 'rock', 'pine', 'pine', 'oak'];
const GUARD_SPOTS = [
  { x: 160, y: 160 },
  { x: 1440, y: 160 },
  { x: 160, y: 1440 },
  { x: 1440, y: 1440 },
];

function seeded(id: number) {
  let s = id * 9301 + 49297;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

const pct = (v: number) => `${(v / TRIAL_WORLD) * 100}%`;
const clamp = (v: number) => Math.max(20, Math.min(TRIAL_WORLD - 20, v));

function ChestArt({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 64 56" className="tchest__svg" aria-hidden="true">
      <rect x="6" y="24" width="52" height="28" rx="4" className="tchest__body" />
      <rect x="6" y="24" width="52" height="6" className="tchest__band" />
      <g className={cx('tchest__lid', open && 'is-open')}>
        <path d="M6 24 Q6 8 32 8 Q58 8 58 24 Z" className="tchest__top" />
        <rect x="28" y="18" width="8" height="10" rx="2" className="tchest__lock" />
      </g>
    </svg>
  );
}

export function Trial({ id }: { id: string }) {
  const catalog = useCatalog();
  const qc = useQueryClient();
  const key = useMemo(() => ['trial', id], [id]);
  const { data: t } = useQuery({ queryKey: key, queryFn: () => api<TrialView>(`/api/ritual/trial/${id}`), refetchInterval: 1000 });
  const [intro, setIntro] = useState(true);

  const view = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const meEl = useRef<HTMLSpanElement>(null);
  const arrow = useRef<HTMLSpanElement>(null);
  const pos = useRef<{ x: number; y: number } | null>(null);
  const stick = useRef({ x: 0, y: 0 });
  const target = useRef<{ x: number; y: number } | null>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const stickBase = useRef<{ x: number; y: number; id: number } | null>(null);
  const opening = useRef(new Set<number>());
  const lastSent = useRef(0);
  const latest = useRef<TrialView | undefined>(t);
  latest.current = t;
  const shownResult = useRef(false);

  const decor = useMemo(() => {
    const rnd = seeded(Number(id) || 1);
    return Array.from({ length: 46 }, (_, i) => ({ src: `/sky/${DECOR[i % DECOR.length]}.webp`, x: 40 + rnd() * (TRIAL_WORLD - 80), y: 40 + rnd() * (TRIAL_WORLD - 80), s: 0.7 + rnd() * 0.7 }));
  }, [id]);

  async function openChest(i: number) {
    if (opening.current.has(i)) return;
    opening.current.add(i);
    sfx.coin();
    haptic('success');
    const next = await api<TrialView>(`/api/ritual/trial/${id}/open`, { body: { chest: i } }).catch(() => null);
    if (next) qc.setQueryData(key, next);
  }

  // The movement loop: joystick or a tapped target → position → camera, avatar, arrow; chests open on contact.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const tv = latest.current;
      if (tv && !pos.current) pos.current = { x: tv.me.x, y: tv.me.y };
      const p = pos.current;
      const over = !!tv?.result;
      if (p && tv) {
        let vx = stick.current.x;
        let vy = stick.current.y;
        if (!vx && !vy && target.current) {
          const dx = target.current.x - p.x;
          const dy = target.current.y - p.y;
          const d = Math.hypot(dx, dy);
          if (d < 6) target.current = null;
          else {
            vx = dx / d;
            vy = dy / d;
          }
        }
        if ((vx || vy) && !over) {
          p.x = clamp(p.x + vx * SPEED * dt);
          p.y = clamp(p.y + vy * SPEED * dt);
          if (now - lastSent.current > 600) {
            lastSent.current = now;
            void api(`/api/ritual/trial/${id}/move`, { body: { x: Math.round(p.x), y: Math.round(p.y) } }).catch(() => null);
          }
          tv.chests.forEach((c, i) => {
            if (!c.opened && Math.hypot(c.x - p.x, c.y - p.y) <= REACH) void openChest(i);
          });
        }
        const vw = view.current?.clientWidth ?? 360;
        const vh = view.current?.clientHeight ?? 360;
        const scale = vw / VIEW;
        if (world.current) {
          world.current.style.width = `${TRIAL_WORLD * scale}px`;
          world.current.style.height = `${TRIAL_WORLD * scale}px`;
          world.current.style.transform = `translate3d(${vw / 2 - p.x * scale}px, ${vh / 2 - p.y * scale}px, 0)`;
        }
        if (meEl.current) {
          meEl.current.style.left = pct(p.x);
          meEl.current.style.top = pct(p.y);
        }
        // The arrow around you points at the nearest closed chest.
        const closed = tv.chests.filter((c) => !c.opened);
        if (arrow.current) {
          if (closed.length && !over) {
            const n = closed.reduce((a, b) => (Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b));
            const ang = Math.atan2(n.y - p.y, n.x - p.x);
            arrow.current.style.opacity = '1';
            arrow.current.style.transform = `rotate(${ang}rad) translateX(54px)`;
          } else arrow.current.style.opacity = '0';
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // The trial's own creepy loop; the app's background music keeps quiet meanwhile.
  useEffect(() => {
    bgMusic.hold(true, 'trial');
    const loop = sfx.creep();
    return () => {
      loop.stop();
      bgMusic.hold(false, 'trial');
    };
  }, []);

  useEffect(() => {
    const tm = setTimeout(() => setIntro(false), 5000);
    return () => clearTimeout(tm);
  }, []);

  useEffect(() => {
    if (!t?.result || shownResult.current) return;
    shownResult.current = true;
    if (t.result.mult >= 1) {
      sfx.bigWin();
      haptic('success');
    } else {
      sfx.lose();
      haptic('error');
    }
  }, [t?.result]);

  // Joystick: drag from its base; the knob follows the finger within the ring.
  const RADIUS = 46;
  function stickDown(e: ReactPointerEvent<HTMLDivElement>) {
    e.stopPropagation();
    const box = e.currentTarget.getBoundingClientRect();
    stickBase.current = { x: box.left + box.width / 2, y: box.top + box.height / 2, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
    target.current = null;
    setIntro(false);
    stickMove(e);
  }
  function stickMove(e: ReactPointerEvent<HTMLDivElement>) {
    const b = stickBase.current;
    if (!b || b.id !== e.pointerId) return;
    let dx = e.clientX - b.x;
    let dy = e.clientY - b.y;
    const d = Math.hypot(dx, dy);
    if (d > RADIUS) {
      dx = (dx / d) * RADIUS;
      dy = (dy / d) * RADIUS;
    }
    stick.current = d < 6 ? { x: 0, y: 0 } : { x: dx / RADIUS, y: dy / RADIUS };
    if (knob.current) knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  function stickUp() {
    stickBase.current = null;
    stick.current = { x: 0, y: 0 };
    if (knob.current) knob.current.style.transform = 'translate(0, 0)';
  }
  function tapWorld(e: ReactPointerEvent<HTMLDivElement>) {
    const p = pos.current;
    if (!p || !view.current) return;
    const box = view.current.getBoundingClientRect();
    const scale = box.width / VIEW;
    target.current = { x: clamp(p.x + (e.clientX - box.left - box.width / 2) / scale), y: clamp(p.y + (e.clientY - box.top - box.height / 2) / scale) };
    setIntro(false);
  }

  if (!t) return <div className="trial tri"><p className="rcard__muted">Открываем испытание…</p></div>;
  const opened = t.chests.filter((c) => c.opened).length;
  const total = t.chests.length;

  const content = (c: ChestContent | null) => {
    if (!c) return null;
    if (c.kind === 'brainrot') {
      const b = catalog.byId.get(c.brainrotId);
      return b ? (
        <span className="tchest__loot">
          <img src={b.image} alt="" />
          <b>{b.name}</b>
        </span>
      ) : null;
    }
    if (c.kind === 'coins')
      return (
        <span className="tchest__loot">
          <b>
            {c.coins > 0 ? (
              <>
                <Coin size={12} /> {formatCoins(c.coins)}
              </>
            ) : (
              'пусто'
            )}
          </b>
        </span>
      );
    return (
      <span className="tchest__loot tchest__loot--mult">
        <b>x{String(c.mult).replace('.', ',')}</b>
      </span>
    );
  };

  const stake = catalog.byId.get(t.stake.brainrotId);

  return (
    <div className="trial tri">
      <div className="tview" ref={view} onPointerDown={tapWorld} role="application" aria-label="Мир испытания">
        <div className="tworld" ref={world}>
          <svg className="tworld__runes" viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="22" />
            <polygon points="100,80 118,111 82,111" />
            <polygon points="100,120 82,89 118,89" />
          </svg>
          {decor.map((d, i) => (
            <img key={i} className="tworld__decor" src={d.src} alt="" style={{ left: pct(d.x), top: pct(d.y), transform: `translate(-50%, -80%) scale(${d.s})` }} />
          ))}
          {GUARDIANS.map((g, i) => {
            const b = catalog.byId.get(g);
            return b ? (
              <span key={g} className="tguard" style={{ left: pct(GUARD_SPOTS[i]!.x), top: pct(GUARD_SPOTS[i]!.y) }}>
                <img src={b.image} alt="" />
                <small>Хранитель</small>
              </span>
            ) : null;
          })}
          {t.chests.map((c, i) => (
            <span key={i} className={cx('tchest', c.opened && 'is-open')} style={{ left: pct(c.x), top: pct(c.y) }}>
              <ChestArt open={c.opened} />
              {c.opened && content(c.content)}
            </span>
          ))}
          {t.players
            .filter((p) => !p.me)
            .map((p, i) => (
              <span key={i} className="tplayer" style={{ left: pct(p.x), top: pct(p.y) }}>
                {p.photo ? <img src={p.photo} alt="" /> : <i>{p.name.slice(0, 1)}</i>}
                <small>{p.name}</small>
              </span>
            ))}
          <span className="tplayer is-me" ref={meEl}>
            <span className="tplayer__arrow" ref={arrow} aria-hidden="true" />
            <img src="/brainrots/sammyni-fatini.webp" alt="" />
            <small>Ты</small>
          </span>
        </div>

        <div className="tdark" aria-hidden="true" />
        <div className="thud">
          <span>
            Сундуки <b>{opened}/{total}</b>
          </span>
          <span className="thud__timer">{t.result ? 'Готово' : <Countdown to={t.endsAt} format={formatCountdown} />}</span>
        </div>

        {!t.result && (
          <div className="tstick" onPointerDown={stickDown} onPointerMove={stickMove} onPointerUp={stickUp} onPointerCancel={stickUp} aria-label="Джойстик">
            <span className="tstick__knob" ref={knob} />
          </div>
        )}

        {intro && !t.result && (
          <div className="tintro" onPointerDown={() => setIntro(false)}>
            <b>Испытание началось…</b>
            <span>Тут темно. Веди джойстиком (или тапни) — стрелка ведёт к ближайшему сундуку. Собери все {total}: в каждом кусок твоего лута.</span>
          </div>
        )}

        {t.result && (
          <div className={cx('tresult', t.result.mult >= 1 ? 'is-win' : 'is-lose')} onPointerDown={(e) => e.stopPropagation()}>
            <Krash pose="face" mood={t.result.mult >= 1 ? 'win' : 'sad'} />
            <b>{t.result.mult >= 1 ? 'Ты выбрался с лутом!' : 'Ты выбрался…'}</b>
            <span>
              x{String(t.result.mult).replace('.', ',')} · {formatCoins(t.result.payout)} B за {stake?.name ?? 'брейнрота'} ({formatCoins(t.stake.value)} B)
            </span>
            <a className="btn btn--primary btn--block" href={routeHref('profile')}>
              В инвентарь
            </a>
          </div>
        )}
      </div>
      <p className="tri-note">Награда решена и уже зачислена, когда закрылся круг — сундуки её показывают. Не успел за время — всё откроется само.</p>
    </div>
  );
}
