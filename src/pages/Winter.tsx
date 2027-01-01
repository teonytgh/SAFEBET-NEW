import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, errorMessage } from '../api/client';
import { act, setMe, useMe } from '../api/queries';
import { Coin } from '../components/Coin';
import { Glyph } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { Ticket } from '../components/Ticket';
import { Dock } from '../components/goo/Dock';
import { FridayPoster, seasonClock } from '../components/goo/FridayPoster';
import { Scene } from '../components/goo/Scene';
import { SectionHead } from '../components/goo/SectionHead';
import { cx, formatCoins, plural } from '../lib/format';
import { routeHref } from '../lib/router';
import { Countdown } from '../lib/useNow';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';
import '../styles/goo/giveaways.css';
import '../styles/goo/winter.css';
import { STREAK_FREEZE_COST, STREAK_KEY_TURNOVER, STREAK_SNOW, WINTER_CASES, type CellReward, type ShopItem, type WinterCellView, type WinterState } from '../../shared/winter';

const KEY = ['winter'];

/** ❄ as our drawn flake (scripts/goo/rewards/winter.mjs). */
export function Snow({ size = 18 }: { size?: number }) {
  return <img className="wf" src="/goo/rewards/flake.svg" alt="❄" width={size} height={size} decoding="async" />;
}

const CASE_ART: Record<string, string> = {
  [WINTER_CASES.snow]: '/winter/case-snow.webp',
  [WINTER_CASES.tree]: '/winter/case-tree.webp',
  [WINTER_CASES.santa]: '/winter/case-santa.webp',
};

const shortDate = (ms: number) => new Date(ms).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });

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
  if (r.kind === 'snow') return <Snow size={34} />;
  if (r.kind === 'tickets') return <Ticket size={32} />;
  if (r.kind === 'key') return <img src={CASE_ART[r.caseId] ?? '/winter/gift.webp'} alt="" width={42} height={42} />;
  return <img src="/winter/title-snowman.webp" alt="" width={38} height={38} />;
}

/**
 * «Новый год» (2026-11-28, drawn anew in 2027-01): the snowy square — ❄ purse, seven lanterns for the streak, the advent house
 * with 25 doors and the countdown's five on its porch, the shop's stall, the raffle drum, Black Friday. Rules: shared/winter.ts.
 * The best thing to take right now sits in the dock.
 */
