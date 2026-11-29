import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, errorMessage } from '../api/client';
import { act, setMe, useCatalog, useMe } from '../api/queries';
import { Coin } from '../components/Coin';
import { Ticket } from '../components/Ticket';
import { cx, formatCoins, plural } from '../lib/format';
import { routeHref } from '../lib/router';
import { Countdown } from '../lib/useNow';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';
import { STREAK_FREEZE_COST, STREAK_SNOW, WINTER_CASES, type CellReward, type ShopItem, type WinterCellView, type WinterState } from '../../shared/winter';

const KEY = ['winter'];
const SNOW_ICON = '/winter/snow.webp';

/** ❄ as our rendered flake (Blender, scripts/blender/winter_art.py). */
export function Snow({ size = 18 }: { size?: number }) {
  return <img className="snow-ico" src={SNOW_ICON} alt="❄" width={size} height={size} />;
}

const CASE_ART: Record<string, string> = {
  [WINTER_CASES.snow]: '/winter/case-snow.webp',
  [WINTER_CASES.tree]: '/winter/case-tree.webp',
  [WINTER_CASES.santa]: '/winter/case-santa.webp',
};

function clock(ms: number) {
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor(ms / 3_600_000) % 24;
  const m = Math.floor(ms / 60_000) % 60;
  const s = Math.floor(ms / 1000) % 60;
  const hms = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return d ? `${d} ${plural(d, 'день', 'дня', 'дней')} ${hms}` : hms;
}

const dayName = (ms: number) => new Date(ms).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });

function rewardText(r: CellReward) {
  switch (r.kind) {
    case 'snow':
      return `+${r.amount} ❄`;
    case 'tickets':
      return `+${r.amount} тикетов`;
    case 'key':
      return r.caseId === WINTER_CASES.tree ? 'Кейс «Ёлка»' : 'Кейс «Снежок»';
    case 'title':
      return `Титул «Снеговик» + ${r.amount} ❄`;
  }
}

function RewardArt({ r }: { r: CellReward }) {
  if (r.kind === 'snow') return <Snow size={26} />;
  if (r.kind === 'tickets') return <Ticket size={24} />;
  if (r.kind === 'key') return <img src={CASE_ART[r.caseId] ?? '/winter/gift.webp'} alt="" width={34} height={34} />;
  return <img src="/winter/title-snowman.webp" alt="" width={30} height={30} />;
}

/**
 * «Новый год» (2026-11-28, the owner): the season page — ❄ balance, Black Friday, the 7-day streak, the calendar
 * (advent 1–25 + countdown 26–30), «Зимняя лавка» and the 31 December raffle. Rules: shared/winter.ts.
 */
