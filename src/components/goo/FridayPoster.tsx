import { useCatalog } from '../../api/queries';
import { formatCoins, plural } from '../../lib/format';
import { routeHref } from '../../lib/router';
import { Countdown } from '../../lib/useNow';
import { openSheet } from '../../store/ui';
import { Coin } from '../Coin';
import '../../styles/goo/friday.css';

export const seasonClock = (ms: number) => {
  const d = Math.floor(ms / 86_400_000);
  const two = (n: number) => String(n).padStart(2, '0');
  const hms = `${two(Math.floor(ms / 3_600_000) % 24)}:${two(Math.floor(ms / 60_000) % 60)}:${two(Math.floor(ms / 1000) % 60)}`;
  return d ? `${d} ${plural(d, 'день', 'дня', 'дней')} ${hms}` : hms;
};
const dayName = (ms: number) => new Date(ms).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });

/**
 * «Чёрная пятница» as a torn-off night poster: what it gives, when it ends, the two things to do. `short` (the bonus page)
 * shows only a running one.
 */
export function FridayPoster({ active, next, percent, cap, mult, used, short }: { active: [number, number] | null; next: [number, number] | null; percent: number; cap: number; mult: number; used?: boolean; short?: boolean }) {
  const catalog = useCatalog();
  if (!active && (short || !next)) return null;
  const blackCase = catalog.caseById.get('black-friday');
  return (
    <section className={active ? 'fri is-live' : 'fri'} aria-label="Чёрная пятница">
      <div className="fri__top">
        <h2 className="fri__title">Чёрная пятница</h2>
        <span className="fri__clock">
          {active ? (
            <>
              <small>ещё</small> <Countdown to={active[1]} format={seasonClock} />
            </>
          ) : (
            next && dayName(next[0])
          )}
        </span>
      </div>
      <ul className="fri__gives">
        <li>
          <b>+{percent}%</b>
          <span>
            к первому пополнению за пятницу, до {formatCoins(cap)} <Coin size={13} />
            {active && used && <em>уже получено</em>}
          </span>
        </li>
        <li>
          <b>×{mult}</b>
          <span>снежинок за все ставки</span>
        </li>
        <li>
          <b className="fri__case">{blackCase ? <img src={blackCase.image} alt="" width={40} height={40} loading="lazy" decoding="async" /> : '★'}</b>
          <span>Чёрный кейс — только в пятницу</span>
        </li>
      </ul>
      {active && (
        <div className="fri__go">
          <button type="button" className="btn btn--gold" onClick={() => openSheet('deposit')}>
            {used ? 'Пополнить' : `Пополнить с +${percent}%`}
          </button>
          {blackCase && (
            <a className="btn btn--ghost" href={routeHref('case', 'black-friday')}>
              Чёрный кейс
            </a>
          )}
        </div>
      )}
    </section>
  );
}
