/**
 * «Испытание» (2026-11-09): the world the ritual's participants land in — the owner's «открытый мир, как Небо Meowl».
 * Tap to walk; reach a chest to open it. Everybody in the ritual walks the same world (positions shared every second).
 * The payout was rolled and credited when the circle closed — the chests only show it (said on the page).
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { api } from '../api/client';
import { useCatalog } from '../api/queries';
import { Coin } from '../components/Coin';
import { TRIAL_WORLD, type ChestContent, type TrialView } from '../../shared/ritual';
import { cx, formatCoins, formatCountdown } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { Countdown } from '../lib/useNow';
import { GUARDIANS } from './Ritual';
import '../styles/ritual.css';

const SPEED = 420; // world units a second
const REACH = 80;
const DECOR = ['pine', 'oak', 'rock', 'pine', 'oak-autumn', 'rock', 'pine', 'oak'];

function seeded(id: number) {
  let s = id * 9301 + 49297;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

const pct = (v: number) => `${(v / TRIAL_WORLD) * 100}%`;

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
  const key = ['trial', id];
  const { data: t } = useQuery({ queryKey: key, queryFn: () => api<TrialView>(`/api/ritual/trial/${id}`), refetchInterval: 1000 });
  const [pos, setPos] = useState<{ x: number; y: number; ms: number } | null>(null);
  const walk = useRef<number | null>(null);
  const shownResult = useRef(false);
  const opening = useRef(new Set<number>());

  const decor = useMemo(() => {
    const rnd = seeded(Number(id) || 1);
    return Array.from({ length: 14 }, (_, i) => ({ src: `/sky/${DECOR[i % DECOR.length]}.webp`, x: 40 + rnd() * 920, y: 40 + rnd() * 920, s: 0.7 + rnd() * 0.6 }));
  }, [id]);

  useEffect(() => () => void (walk.current && clearTimeout(walk.current)), []);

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

  if (!t) return <div className="page trial"><p className="rcard__muted">Открываем испытание…</p></div>;
  const me = pos ?? { x: t.me.x, y: t.me.y, ms: 0 };
  const over = !!t.result;

  async function openChest(i: number) {
    if (opening.current.has(i)) return;
    opening.current.add(i);
    const next = await api<TrialView>(`/api/ritual/trial/${id}/open`, { body: { chest: i } }).catch(() => null);
    if (next) qc.setQueryData(key, next);
    sfx.coin();
    haptic('success');
  }

  function tap(e: PointerEvent<HTMLDivElement>) {
    if (over) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - box.left) / box.width) * TRIAL_WORLD);
    const y = Math.round(((e.clientY - box.top) / box.height) * TRIAL_WORLD);
    const ms = Math.round((Math.hypot(x - me.x, y - me.y) / SPEED) * 1000);
    setPos({ x, y, ms });
    void api<TrialView>(`/api/ritual/trial/${id}/move`, { body: { x, y } }).catch(() => null);
    if (walk.current) clearTimeout(walk.current);
    walk.current = window.setTimeout(() => {
      t!.chests.forEach((c, i) => {
        if (!c.opened && Math.hypot(c.x - x, c.y - y) <= REACH) void openChest(i);
      });
    }, ms);
  }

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
    if (c.kind === 'coins') return <span className="tchest__loot">{c.coins > 0 ? <b><Coin size={12} /> {formatCoins(c.coins)}</b> : <b>пусто</b>}</span>;
    return <span className="tchest__loot tchest__loot--mult"><b>x{String(c.mult).replace('.', ',')}</b></span>;
  };

  const stake = catalog.byId.get(t.stake.brainrotId);
  const guardSpots = [
    { x: 90, y: 90 },
    { x: 910, y: 90 },
    { x: 90, y: 910 },
    { x: 910, y: 910 },
  ];

  return (
    <div className="page trial">
      <header className="trial__head">
        <h1>Испытание</h1>
        <span className="trial__timer">
          {over ? 'Готово' : <Countdown to={t.endsAt} format={formatCountdown} />}
        </span>
      </header>
      <p className="rcard__muted">
        Тапай по миру, чтобы идти. Дойди до сундуков — в них твой лут. {stake ? `Твой брейнрот: ${stake.name} (${formatCoins(t.stake.value)} B).` : ''} Награда уже
        решена и зачислена, сундуки её показывают.
      </p>

      <div className="tworld" onPointerDown={tap} role="application" aria-label="Мир испытания: тапни, чтобы идти">
        <svg className="tworld__runes" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="40" />
          <polygon points="100,62 133,119 67,119" />
          <polygon points="100,138 67,81 133,81" />
        </svg>
        {decor.map((d, i) => (
          <img key={i} className="tworld__decor" src={d.src} alt="" style={{ left: pct(d.x), top: pct(d.y), transform: `translate(-50%, -80%) scale(${d.s})` }} />
        ))}
        {GUARDIANS.map((g, i) => {
          const b = catalog.byId.get(g);
          return b ? (
            <span key={g} className="tguard" style={{ left: pct(guardSpots[i]!.x), top: pct(guardSpots[i]!.y) }}>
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
            <span key={i} className="tplayer" style={{ left: pct(p.x), top: pct(p.y) } as CSSProperties}>
              {p.photo ? <img src={p.photo} alt="" /> : <i>{p.name.slice(0, 1)}</i>}
              <small>{p.name}</small>
            </span>
          ))}
        <span className="tplayer is-me" style={{ left: pct(me.x), top: pct(me.y), transitionDuration: `${me.ms}ms` }}>
          <img src="/brainrots/sammyni-fatini.webp" alt="" />
          <small>Ты</small>
        </span>
      </div>

      {t.result && (
        <section className={cx('tresult', t.result.mult >= 1 ? 'is-win' : 'is-lose')}>
          <b>{t.result.mult >= 1 ? 'Окуп!' : 'Часть вернулась'}</b>
          <span>
            x{String(t.result.mult).replace('.', ',')} · {formatCoins(t.result.payout)} B за {formatCoins(t.stake.value)} B
          </span>
          <a className="btn btn--primary btn--block" href={routeHref('profile')}>
            В инвентарь
          </a>
        </section>
      )}
    </div>
  );
}