export function Winter() {
  const qc = useQueryClient();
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
      <div className="wn">
        <div className="shows__wait" aria-busy="true" />
        {q.isError && <p className="show-none">Не удалось загрузить сезон: {errorMessage(q.error)}</p>}
      </div>
    );
  }

  const soon = s.now < s.start;
  const over = s.now >= s.end;
  const keys = (id: string) => me.caseKeys[id] ?? 0;
  const claimStreak = (freeze: boolean) => void run<{ reward: number; step: number; key: boolean; state: WinterState }>('streak', '/api/winter/streak', { freeze }, (r) => `+${r.reward} ❄${r.key ? ' и кейс «Снежок»' : ''}`);
  const openCell = (day: number) => void run<{ reward: CellReward; state: WinterState }>(`cell${day}`, `/api/winter/cells/${day}`, {}, (r) => `Окошко открыто: ${rewardText(r.reward)}`);
  const isReady = (c: WinterCellView) => c.state === 'today' && (c.played ?? 0) >= c.play;
  const door = s.calendar.find(isReady) ?? s.calendar.find((c) => c.state === 'missed' && !c.countdown);

  return (
    <div className="wn">
      <Scene art="winter" krash={{ x: 772, y: 16, w: 122, mood: over ? 'sleep' : door || !s.streak.claimedToday ? 'wow' : 'win' }}>
        <h1>{over ? 'Сезон завершён' : soon ? 'Скоро Новый год' : 'Новый год'}</h1>
        <span className="wn__purse" aria-label={`Снежинки: ${s.snow}`}>
          <Snow size={30} />
          <span>
            <b>{formatCoins(s.snow)}</b>
            <small>{plural(Math.floor(s.snow), 'снежинка', 'снежинки', 'снежинок')}</small>
          </span>
        </span>
        {!over && (
          <p className="wn__clock">
            {soon ? 'Старт через ' : 'До конца сезона '}
            <b>
              <Countdown to={soon ? s.start : s.end} format={seasonClock} />
            </b>
          </p>
        )}
      </Scene>

      {soon ? (
        <section className="wn-soon">
          <h2>Что будет</h2>
          <ul>
            <li>
              <Glyph name="calendar" size={34} /> Адвент-календарь: окошко каждый день до 25 декабря, потом отсчёт до Нового года
            </li>
            <li>
              <Glyph name="flame" size={34} /> Серия 7 дней: заходи каждый день — на 7-й большой подарок
            </li>
            <li>
              <Glyph name="store" size={34} /> Зимняя лавка: зимние кейсы и билеты новогоднего розыгрыша за снежинки
            </li>
            <li>
              <Glyph name="tag" size={34} /> Чёрная пятница каждую пятницу: +{s.bf.depositPercent}% к пополнению и ×{s.bf.snowMult} снежинок
            </li>
          </ul>
        </section>
      ) : over ? (
        <Raffle s={s} />
      ) : (
        <>
          <Streak s={s} busy={busy} onClaim={claimStreak} />
          <Calendar s={s} busy={busy} onOpen={openCell} />
          <FridayPoster active={s.bf.active} next={s.bf.next} percent={s.bf.depositPercent} cap={s.bf.depositCap} mult={s.bf.snowMult} used={s.bf.depositUsed} />
          <Shop s={s} busy={busy} keys={keys} onBuy={(item, count) => void run<{ item: string; count: number; state: WinterState }>(`shop${item.id}`, '/api/winter/shop', { item: item.id, count }, () => (item.id === 'raffle' ? `Билеты куплены: ${count}` : `Куплено: ${item.name}`))} />
          <Raffle s={s} />
        </>
      )}

      {!over && (
        <section className="wn-earn">
          <h2>Как получить снежинки</h2>
          <ul>
            <li>
              <b>1 ❄ за 10 B</b>
              <span>ставок в кейсах, батлах, апгрейдере, FUSE и дайсах</span>
            </li>
            <li>
              <b>1 ❄ за 20 B</b>
              <span>в остальных играх</span>
            </li>
            <li>
              <b>1 ❄ за 10 B</b>
              <span>пополнения</span>
              <button type="button" className="btn btn--gold btn--sm" onClick={() => openSheet('deposit')}>
                Пополнить
              </button>
            </li>
            <li>
              <b>+{s.friends.perFriend} ❄</b>
              <span>
                за друга, который сыграл на {s.friends.turnover} B · уже {s.friends.counted}
              </span>
            </li>
            <li>
              <b>×{s.bf.snowMult}</b>
              <span>в Чёрную пятницу, плюс серия входов и календарь</span>
            </li>
          </ul>
          <p>Тратятся в Зимней лавке. Сгорают с концом сезона — {shortDate(s.end - 1)}.</p>
        </section>
      )}

      {!soon && !over && (
        <Dock>
          {door ? (
            <button type="button" className="btn btn--primary btn--lg" disabled={!!busy} onClick={() => openCell(door.day)}>
              <Glyph name="calendar" size={28} /> {busy?.startsWith('cell') ? 'Открываем…' : `Открыть окошко ${door.day}`}
            </button>
          ) : !s.streak.claimedToday ? (
            <button type="button" className="btn btn--primary btn--lg" disabled={!!busy} onClick={() => claimStreak(false)}>
              Забрать за вход +{s.streak.nextReward} <Snow size={26} />
            </button>
          ) : (
            <a className="btn btn--lg" data-tone="sky" href={routeHref('games')}>
              <Snow size={26} /> Играть за снежинки
            </a>
          )}
        </Dock>
      )}
    </div>
  );
}

