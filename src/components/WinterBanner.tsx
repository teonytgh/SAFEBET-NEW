import { useCatalog } from '../api/queries';
import { formatCoins, plural } from '../lib/format';
import { routeHref } from '../lib/router';
import { Countdown } from '../lib/useNow';
import { bfNext } from '../lib/winter';
import { openSheet } from '../store/ui';
import { Poster } from './goo/Poster';

const hms = (ms: number) => {
  const d = Math.floor(ms / 86_400_000);
  const h = String(Math.floor(ms / 3_600_000) % 24).padStart(2, '0');
  const m = String(Math.floor(ms / 60_000) % 60).padStart(2, '0');
  const s = String(Math.floor(ms / 1000) % 60).padStart(2, '0');
  return d ? `${d} ${plural(d, 'день', 'дня', 'дней')} ${h}:${m}:${s}` : `${h}:${m}:${s}`;
};

/**
 * The season's posters (2026-11-28; home and «Бонусы»): Black Friday while one runs, and «Новый год» — the ❄ balance and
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
        <Poster
          kind="bf"
          tone="sun"
          kicker="Чёрная пятница"
          title={<>+{w.bf.depositPercent}% к пополнению</>}
          text={<>×{w.bf.snowMult} снежинок и Чёрный кейс, пока идёт таймер</>}
          time={<Countdown to={bf[1]} format={hms} />}
          go="Пополнить"
          onClick={() => openSheet('deposit')}
          art={<img src="/winter/case-black.webp" alt="" width={104} height={104} decoding="async" />}
        />
      )}
      {showSeason && (
        <Poster
          kind="season"
          tone="sky"
          kicker={soon ? 'Скоро' : 'Новогодний сезон'}
          title={soon ? 'Новый год начинается' : 'Адвент и Зимняя лавка'}
          text={
            soon ? (
              <>
                Старт через <Countdown to={w.start} format={hms} />
              </>
            ) : (
              <>
                {formatCoins(snow)} ❄ у тебя. Открой сегодняшнее окошко
                {!bf && next && <> · Чёрная пятница — {new Date(next[0]).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' })}</>}
              </>
            )
          }
          go="Открыть"
          href={routeHref('winter')}
          art={<img src="/winter/case-santa.webp" alt="" width={104} height={104} decoding="async" />}
        />
      )}
    </>
  );
}
