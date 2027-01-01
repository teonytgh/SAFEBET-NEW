import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useCatalog } from '../api/queries';
import { LIVE_KEEP, liveDropsQuery, type LiveDrop } from '../lib/liveDrops';
import { cx, formatCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { tierOf } from '../lib/tier';
import { openPlayer } from '../store/ui';
import { atName, useWhois } from '../lib/whois';
import { Coin } from './Coin';
import { Glyph } from './Glyph';
import { Krash } from './goo/Krash';
import '../styles/goo/home-blocks.css';

/** New drops slide in no faster than this, so the strip reads as a steady stream. */
const STEP_MS = 1000;
/** A burst (a battle, a busy minute) is shown as its newest few rather than a minute of catching up. */
const MAX_QUEUE = 6;

/**
 * «LIVE» drops of all players as capsules on a conveyor belt: the newest falls onto the belt's left end and pushes the
 * rest right. A capsule shows the drop in its rarity colour and the player's photo (or initials); a tap opens the player.
 */
export function LiveDrops() {
  const catalog = useCatalog();
  const { data } = useQuery(liveDropsQuery);
  const [shown, setShown] = useState<LiveDrop[]>([]);
  const [fresh, setFresh] = useState<number | null>(null);
  const shownRef = useRef<LiveDrop[]>([]);
  const queue = useRef<LiveDrop[]>([]);

  // The first list appears at once; later ones only add what is newer, oldest first, to the queue.
  useEffect(() => {
    if (!data?.length) return;
    if (!shownRef.current.length) {
      shownRef.current = data;
      setShown(data);
      return;
    }
    const top = Math.max(shownRef.current[0]?.id ?? 0, queue.current[queue.current.length - 1]?.id ?? 0);
    const newer = data.filter((d) => d.id > top).sort((a, b) => a.id - b.id);
    queue.current = [...queue.current, ...newer].slice(-MAX_QUEUE);
  }, [data]);

  useEffect(() => {
    const t = setInterval(() => {
      if (document.hidden) return;
      const next = queue.current.shift();
      if (!next) return;
      shownRef.current = [next, ...shownRef.current].slice(0, LIVE_KEEP);
      setShown(shownRef.current);
      setFresh(next.id);
    }, STEP_MS);
    return () => clearInterval(t);
  }, []);

  const who = useWhois(shown.flatMap((d) => (d.player.publicId ? [d.player.publicId] : [])));
  const tiles = shown.flatMap((d) => {
    const b = catalog.byId.get(d.brainrotId);
    return b ? [{ d, b }] : [];
  });

  if (!tiles.length)
    return (
      <div className="belt belt--empty">
        <span className="belt__nap" aria-hidden="true">
          <Krash pose="face" mood="sleep" />
        </span>
        <p>
          <b>Лента дремлет</b>
          Открой кейс — твой дроп поедет первым
        </p>
      </div>
    );

  return (
    <div className="belt">
      <div className="belt__run" role="list" aria-label="Последние дропы игроков" aria-live="polite">
        {tiles.map(({ d, b }) => {
          const nick = atName(who[d.player.publicId ?? '']);
          return (
            <button
              key={d.id}
              type="button"
              role="listitem"
              className={cx('cap', `tier-${tierOf(b.price)}`, d.id === fresh && 'is-new')}
              onClick={() => openPlayer(d.player.publicId)}
              aria-label={`${b.name} — ${d.player.name}. Открыть профиль`}
            >
              <span className="cap__dome">
                <img className="cap__art" src={b.image} alt="" loading="lazy" decoding="async" draggable={false} />
              </span>
              <span className="cap__cup">
                <span className="cap__name">{nick || b.name}</span>
                <b>{formatCoins(b.price)}</b>
              </span>
              <PlayerDot player={d.player} className="cap__who" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** «Топ дроп дня»: the dearest real drop of the last 24 h on a pedestal; an empty one is an invitation. */
export function TopDrop() {
  const { topDrop, byId } = useCatalog();
  const b = topDrop ? byId.get(topDrop.brainrotId) : undefined;
  const who = useWhois(topDrop?.playerId ? [topDrop.playerId] : []);
  if (!topDrop || !b)
    return (
      <a className="podium podium--empty" href={routeHref('upgrader')}>
        <span className="podium__kicker">Топ дроп дня</span>
        <span className="podium__art" aria-hidden="true">
          <Glyph name="crown" size={58} />
        </span>
        <span className="podium__block">
          <b>Место свободно</b>
          <small>Займи первым</small>
        </span>
      </a>
    );
  const nick = atName(who[topDrop.playerId ?? '']);
  return (
    <button
      key={`${topDrop.brainrotId}-${topDrop.at}`}
      type="button"
      className={cx('podium', `tier-${tierOf(b.price)}`)}
      onClick={() => openPlayer(topDrop.playerId)}
      aria-label={`Топ дроп дня: ${b.name} у ${topDrop.player}. Открыть профиль`}
    >
      <span className="podium__kicker">Топ дроп дня</span>
      <span className="podium__art" aria-hidden="true">
        <img src={b.image} alt="" decoding="async" />
        <span className="podium__crown">
          <Glyph name="crown" size={34} />
        </span>
      </span>
      <span className="podium__block">
        <b>{b.name}</b>
        <span className="podium__price">
          <Coin size={17} /> {formatCoins(b.price)}
        </span>
        <span className="podium__who">
          <PlayerDot player={{ publicId: topDrop.playerId, name: topDrop.player, photo: topDrop.photo ?? null }} className="podium__dot" />
          <span>{nick || topDrop.player}</span>
        </span>
      </span>
    </button>
  );
}

/** The player's Telegram photo, or their initials on a colour of their own. */
export function PlayerDot({ player, className = 'cap__who' }: { player: LiveDrop['player']; className?: string }) {
  const [broken, setBroken] = useState(false);
  const initials =
    player.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => [...w][0]!.toUpperCase())
      .join('') || '?';
  let h = 0;
  for (const ch of player.publicId ?? player.name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return (
    <span className={className} style={{ '--who-hue': h } as CSSProperties} aria-hidden="true">
      {player.photo && !broken ? <img src={player.photo} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} /> : initials}
    </span>
  );
}
