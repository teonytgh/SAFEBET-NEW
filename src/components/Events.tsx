import { useEffect, useRef, useState } from 'react';
import { useCatalog } from '../api/queries';
import { EVENT_IDS, EVENT_INFO, SNAP_AT_SECONDS, SNAP_REPLAY_MS, SNAP_VIDEO_SECONDS, eventOn, type EventId } from '../../shared/events';
import { cx } from '../lib/format';
import { timeLeft } from '../lib/halloween';
import { navigate, routeHref, type RouteName } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { useNow } from '../lib/useNow';
import { Icon } from './Icon';

/**
 * The events admins switch on in «Ивенты» (or all at once with «Щелчок»). The FUSE and upgrader events are the look
 * only, so their lines never promise better odds; x2 luck in cases is real and says so.
 */
const LINES: Record<EventId, string> = {
  cases: 'Шанс окупа в кейсах и батлах удвоен',
  fuse: 'FUSE в праздничном режиме',
  upgrade: 'Апгрейдер в праздничном режиме',
  tacos: 'Музыка и дождь из тако',
};

/** Events running right now, with their ends. */
export function useEvents(now: number) {
  const catalog = useCatalog();
  const events = catalog.events;
  return EVENT_IDS.flatMap((id) => (events && eventOn(events[id], now) ? [{ id, endsAt: events[id]! }] : []));
}

/** The banner on a game's page while its event runs. */
export function EventBanner({ id }: { id: EventId }) {
  const now = useNow(1000);
  const ev = useEvents(now).find((e) => e.id === id);
  if (!ev) return null;
  const info = EVENT_INFO[id];
  return (
    <div className={cx('ev-banner', `ev-banner--${id}`)} role="status">
      <img src={info.icon} alt="" />
      <span>
        <b className="ev-banner__title">{info.name}</b>
        <small>{LINES[id]}</small>
      </span>
      <span className="ev-banner__time">
        <Icon name="clock" size={12} /> {timeLeft(ev.endsAt - now)}
      </span>
      <i className="ev-banner__sparks" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </i>
    </div>
  );
}

/** Home: every running event (but the x2 luck, which has its own banner), each leading to its game. */
export function EventsStrip() {
  const now = useNow(1000);
  const running = useEvents(now).filter((e) => e.id !== 'cases');
  if (!running.length) return null;
  return (
    <div className="ev-strip" aria-label="Ивенты">
      {running.map((e) => (
        <a key={e.id} className={cx('ev-chip', `ev-chip--${e.id}`)} href={routeHref(EVENT_INFO[e.id].route as RouteName)}>
          <img src={EVENT_INFO[e.id].icon} alt="" />
          <span>
            <b>{EVENT_INFO[e.id].name}</b>
            <small>{timeLeft(e.endsAt - now)}</small>
          </span>
        </a>
      ))}
    </div>
  );
}

const SEEN_KEY = 'brainrotcrash:snap-seen';
const TACOS_AUTOPLAY = 'brainrotcrash:tacos-autoplay';

function seenSnap(): number {
  try {
    return Number(localStorage.getItem(SEEN_KEY)) || 0;
  } catch {
    return 0;
  }
}

function markSeen(at: number) {
  try {
    localStorage.setItem(SEEN_KEY, String(at));
  } catch {
    // Private mode: it may play again on the next open — no harm.
  }
}

/** Raining Tacos starts its music on the tap that led there (autoplay rules want a tap). */
export function takeTacosAutoplay(): boolean {
  try {
    const on = sessionStorage.getItem(TACOS_AUTOPLAY) === '1';
    sessionStorage.removeItem(TACOS_AUTOPLAY);
    return on;
  } catch {
    return false;
  }
}

/**
 * «Щелчок»: when an admin snaps, every open app (and every one opened in the next minutes) plays the 10-second cutscene
 * once, then shows which events are on and for how long.
 */