export function Winter() {
  const qc = useQueryClient();
  const catalog = useCatalog();
  const me = useMe();
  const q = useQuery({ queryKey: KEY, queryFn: () => api<WinterState>('/api/winter'), staleTime: 15_000 });
  const [busy, setBusy] = useState<string | null>(null);
  const s = q.data;

  async function run<T extends { state: WinterState }>(tag: string, path: string, body: unknown, done: (r: T) => string) {
    setBusy(tag);
    try {
      const r = await act<T>(path, body);
      setMe(r.me);
      qc.setQueryData(KEY, r.result.state);
      toast(done(r.result), 'success');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(null);
    }
  }

  if (!s) {
    return (
      <div className="winter-page">
        <section className="winter-hero is-loading" aria-busy="true" />
        {q.isError && <p className="hint">Не удалось загрузить сезон: {errorMessage(q.error)}</p>}
      </div>
    );
  }

  const soon = s.now < s.start;
  const keys = (id: string) => me.caseKeys[id] ?? 0;

  return (
    <div className="winter-page">
      <section className="winter-hero">
        <img className="winter-hero__art" src="/winter/case-tree.webp" alt="" width={150} height={150} />
        <p className="winter-hero__kicker">Новогодний сезон</p>
        <h1 className="winter-hero__title">{soon ? 'Скоро Новый год' : 'С наступающим!'}</h1>
        <div className="winter-hero__bal" aria-label={`Снежинки: ${s.snow}`}>
          <Snow size={30} />
          <b>{formatCoins(s.snow)}</b>
          <span>снежинок</span>
        </div>
        <p className="winter-hero__clock">
          {soon ? 'Старт через ' : 'До Нового года '}
          <Countdown to={soon ? s.start : s.end} format={clock} />
        </p>
        <p className="winter-hero__note">Снежинки копятся за ставки, вход и календарь. Тратятся в Зимней лавке. 31 декабря сгорают.</p>
      </section>

      <BlackFriday s={s} catalogCase={catalog.caseById.get('black-friday') ? true : false} />

      {soon ? (
        <section className="w-card">
          <h2 className="w-card__title">Что будет</h2>
          <ul className="w-how">
            <li>🎄 Адвент-календарь: окошко каждый день до 25 декабря, потом отсчёт до Нового года</li>
            <li>🔥 Серия 7 дней: заходи каждый день — на 7-й большой подарок</li>
            <li>🛒 Зимняя лавка: зимние кейсы и билеты новогоднего розыгрыша за снежинки</li>
            <li>🖤 Чёрная пятница каждую пятницу: +{s.bf.depositPercent}% к пополнению и ×{s.bf.snowMult} снежинок</li>
          </ul>
        </section>
      ) : (
        <>
          <Streak s={s} busy={busy} onClaim={(freeze) => void run<{ reward: number; step: number; key: boolean; state: WinterState }>('streak', '/api/winter/streak', { freeze }, (r) => `+${r.reward} ❄${r.key ? ' и кейс «Снежок»' : ''}`)} />
          <Calendar s={s} busy={busy} onOpen={(day) => void run<{ reward: CellReward; state: WinterState }>(`cell${day}`, `/api/winter/cells/${day}`, {}, (r) => `Окошко открыто: ${rewardText(r.reward)}`)} />
          <Shop s={s} busy={busy} keys={keys} onBuy={(item, count) => void run<{ item: string; count: number; state: WinterState }>(`shop${item.id}`, '/api/winter/shop', { item: item.id, count }, () => (item.id === 'raffle' ? `Билеты куплены: ${count}` : `Куплено: ${item.name}`))} />
          <Raffle s={s} />
        </>
      )}

      <section className="w-card">
        <h2 className="w-card__title">Как получить снежинки</h2>
        <ul className="w-earn">
          <li>
            <Snow /> <b>1 ❄ за каждые 10 B</b> ставок в кейсах, батлах, апгрейдере, FUSE и дайсах
          </li>
          <li>
            <Snow /> <b>1 ❄ за 20 B</b> в остальных играх
          </li>
          <li>
            <Snow /> <b>1 ❄ за каждые 10 B</b> пополнения
            <button type="button" className="link-btn" onClick={() => openSheet('deposit')}>
              Пополнить
            </button>
          </li>
          <li>
            <Snow /> <b>+{s.friends.perFriend} ❄</b> за друга, который сыграл на {s.friends.turnover} B · уже {s.friends.counted}
          </li>
          <li>
            <Snow /> Серия входов, календарь и Чёрная пятница (×{s.bf.snowMult})
          </li>
        </ul>
      </section>
    </div>
  );
}

function BlackFriday({ s, catalogCase }: { s: WinterState; catalogCase: boolean }) {
  const { active, next } = s.bf;
  if (!active && !next) return null;
  return (
    <section className={cx('bf-card', active && 'is-live')}>
      <div className="bf-card__head">
        <span className="bf-card__tag">BLACK FRIDAY</span>
        {active ? (
          <span className="bf-card__clock">
            ещё <Countdown to={active[1]} format={clock} />
          </span>
        ) : (
          next && <span className="bf-card__clock">{dayName(next[0])}</span>
        )}
      </div>
      <h2 className="bf-card__title">{active ? 'Чёрная пятница идёт!' : 'Следующая Чёрная пятница'}</h2>
      <ul className="bf-card__list">
        <li>
          <b>+{s.bf.depositPercent}%</b> к первому пополнению за пятницу (до {formatCoins(s.bf.depositCap)} <Coin size={14} />)
          {active && s.bf.depositUsed && <em> · уже получено</em>}
        </li>
        <li>
          <b>×{s.bf.snowMult}</b> снежинок за все ставки
        </li>
        <li>
          <b>Чёрный кейс</b> — открывается только в пятницу
        </li>
      </ul>
      {active && (
        <div className="bf-card__cta">
          <button type="button" className="btn btn--bf" onClick={() => openSheet('deposit')}>
            Пополнить с +{s.bf.depositPercent}%
          </button>
          {catalogCase && (
            <a className="btn btn--ghost" href={routeHref('case', 'black-friday')}>
              Чёрный кейс
            </a>
          )}
        </div>
      )}
    </section>
  );
}

