import { useQuery } from '@tanstack/react-query';
import { api, errorMessage } from '../api/client';
import { useMe } from '../api/queries';
import { Avatar } from '../components/Avatar';
import { Coin } from '../components/Coin';
import { Glyph } from '../components/Glyph';
import { cx, formatCoins } from '../lib/format';
import { useNow } from '../lib/useNow';
import { openPlayer } from '../store/ui';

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
    <div className="lead-clock" role="timer" aria-label="До конца недели">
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
 * «Лидеры недели» (2026-11-28): a podium for the top three (crown on the first), a clock to Monday 00:00 MSK, the viewer's
 * own place and the rest of the top 50. Turnover of real stakes only — a rating, no prizes.
 */
export function Leaders() {
  const { user } = useMe();
  const q = useQuery({ queryKey: ['leaders'], queryFn: () => api<LeadersData>('/api/leaders'), staleTime: 30_000, refetchInterval: 60_000 });
  const d = q.data;
  const podium = d ? [d.top[1], d.top[0], d.top[2]] : [];
  return (
    <section className="leaders">
      <header className="leaders__head">
        <h1>Лидеры недели</h1>
        <p>по обороту ставок</p>
      </header>
      {!d ? (
        <p className="hint">{q.isError ? errorMessage(q.error) : 'Загружаем…'}</p>
      ) : (
        <>
          <div className="podium">
            {podium.map((l, i) => {
              const place = [2, 1, 3][i]!;
              return (
                <button
                  key={place}
                  type="button"
                  className={cx('podium__col', `podium__col--${place}`)}
                  style={{ ['--i' as string]: i }}
                  disabled={!l?.publicId}
                  onClick={() => l?.publicId && openPlayer(l.publicId)}
                >
                  {l ? (
                    <span className="podium__who">
                      {place === 1 && <span className="podium__crown" aria-hidden="true"><Glyph name="crown" size={30} /></span>}
                      <Face l={l} size={place === 1 ? 72 : 58} />
                      <b>{l.name}</b>
                      <small>
                        <Coin size={13} /> {formatCoins(l.turnover)}
                      </small>
                    </span>
                  ) : (
                    <span className="podium__who podium__who--empty">свободно</span>
                  )}
                  <span className="podium__block">{place}</span>
                </button>
              );
            })}
          </div>
          <p className="leaders__label">До конца недели</p>
          <WeekClock to={d.endsAt} />
          <div className="lead-me">
            <Avatar user={user} size={48} />
            <span>
              <small>Ваше место</small>
              <b>{d.me.place ? `#${d.me.place} · ${formatCoins(d.me.turnover)} B` : d.me.turnover > 0 ? `${formatCoins(d.me.turnover)} B — пока вне топ-50` : 'Сделайте ставку, чтобы попасть в рейтинг'}</b>
            </span>
          </div>
          {d.top.length > 3 && (
            <ol className="lead-list">
              {d.top.slice(3).map((l) => (
                <li key={l.place}>
                  <button type="button" disabled={!l.publicId} onClick={() => l.publicId && openPlayer(l.publicId)}>
                    <span className="lead-list__n">{l.place}</span>
                    <Face l={l} size={40} />
                    <span className="lead-list__name">{l.name}</span>
                    <span className="lead-list__sum">
                      {formatCoins(l.turnover)} <Coin size={14} />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
          {d.top.length === 0 && <p className="hint">На этой неделе ещё никто не играл — стань первым.</p>}
        </>
      )}
    </section>
  );
}