export function SnapOverlay() {
  const catalog = useCatalog();
  const snap = catalog.snap ?? null;
  const [playing, setPlaying] = useState<number | null>(null);
  const [stage, setStage] = useState<'loading' | 'video' | 'card'>('loading');
  const video = useRef<HTMLVideoElement>(null);
  const snapped = useRef(false);
  const now = useNow(1000);

  useEffect(() => {
    if (!snap || playing === snap.at) return;
    const t = Date.now();
    if (snap.endsAt <= t || t - snap.at > SNAP_REPLAY_MS || seenSnap() >= snap.at) return;
    markSeen(snap.at);
    snapped.current = false;
    setStage('loading');
    setPlaying(snap.at);
  }, [snap, playing]);

  // The video may be slow or blocked: the card comes anyway.
  useEffect(() => {
    if (playing === null || stage === 'card') return;
    const t = setTimeout(() => setStage((s) => (s === 'loading' ? 'card' : s)), 6000);
    const end = setTimeout(() => setStage('card'), (SNAP_VIDEO_SECONDS + 7) * 1000);
    return () => {
      clearTimeout(t);
      clearTimeout(end);
    };
  }, [playing, stage]);

  if (playing === null || !snap || snap.at !== playing) return null;

  function onTime() {
    const v = video.current;
    if (!v || snapped.current || v.currentTime < SNAP_AT_SECONDS - 0.05) return;
    snapped.current = true;
    sfx.snap();
    sfx.boom();
    haptic('success');
  }

  function close() {
    setPlaying(null);
  }

  function toCard() {
    if (stage === 'card') return;
    setStage('card');
    sfx.bigWin();
  }

  function goTacos() {
    try {
      sessionStorage.setItem(TACOS_AUTOPLAY, '1');
    } catch {
      // The tacos page still has its own play button.
    }
    close();
    navigate('tacos');
  }

  const left = Math.max(0, snap.endsAt - now);
  return (
    <div className={cx('snap', `snap--${stage}`)} role="dialog" aria-modal="true" aria-label="Щелчок — ивенты включены">
      {stage !== 'card' && (
        <>
          <video
            ref={video}
            className="snap__video"
            autoPlay
            muted
            playsInline
            preload="auto"
            poster="/events/snap-poster.webp"
            onPlaying={() => {
              setStage('video');
              // The build-up hum climbs until the fingers snap.
              sfx.charge(SNAP_AT_SECONDS);
            }}
            onTimeUpdate={onTime}
            onEnded={toCard}
            onError={toCard}
          >
            <source src="/events/snap.webm" type="video/webm" />
            <source src="/events/snap.mp4" type="video/mp4" />
          </video>
          {stage === 'loading' && (
            <span className="snap__loading" aria-hidden="true">
              <Icon name="bolt" size={40} />
            </span>
          )}
          <button type="button" className="snap__skip" onClick={toCard}>
            Пропустить <Icon name="chevronRight" size={14} />
          </button>
        </>
      )}
      {stage === 'card' && (
        <div className="snap-card">
          <span className="snap-card__burst" aria-hidden="true" />
          <p className="snap-card__kicker">⚡ Щелчок!</p>
          <h2 className="snap-card__title">Ивенты включены</h2>
          <p className="snap-card__time">
            ещё <b>{timeLeft(left)}</b>
          </p>
          <ul className="snap-card__list">
            {snap.events.map((id, i) => (
              <li key={id} style={{ animationDelay: `${0.15 + i * 0.08}s` }}>
                <img src={EVENT_INFO[id].icon} alt="" />
                <span>
                  <b>{EVENT_INFO[id].name}</b>
                  <small>{LINES[id]}</small>
                </span>
              </li>
            ))}
          </ul>
          <div className="snap-card__actions">
            {snap.events.includes('tacos') && (
              <button type="button" className="btn btn--ghost btn--lg btn--block" onClick={goTacos}>
                🌮 Включить Raining Tacos
              </button>
            )}
            <button type="button" className="btn btn--primary btn--lg btn--block" onClick={close}>
              Играть
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
