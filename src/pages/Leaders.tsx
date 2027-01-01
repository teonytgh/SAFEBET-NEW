import { useQuery } from '@tanstack/react-query';
import { api, errorMessage } from '../api/client';
import { useMe } from '../api/queries';
import { Avatar } from '../components/Avatar';
import { Coin } from '../components/Coin';
import { Glyph } from '../components/Glyph';
import { Dock } from '../components/goo/Dock';
import { Krash } from '../components/goo/Krash';
import { useHat } from '../components/goo/hat';
import { cx, formatCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { useNow } from '../lib/useNow';
import { openPlayer } from '../store/ui';
import '../styles/goo/giveaways.css';
import '../styles/goo/leaders.css';

interface Leader {
  place: number;
  name: string;
  publicId: string | null;
  photo: string | null;
  turnover: number;
}

interface LeadersData {
  endsAt: number;
  top: Leader[];
  me: { place: number | null; turnover: number };
}

/** Days / hours / minutes / seconds to the end of the week, ticking on its own (only this block re-renders). */
function WeekClock({ to }: { to: number }) {
  const now = useNow(1000);
  const left = Math.max(0, to - now);
  const parts: [number, string][] = [
    [Math.floor(left / 86_400_000), 'дни'],
    [Math.floor(left / 3_600_000) % 24, 'часы'],
    [Math.floor(left / 60_000) % 60, 'мин'],
    [Math.floor(left / 1000) % 60, 'сек'],
  ];
  return (
    <div className="lstage-clock" role="timer" aria-label="До конца недели">
      {parts.map(([v, l]) => (
        <span key={l}>
          <b>{String(v).padStart(2, '0')}</b>
          <small>{l}</small>
        </span>
      ))}
    </div>
  );
}

function Face({ l, size }: { l: Leader; size: number }) {
  return <Avatar user={{ photoUrl: l.photo, name: l.name, username: null }} size={size} />;
}

/**
 * «Лидеры недели» (2026-11-28, a theatre stage since 2027-01): a podium for the top three (crown on the first), a clock to Monday 00:00 MSK, the viewer's
 * own place and the rest of the top 50. Turnover of real stakes only — a rating, no prizes.
 */
export function Leaders() {
  const { user } = useMe();
  const q = useQuery({ queryKey: ['leaders'], queryFn: () => api<LeadersData>('/api/leaders'), staleTime: 30_000, refetchInterval: 60_000 });
  const d = q.data;
  const hat = useHat();
  const podium = d ? [d.top[1], d.top[0], d.top[2]] : [];
  return (
    <section className="lead" aria-labelledby="lead-title">
      <div className="lstage">
        <img className="lstage__beam" src="/goo/rewards/beam.svg" alt="" width={220} height={300} decoding="async" aria-hidden="true" />
        <span className="lstage__valance" aria-hidden="true" />
        <img className="lstage__drape" src="/goo/rewards/drape.svg" alt="" width={110} height={300} decoding="async" aria-hidden="true" />
        <img className="lstage__drape lstage__drape--r" src="/goo/rewards/drape.svg" alt="" width={110} height={300} decoding="async" aria-hidden="true" />
        <h1 id="lead-title">Лидеры недели</h1>
        <p>по обороту ставок</p>
        <div className="lstage__steps">
          {[2, 1, 3].map((place, i) => {
            const l = podium[i];
            return (
              <button key={place} type="button" className={cx('lstage__place', `is-${place}`)} style={{ ['--d' as string]: `${[140, 260, 40][i]}ms` }} disabled={!l?.publicId} onClick={() => l?.publicId && openPlayer(l.publicId)}>
                {l ? (
                  <span className="lstage__who">
                    <span className="lstage__face">
                      <Glyph name="crown" size={place === 1 ? 44 : 30} />
                      <Face l={l} size={place === 1 ? 78 : 60} />
                    </span>
                    <b>{l.name}</b>
                  </span>
                ) : (
                  <span className="lstage__who is-empty">{d ? 'свободно' : ''}</span>
                )}
                <span className="lstage__block">
                  <i>{place}</i>
                  {l && (
                    <small>
                      {formatCoins(l.turnover)} <Coin size={14} />
                    </small>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {!d ? (
        <p className="show-none">{q.isError ? errorMessage(q.error) : 'Загружаем…'}</p>
      ) : (
        <>
          <div className="lead__clock">
            <span className="lead__krash" aria-hidden="true">
              <Krash pose="peek" mood="idle" hat={hat} />
            </span>
            <b>До конца недели</b>
            <WeekClock to={d.endsAt} />
          </div>
          {d.top.length > 3 && (
            <ol className="rank-list" start={4}>
              {d.top.slice(3).map((l) => (
                <li key={l.place}>
                  <button type="button" className={cx('rank-row', l.place === d.me.place && 'is-me')} disabled={!l.publicId} onClick={() => l.publicId && openPlayer(l.publicId)}>
                    <span className="rank-row__place">{l.place}</span>
                    <Face l={l} size={40} />
                    <span className="rank-row__who">
                      <b>{l.name}</b>
                    </span>
                    <span className="g-price">
                      {formatCoins(l.turnover)} <Coin size={16} />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
          {d.top.length === 0 && <p className="show-none">На этой неделе ещё никто не играл — стань первым.</p>}
          <Dock>
            <div className="lead-me">
              <Avatar user={user} size={46} />
              <span>
                <small>Твоё место</small>
                <b>{d.me.place ? `${d.me.place}-е · ${formatCoins(d.me.turnover)} B` : d.me.turnover > 0 ? `${formatCoins(d.me.turnover)} B — пока вне топ-50` : 'Сделай ставку — попадёшь в рейтинг'}</b>
              </span>
              <a className="btn btn--primary" href={routeHref('games')}>
                Играть
              </a>
            </div>
          </Dock>
        </>
      )}
    </section>
  );
}