function Streak({ s, busy, onClaim }: { s: WinterState; busy: string | null; onClaim: (freeze: boolean) => void }) {
  const st = s.streak;
  // Where today sits on the 7-step ladder (the one being claimed, or the last one claimed).
  const done = st.claimedToday ? ((st.length - 1) % 7) + 1 : st.length % 7;
  return (
    <section className="wn-streak" aria-labelledby="wn-streak-title">
      <h2 id="wn-streak-title">
        Серия 7 дней
        <span className="g-tag" data-tone="orange">
          {st.length} {plural(st.length, 'день', 'дня', 'дней')}
        </span>
      </h2>
      <ol aria-label="Награды серии">
        {STREAK_SNOW.map((r, i) => {
          const step = i + 1;
          const got = step <= done;
          const now = !st.claimedToday && step === done + 1;
          return (
            <li key={step} className={cx(got && 'is-got', now && 'is-now')}>
              <img src={`/goo/rewards/lantern-${got || now ? 'on' : 'off'}.svg`} alt="" width={42} height={55} loading="lazy" decoding="async" />
              <b>+{r}</b>
              <small>{got ? <Icon name="check" size={13} /> : step}</small>
            </li>
          );
        })}
      </ol>
      {st.claimedToday ? (
        <p>Забрано сегодня. Завтра — +{st.nextReward} ❄. На 7-й день ещё кейс «Снежок», если за неделю сыграл от {STREAK_KEY_TURNOVER} B.</p>
      ) : (
        <div className="wn-streak__go">
          <button type="button" className="btn btn--gold" disabled={!!busy} onClick={() => onClaim(false)}>
            Забрать +{st.nextReward} <Snow size={22} />
          </button>
          {st.canFreeze && (
            <button type="button" className="btn btn--sm" disabled={!!busy} onClick={() => onClaim(true)}>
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
    <section className="wn-house" aria-labelledby="wn-house-title">
      <img className="wn-house__roof" src="/goo/rewards/house-roof.svg" alt="" width={400} height={128} loading="lazy" decoding="async" />
      <div className="wn-house__wall">
        <h2 id="wn-house-title">
          Адвент-календарь <span>{s.advent.opened}/25</span>
        </h2>
        <ol aria-label="Окошки календаря">
          {s.calendar
            .filter((c) => !c.countdown)
            .map((c) => (
              <Cell key={c.day} c={c} busy={busy} onOpen={onOpen} />
            ))}
        </ol>
        {s.advent.prize && (
          <p className="wn-house__super">
            <img src={s.advent.prize.image} alt="" width={58} height={58} loading="lazy" decoding="async" />
            <span>
              Открой все 25 окошек — и участвуй в розыгрыше суперприза <b>{s.advent.prize.name}</b>
            </span>
          </p>
        )}
      </div>
      <div className="wn-house__porch">
        <h3>Отсчёт до Нового года</h3>
        <ol aria-label="Окошки отсчёта">
          {s.calendar
            .filter((c) => c.countdown)
            .map((c) => (
              <Cell key={c.day} c={c} busy={busy} onOpen={onOpen} />
            ))}
        </ol>
        {today && today.play > 0 && (
          <p className="wn-house__today">
            <span>
              Сегодня: сыграй на {today.play} B — откроется окошко {today.day}
            </span>
            <span className="g-bar" aria-hidden="true">
              <i style={{ ['--f' as string]: Math.min(1, (today.played ?? 0) / today.play) }} />
            </span>
            <small>
              {formatCoins(Math.min(today.played ?? 0, today.play))} / {today.play} B
            </small>
          </p>
        )}
        <p>Адвент бесплатный: открывай окошко каждый день, пропущенные тоже можно забрать. С 26 по 30 декабря — задания отсчёта до Нового года.</p>
      </div>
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
    <li className={cx('wdoor', `is-${c.state}`, (ready || (c.state === 'missed' && !c.countdown)) && 'is-ready', c.day === 25 && 'is-25')}>
      <button type="button" aria-label={label} disabled={!tappable || !!busy} onClick={() => onOpen(c.day)}>
        {c.state === 'opened' ? (
          <RewardArt r={c.reward} />
        ) : (
          <>
            <b>{c.day}</b>
            <i aria-hidden="true" />
            {c.state === 'locked' && <Icon name="lock" size={12} />}
          </>
        )}
      </button>
    </li>
  );
}

function Shop({ s, busy, keys, onBuy }: { s: WinterState; busy: string | null; keys: (id: string) => number; onBuy: (item: ShopItem, count: number) => void }) {
  return (
    <section className="wn-shop" aria-labelledby="wn-shop-title">
      <span className="wn-shop__roof" aria-hidden="true" />
      <h2 id="wn-shop-title">
        Зимняя лавка
        <span>
          {formatCoins(s.snow)} <Snow size={22} />
        </span>
      </h2>
      <ul>
        {s.shop.map((item) => {
          const short = item.price > s.snow;
          const have = item.caseId ? keys(item.caseId) : 0;
          const art = item.caseId ? CASE_ART[item.caseId] : item.id === 'raffle' ? '/goo/rewards/drum.svg' : '/winter/title-king.webp';
          return (
            <li key={item.id}>
              <span className="wn-shop__art">
                <img src={art} alt="" width={92} height={92} loading="lazy" decoding="async" />
              </span>
              <b>{item.name}</b>
              <p>{item.text}</p>
              <button type="button" className={cx('btn btn--sm btn--block', !short && 'btn--primary')} disabled={!!busy || short} onClick={() => onBuy(item, 1)} aria-label={`${item.name}: ${item.price} снежинок`}>
                {formatCoins(item.price)} <Snow size={20} />
              </button>
              {have > 0 && (
                <a className="btn btn--gold btn--sm btn--block" href={routeHref('case', item.caseId!)}>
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
    <section className="wn-raffle" aria-labelledby="wn-raffle-title">
      <SectionHead icon="trophy" title="Новогодний розыгрыш" id="wn-raffle-title" />
      <div className="wn-raffle__me">
        <img src="/goo/rewards/drum.svg" alt="" width={96} height={90} loading="lazy" decoding="async" />
        <p>
          <small>Итоги — {shortDate(s.end - 1)}</small>
          <b>
            Твои билеты: {r.mine} из {r.total}
          </b>
          Билет — 100 ❄ в лавке, больше билетов — выше шанс
        </p>
      </div>
      {r.prizes.length > 0 ? (
        <ol className="wn-raffle__prizes">
          {r.prizes.map((p, i) => (
            <li key={`${p.id}-${i}`}>
              <i>{i + 1}</i>
              <img src={p.image} alt="" width={52} height={52} loading="lazy" decoding="async" />
              <b>{p.name}</b>
              <span className="g-price">
                {formatCoins(p.price)} <Coin size={16} />
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="show-none">Призы скоро объявим</p>
      )}
      {drawn.length > 0 && (
        <ol className="wn-raffle__won">
          {drawn.map((w) => (
            <li key={w.place}>
              {w.place}. <b>{w.name}</b> — {w.brainrot}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
