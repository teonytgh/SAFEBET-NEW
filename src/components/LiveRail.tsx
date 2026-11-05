import { useQuery } from '@tanstack/react-query';
import { MutMark } from './MutMark';
import { useState } from 'react';
import { api } from '../api/client';
import { useCatalog } from '../api/queries';
import { liveDropsQuery } from '../lib/liveDrops';
import { cx, formatCoins } from '../lib/format';
import { TIER_LABEL, tierOf } from '../lib/tier';
import { openPlayer } from '../store/ui';
import { Coin } from './Coin';
import { atName, useWhois } from '../lib/whois';

/** Dearer than this tier counts as «🔥». */
const HOT = new Set(['epic', 'legendary', 'secret']);

/**
 * «Сталь» on a PC: the live drops as a column on the left of every page (the reference site's layout) — how many players
 * have the app open right now, «Все / 🔥», and the newest real drops, each a row with the brainrot, its name and price.
 * The same feed as LIVE on the home page (pushed over the socket); the online number is the hub's real count.
 */
export function LiveRail() {
  const catalog = useCatalog();
  const { data } = useQuery(liveDropsQuery);
  const online = useQuery({ queryKey: ['online'], queryFn: () => api<{ players: number | null }>('/api/online'), staleTime: 30_000, refetchInterval: 60_000 });
  const [hot, setHot] = useState(false);
  const who = useWhois((data ?? []).map((d) => d.player.publicId));
  const rows = (data ?? []).flatMap((d) => {
    const b = catalog.byId.get(d.brainrotId);
    return b && (!hot || HOT.has(tierOf(b.price))) ? [{ d, b }] : [];
  });
  return (
    <aside className="lrail" aria-label="Дропы игроков в реальном времени">
      <div className="lrail__head">
        <span className="lrail__online" title="Игроков с открытым приложением">
          <i aria-hidden="true" />
          {online.data?.players != null ? formatCoins(online.data.players) : '—'}
          <small>онлайн</small>
        </span>
        <span className="lrail__tabs" role="tablist">
          <button type="button" role="tab" aria-selected={!hot} className={cx(!hot && 'is-on')} onClick={() => setHot(false)}>
            Все
          </button>
          <button type="button" role="tab" aria-selected={hot} className={cx(hot && 'is-on')} onClick={() => setHot(true)} aria-label="Дорогие дропы">
            🔥
          </button>
        </span>
      </div>
      <ul className="lrail__list">
        {rows.map(({ d, b }) => (
          <li key={d.id} className={cx('lrail__row', `tier-${tierOf(b.price)}`)}>
            <button type="button" onClick={() => openPlayer(d.player.publicId)} aria-label={`${b.name} — ${d.player.name}. Открыть профиль`}>
              <span className="mut-host">
                <img src={b.image} alt="" loading="lazy" decoding="async" />
                <MutMark b={b} />
              </span>
              <span className="lrail__text">
                <span className="lrail__name">{b.name}</span>
                <span className="lrail__meta">
                  {atName(who[d.player.publicId]) ?? TIER_LABEL[tierOf(b.price)]} · <Coin size={11} /> {formatCoins(b.price)}
                </span>
              </span>
            </button>
          </li>
        ))}
        {!rows.length && <li className="lrail__empty">{hot ? 'Дорогих дропов пока нет' : 'Здесь появятся дропы игроков'}</li>}
      </ul>
    </aside>
  );
}