function Streak({ s, busy, onClaim }: { s: WinterState; busy: string | null; onClaim: (freeze: boolean) => void }) {
  const st = s.streak;
  // Where today sits on the 7-step ladder (the one being claimed, or the last one claimed).
  const done = st.claimedToday ? ((st.length - 1) % 7) + 1 : st.length % 7;
  return (
    <section className="w-card w-streak">
      <div className="w-card__row">
        <h2 className="w-card__title">Серия 7 дней</h2>
        <span className="w-streak__len">🔥 {st.length} {plural(st.length, 'день', 'дня', 'дней')}</span>
      </div>
      <ol className="w-streak__steps" aria-label="Награды серии">
        {STREAK_SNOW.map((r, i) => {
          const step = i + 1;
          const got = step <= done;
          const now = !st.claimedToday && step === done + 1;
          return (
            <li key={step} className={cx('w-step', got && 'is-got', now && 'is-now', step === 7 && 'is-big')}>
              <span className="w-step__day">{step === 7 ? '🎁' : step}</span>
              <span className="w-step__r">+{r}</span>
            </li>
          );
        })}
      </ol>
      {st.claimedToday ? (
        <p className="hint">Забрано сегодня. Завтра — +{st.nextReward} ❄. На 7-й день ещё кейс «Снежок», если за неделю сыграл от 100 B.</p>
      ) : (
        <div className="w-streak__cta">
          <button type="button" className="btn btn--primary btn--block" disabled={!!busy} onClick={() => onClaim(false)}>
            Забрать +{st.nextReward} <Snow />
          </button>
          {st.canFreeze && (
            <button type="button" className="btn btn--ghost btn--block" disabled={!!busy} onClick={() => onClaim(true)}>
              Спасти серию за {STREAK_FREEZE_COST} ❄ (один раз)
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function Calendar({ s, busy, onOpen }: { s: WinterState; busy: string | null; onOpen: (day: number) => void }) {
  const today = s.calendar.find((c) => c.state === 'today');
  return (
    <section className="w-card">
      <div className="w-card__row">
        <h2 className="w-card__title">Адвент-календарь</h2>
        <span className="w-card__meta">{s.advent.opened}/25</span>
      </div>
      {today && today.state === 'today' && today.play > 0 && (
        <div className="w-today">
          <span>
            Сегодня: сыграй на {today.play} B — откроется окошко {today.day}
          </span>
          <span className="w-bar" style={{ ['--p' as string]: Math.min(1, (today.played ?? 0) / today.play) }}>
            <i />
          </span>
          <small>
            {formatCoins(Math.min(today.played ?? 0, today.play))} / {today.play} B
          </small>
        </div>
      )}
      <ol className="w-cal" aria-label="Окошки календаря">
        {s.calendar.map((c) => (
          <Cell key={c.day} c={c} busy={busy} onOpen={onOpen} />
        ))}
      </ol>
      {s.advent.prize && (
        <p className="w-super">
          <img src={s.advent.prize.image} alt="" width={36} height={36} />
          <span>
            Открой все 25 окошек — и участвуй в розыгрыше суперприза <b>{s.advent.prize.name}</b>
          </span>
        </p>
      )}
      <p className="hint">Адвент бесплатный: открывай окошко каждый день, пропущенные тоже можно забрать. С 26 по 30 декабря — задания отсчёта до Нового года.</p>
    </section>
  );
}

function Cell({ c, busy, onOpen }: { c: WinterCellView; busy: string | null; onOpen: (day: number) => void }) {
  const ready = c.state === 'today' && (c.played ?? 0) >= c.play;
  const tappable = c.state === 'today' || (c.state === 'missed' && !c.countdown);
  const label =
    c.state === 'opened'
      ? `Окошко ${c.day}: открыто, ${rewardText(c.reward)}`
      : c.state === 'locked'
        ? `Окошко ${c.day}: откроется позже`
        : c.state === 'missed'
          ? `Окошко ${c.day}: пропущено${c.countdown ? '' : ', можно забрать'}`
          : `Окошко ${c.day}: сегодня${ready ? ', можно открыть' : ''}`;
  return (
    <li className={cx('w-cell', `is-${c.state}`, ready && 'is-ready', c.countdown && 'is-count', c.day === 25 && 'is-25')}>
      <button type="button" aria-label={label} disabled={!tappable || !!busy} onClick={() => onOpen(c.day)}>
        <span className="w-cell__day">{c.day}</span>
        {c.state === 'opened' ? (
          <span className="w-cell__got">
            <RewardArt r={c.reward} />
          </span>
        ) : (
          <img className="w-cell__gift" src="/winter/gift.webp" alt="" width={44} height={44} />
        )}
        {c.state === 'missed' && !c.countdown && <span className="w-cell__cost">Забрать</span>}
      </button>
    </li>
  );
}

function Shop({ s, busy, keys, onBuy }: { s: WinterState; busy: string | null; keys: (id: string) => number; onBuy: (item: ShopItem, count: number) => void }) {
  return (
    <section className="w-card">
      <div className="w-card__row">
        <h2 className="w-card__title">Зимняя лавка</h2>
        <span className="w-card__meta">
          <Snow /> {formatCoins(s.snow)}
        </span>
      </div>
      <ul className="w-shop">
        {s.shop.map((item) => {
          const short = item.price > s.snow;
          const have = item.caseId ? keys(item.caseId) : 0;
          const art = item.caseId ? CASE_ART[item.caseId] : item.id === 'raffle' ? '/winter/gift.webp' : '/winter/title-king.webp';
          return (
            <li key={item.id} className="w-item">
              <img className="w-item__art" src={art} alt="" width={84} height={84} loading="lazy" />
              <span className="w-item__name">{item.name}</span>
              <span className="w-item__text">{item.text}</span>
              <button type="button" className={cx('btn btn--block w-item__buy', short ? 'btn--ghost' : 'btn--primary')} disabled={!!busy || short} onClick={() => onBuy(item, 1)}>
                {formatCoins(item.price)} <Snow size={16} />
              </button>
              {have > 0 && (
                <a className="w-item__open" href={routeHref('case', item.caseId!)}>
                  Открыть · ×{have}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Raffle({ s }: { s: WinterState }) {
  const r = s.raffle;
  const drawn = s.winners.filter((w) => w.draw === 'raffle');
  return (
    <section className="w-card w-raffle">
      <div className="w-card__row">
        <h2 className="w-card__title">Новогодний розыгрыш</h2>
        <span className="w-card__meta">31 декабря</span>
      </div>
      <p className="w-raffle__me">
        Твои билеты: <b>{r.mine}</b> из {r.total} · билет — 100 ❄ в лавке, больше билетов — выше шанс
      </p>
      {r.prizes.length > 0 ? (
        <ol className="w-prizes">
          {r.prizes.map((p, i) => (
            <li key={`${p.id}-${i}`}>
              <span className="w-prizes__place">{i + 1}</span>
              <img src={p.image} alt="" width={44} height={44} loading="lazy" />
              <span>{p.name}</span>
              <span className="w-prizes__price">
                {formatCoins(p.price)} <Coin size={14} />
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="hint">Призы скоро объявим</p>
      )}
      {drawn.length > 0 && (
        <ol className="w-winners">
          {drawn.map((w) => (
            <li key={w.place}>
              {w.place}. {w.name} — {w.brainrot}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
