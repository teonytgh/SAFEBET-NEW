import { useCatalog } from '../api/queries';
import { formatCoins, plural } from '../lib/format';
import { routeHref } from '../lib/router';
import { Countdown } from '../lib/useNow';
import { bfNext } from '../lib/winter';
import { openSheet } from '../store/ui';

const hms = (ms: number) => {
  const d = Math.floor(ms / 86_400_000);
  const h = String(Math.floor(ms / 3_600_000) % 24).padStart(2, '0');
  const m = String(Math.floor(ms / 60_000) % 60).padStart(2, '0');
  const s = String(Math.floor(ms / 1000) % 60).padStart(2, '0');
  return d ? `${d} ${plural(d, 'день', 'дня', 'дней')} ${h}:${m}:${s}` : `${h}:${m}:${s}`;
};

/**
 * Home's season banners (2026-11-28): the Black Friday strip while one runs, and the «Новый год» card — the ❄ balance and
 * the way to the calendar, the streak and the shop — from three days before the season until it ends.
 */
export function WinterBanner({ bf, snow }: { bf: [number, number] | null; snow: number }) {
  const { winter: w, stage } = useCatalog();
  if (!w) return null;
  const now = Date.now();
  const soon = now < w.start;
  const showSeason = now < w.end && (stage === 'test' || now >= w.start - 3 * 86_400_000);
  const next = bfNext(w, now);
  return (
    <>
      {bf && (
        <section className="bf-strip" aria-label="Чёрная пятница">
          <span className="bf-strip__tag">BLACK FRIDAY</span>
          <span className="bf-strip__text">
            <b>+{w.bf.depositPercent}%</b> к пополнению · <b>×{w.bf.snowMult}</b> снежинок · Чёрный кейс
          </span>
          <span className="bf-strip__clock">
            <Countdown to={bf[1]} format={hms} />
          </span>
          <button type="button" className="btn btn--bf bf-strip__cta" onClick={() => openSheet('deposit')}>
            Пополнить
          </button>
        </section>
      )}
      {showSeason && (
        <a className="winter-card" href={routeHref('winter')}>
          <img className="winter-card__art" src="/winter/case-santa.webp" alt="" width={96} height={96} />
          <span className="winter-card__body">
            <span className="winter-card__kicker">{soon ? 'Скоро' : 'Новогодний сезон'}</span>
            <b className="winter-card__title">{soon ? 'Новый год начинается' : 'Адвент-календарь и Зимняя лавка'}</b>
            <span className="winter-card__text">
              {soon ? (
                <>
                  Старт через <Countdown to={w.start} format={hms} />
                </>
              ) : (
                <>
                  <img src="/winter/snow.webp" alt="" width={16} height={16} /> {formatCoins(snow)} · открой сегодняшнее окошко
                </>
              )}
            </span>
            {!bf && next && !soon && <span className="winter-card__bf">🖤 Чёрная пятница — {new Date(next[0]).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' })}</span>}
          </span>
        </a>
      )}
    </>
  );
}
