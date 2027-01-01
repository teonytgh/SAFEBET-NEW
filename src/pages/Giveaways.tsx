import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { EmptyState } from '../components/EmptyState';
import { Glyph } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { Dock } from '../components/goo/Dock';
import { Scene } from '../components/goo/Scene';
import { SectionHead } from '../components/goo/SectionHead';
import { ApiError, api, errorMessage } from '../api/client';
import { queryClient, useCatalog, type CatalogView } from '../api/queries';
import type { Brainrot } from '../../shared/types';
import { round2 } from '../../shared/money';
import { GIVEAWAY_KIND_NAMES, type GiveawayCard, type GiveawayDetail, type GiveawayKind, type GiveawayPlayer, type GiveawayPrize } from '../../shared/giveaways';
import { cx, formatCoins, plural } from '../lib/format';
import { timeLeft } from '../lib/halloween';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic, openTelegramLink } from '../lib/telegram';
import { Countdown } from '../lib/useNow';
import { openPlayer, openSheet } from '../store/ui';
import { toast } from '../store/toast';
import '../styles/goo/giveaways.css';

const LIST_KEY = ['giveaways'] as const;
const dateFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' });

const prizeValue = (prizes: GiveawayPrize[], catalog: CatalogView) => round2(prizes.reduce((s, p) => s + (catalog.byId.get(p.brainrotId)?.price ?? 0), 0));

function scoreLabel(kind: GiveawayKind, score: number) {
  return kind === 'referral_race' ? `${score} ${plural(score, 'друг', 'друга', 'друзей')}` : `${formatCoins(score)} B`;
}

export function Giveaways({ id }: { id: string | null }) {
  return id ? <GiveawayPage id={id} /> : <GiveawayList />;
}

const KIND: Record<GiveawayKind, { tone: string; art: string }> = {
  deposit_race: { tone: 'orange', art: 'show-deposit' },
  referral_race: { tone: 'sky', art: 'show-referral' },
  draw: { tone: 'pink', art: 'drum' },
};

/** «До итогов 2 д 04:12:55» / «Старт через …» / «Итоги подведены». */
function Timer({ g }: { g: GiveawayCard }) {
  const label = g.status === 'upcoming' ? 'Старт через' : g.status === 'active' ? 'До итогов' : null;
  return (
    <span className="show-timer">
      <Icon name="clock" size={16} />
      {label ? (
        <>
          {label}{' '}
          <b>
            <Countdown to={g.status === 'upcoming' ? g.startsAt : g.endsAt} format={timeLeft} />
          </b>
        </>
      ) : (
        'Итоги подведены'
      )}
    </span>
  );
}

/** The picture of a show: the admin's own banner, or our art with the first prize in the spotlight. */
function ShowArt({ g, catalog }: { g: GiveawayCard; catalog: CatalogView }) {
  const first = g.prizes[0] ? catalog.byId.get(g.prizes[0].brainrotId) : null;
  return (
    <span className={cx('show-art', g.banner && 'show-art--own')} aria-hidden="true">
      {g.banner ? (
        <img src={g.banner} alt="" decoding="async" loading="lazy" />
      ) : (
        <>
          <img className="show-art__kind" src={`/goo/rewards/${KIND[g.kind].art}.svg`} alt="" width={170} height={160} decoding="async" loading="lazy" />
          {first && <img className="show-art__prize" src={first.image} alt="" decoding="async" loading="lazy" />}
        </>
      )}
    </span>
  );
}

function GiveawayList() {
  const catalog = useCatalog();
  const list = useQuery({ queryKey: LIST_KEY, queryFn: () => api<{ active: GiveawayCard[]; finished: GiveawayCard[] }>('/api/giveaways'), staleTime: 30_000 });
  const active = list.data?.active ?? [];
  const finished = list.data?.finished ?? [];

  return (
    <section className="shows" aria-labelledby="gw-title">
      <Scene art="giveaways" krash={{ x: 815, y: 20, w: 112, mood: active.length ? 'win' : 'sleep' }}>
        <h1 id="gw-title">Розыгрыши</h1>
        <p>Призы падают прямо в инвентарь</p>
      </Scene>

      {list.isPending && <div className="shows__wait" aria-hidden="true" />}
      {list.isSuccess && active.length === 0 && (
        <EmptyState icon="trophy" title="Сейчас розыгрышей нет" text="Новые розыгрыши появляются здесь и в канале @BrainrotCrash1 — заглядывай." />
      )}

      <div className="shows__bills">
        {active.map((g) => (
          <a key={g.id} className={cx('bill', `bill--${g.kind}`)} data-tone={KIND[g.kind].tone} href={routeHref('giveaways', String(g.id))}>
            <span className="bill__sheet">
              <ShowArt g={g} catalog={catalog} />
              {g.status === 'upcoming' && <span className="bill__soon">Скоро</span>}
              <span className="bill__kind">{GIVEAWAY_KIND_NAMES[g.kind]}</span>
              <b className="bill__title">{g.title}</b>
              <span className="bill__prizes">
                {g.prizes.slice(0, 4).map((p) => {
                  const b = catalog.byId.get(p.brainrotId);
                  return b ? (
                    <span key={p.place} className={cx('bill__prize', `is-${p.place}`)}>
                      <BrainrotThumb brainrot={b} size={42} />
                      <i>{p.place}</i>
                    </span>
                  ) : null;
                })}
                {g.prizes.length > 4 && <span className="bill__more">+{g.prizes.length - 4}</span>}
                <span className="bill__pool">
                  <small>Призы на</small>
                  <b>
                    {formatCoins(prizeValue(g.prizes, catalog))} <Coin size={17} />
                  </b>
                </span>
              </span>
            </span>
            <span className="bill__foot">
              <Timer g={g} />
              {g.entries !== null && (
                <small>
                  <Icon name="users" size={14} /> {g.entries}
                </small>
              )}
              <span className="bill__go">
                Смотреть <Icon name="arrowRight" size={15} />
              </span>
            </span>
          </a>
        ))}
      </div>

      {finished.length > 0 && (
        <>
          <SectionHead icon="trophy" title="Завершённые" />
          <ul className="shows__past">
            {finished.map((g) => {
              const b = g.winner ? catalog.byId.get(g.winner.brainrotId) : null;
              return (
                <li key={g.id}>
                  <a href={routeHref('giveaways', String(g.id))}>
                    {b ? <BrainrotThumb brainrot={b} size={46} /> : <Glyph name="trophy" size={40} />}
                    <span>
                      <b>{g.title}</b>
                      <small>{g.winner ? `1-е место: ${g.winner.name}` : 'Без победителей'}</small>
                    </span>
                    <Icon name="chevronRight" size={18} />
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

function PlayerRow({ p, kind, prize, mine }: { p: GiveawayPlayer; kind: GiveawayKind; prize: Brainrot | null; mine?: boolean }) {
  return (
    <li>
      <button type="button" className={cx('rank-row', p.place <= 3 && `is-${p.place}`, mine && 'is-me')} onClick={() => p.playerId && openPlayer(p.playerId)} disabled={!p.playerId}>
        <span className="rank-row__place">{p.place}</span>
        <Avatar user={{ photoUrl: p.photo, name: p.name }} size={40} />
        <span className="rank-row__who">
          <b>{p.name}</b>
          {kind !== 'draw' && <small>{scoreLabel(kind, p.score)}</small>}
        </span>
        {prize && (
          <span className="rank-row__prize" title={prize.name}>
            <BrainrotThumb brainrot={prize} size={46} />
          </span>
        )}
      </button>
    </li>
  );
}

function GiveawayPage({ id }: { id: string }) {
  const catalog = useCatalog();
  const key = ['giveaways', id];
  const q = useQuery({
    queryKey: key,
    queryFn: () => api<GiveawayDetail>(`/api/giveaways/${encodeURIComponent(id)}`),
    staleTime: 15_000,
    refetchInterval: (s) => (s.state.data?.status === 'active' ? 30_000 : false),
  });
  const [joining, setJoining] = useState(false);
  const g = q.data;

  if (q.isError) {
    return (
      <section className="shows">
        <a className="show-back" href={routeHref('giveaways')}>
          <Icon name="chevronLeft" size={18} /> Все розыгрыши
        </a>
        <EmptyState icon="trophy" title="Розыгрыш не найден" text={q.error instanceof ApiError ? q.error.message : 'Попробуй ещё раз позже'} />
      </section>
    );
  }
  if (!g) {
    return (
      <section className="shows">
        <div className="shows__wait" aria-hidden="true" />
      </section>
    );
  }

  const prizeOf = (place: number) => {
    const p = g.prizes.find((x) => x.place === place);
    return p ? catalog.byId.get(p.brainrotId) ?? null : null;
  };
  const running = g.status === 'active';
  const race = g.kind !== 'draw';
  const meIn = g.me.place !== null && g.me.place > g.top.length;

  async function join() {
    if (joining || !g) return;
    setJoining(true);
    try {
      await api(`/api/giveaways/${g.id}/join`, { body: {} });
      sfx.win();
      haptic('success');
      toast('Ты участвуешь! Итоги — в конце розыгрыша', 'success');
      await queryClient.invalidateQueries({ queryKey: key });
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      if (e instanceof ApiError && e.code === 'need_channel' && typeof e.data?.url === 'string') openTelegramLink(e.data.url);
    } finally {
      setJoining(false);
    }
  }

  const reqs: { text: string; done: boolean | null }[] = [];
  // «Пополни брейнрота X ×N» counts in every format (iteration 35).
  // Iteration 39: Stars or crypto worth as much count too.
  const brainrotReq = (n: NonNullable<typeof g.needBrainrot>) => ({
    text: `Пополнить ${catalog.byId.get(n.brainrotId)?.name ?? 'брейнрота'}${n.count > 1 ? ` ×${n.count}` : ''} (внесено ${Math.min(n.have, n.count)} из ${n.count}) или звёздами / криптой на ${formatCoins(n.paidNeed)} B (у тебя ${formatCoins(Math.min(n.paid, n.paidNeed))} B) за время розыгрыша`,
    done: n.have >= n.count || (n.paidNeed > 0 && n.paid >= n.paidNeed),
  });
  if (g.kind === 'deposit_race') {
    reqs.push({ text: 'Очки — чистые пополнения за время гонки: звёзды, крипта и брейнроты минус выводы', done: null });
    if (g.needBrainrot) reqs.push(brainrotReq(g.needBrainrot));
    if (g.minDeposit > 0) reqs.push({ text: `В таблицу — от ${formatCoins(g.minDeposit)} B`, done: g.me.place !== null });
  } else if (g.kind === 'referral_race') {
    reqs.push({ text: 'Очки — друзья, пришедшие по твоей ссылке за время гонки', done: null });
    reqs.push({ text: `Друг засчитывается, когда пополнит от ${formatCoins(g.minDeposit)} B за время гонки`, done: null });
    if (g.needBrainrot) reqs.push(brainrotReq(g.needBrainrot));
  } else {
    if (g.minDeposit > 0) reqs.push({ text: `Пополнить от ${formatCoins(g.minDeposit)} B за время розыгрыша (у тебя ${formatCoins(Math.max(0, g.me.score))} B)`, done: g.me.score >= g.minDeposit });
    if (g.channel) reqs.push({ text: `Быть подписанным на ${g.channel.username} до итогов`, done: null });
    if (g.needBrainrot) reqs.push(brainrotReq(g.needBrainrot));
    reqs.push({ text: 'Нажать «Участвовать»', done: g.me.joined });
  }

  const finished = g.status === 'finished';
  const podium = [2, 1, 3].map((place) => g.prizes.find((p) => p.place === place)).filter((p): p is GiveawayPrize => !!p);
  const rest = g.prizes.filter((p) => p.place > 3);

  return (
    <section className="shows show" data-tone={KIND[g.kind].tone} aria-labelledby="gw-page-title">
      <a className="show-back" href={routeHref('giveaways')}>
        <Icon name="chevronLeft" size={18} /> Все розыгрыши
      </a>

      <header className="show-hero">
        <ShowArt g={g} catalog={catalog} />
        <span className="bill__kind">{GIVEAWAY_KIND_NAMES[g.kind]}</span>
        <h1 id="gw-page-title">{g.title}</h1>
        {g.description && <p>{g.description}</p>}
        <span className="show-hero__tape">
          <Timer g={g} />
        </span>
        <small className="show-hero__dates">
          {dateFmt.format(g.startsAt)} — {dateFmt.format(g.endsAt)} МСК
        </small>
      </header>

      <section className="show-prizes" aria-labelledby="gw-prizes-title">
        <h2 id="gw-prizes-title">
          Призы
          <span>
            на {formatCoins(prizeValue(g.prizes, catalog))} <Coin size={18} />
          </span>
        </h2>
        <ol className="show-podium">
          {podium.map((p) => {
            const b = catalog.byId.get(p.brainrotId);
            return (
              <li key={p.place} className={`is-${p.place}`}>
                {b && <BrainrotThumb brainrot={b} size={p.place === 1 ? 92 : 70} />}
                <b className="show-podium__name">{b?.name ?? p.brainrotId}</b>
                <span className="show-podium__step">
                  <i>{p.place}</i>
                  {b && (
                    <small>
                      {formatCoins(b.price)} <Coin size={13} />
                    </small>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
        {rest.length > 0 && (
          <ol className="show-rest" start={4}>
            {rest.map((p) => {
              const b = catalog.byId.get(p.brainrotId);
              return (
                <li key={p.place}>
                  <i>{p.place}</i>
                  {b && <BrainrotThumb brainrot={b} size={38} />}
                  <b>{b?.name ?? p.brainrotId}</b>
                  {b && (
                    <small>
                      {formatCoins(b.price)} <Coin size={13} />
                    </small>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {finished ? (
        <section className="show-board" aria-labelledby="gw-win-title">
          <SectionHead icon="crown" title="Победители" id="gw-win-title" />
          {g.me.place !== null && <p className="show-me is-win">Ты занял {g.me.place} место — приз уже в инвентаре.</p>}
          {g.winners.length === 0 ? (
            <p className="show-none">В этот раз никто не выполнил условия.</p>
          ) : (
            <ol className="rank-list">
              {g.winners.map((w) => (
                <PlayerRow key={w.place} p={w} kind={g.kind} prize={catalog.byId.get(w.brainrotId) ?? null} mine={g.me.place === w.place} />
              ))}
            </ol>
          )}
        </section>
      ) : race ? (
        <section className="show-board" aria-labelledby="gw-board-title">
          <SectionHead icon="medal" title="Таблица" count={`${g.field} ${plural(g.field, 'участник', 'участника', 'участников')}`} id="gw-board-title" />
          {meIn ? (
            <p className="show-me">
              <span>
                Ты на <b>{g.me.place} месте</b> · {scoreLabel(g.kind, g.me.score)}
                {g.me.place! <= g.prizes.length ? ' — в призах!' : ''}
              </span>
            </p>
          ) : (
            g.me.place === null && running && <p className="show-me">{g.kind === 'deposit_race' ? 'Тебя пока нет в таблице — пополни баланс, чтобы попасть.' : 'Тебя пока нет в таблице — пригласи друга.'}</p>
          )}
          {g.top.length === 0 ? (
            <p className="show-none">{g.status === 'upcoming' ? 'Таблица откроется со стартом.' : 'Пока никого — займи первое место!'}</p>
          ) : (
            <ol className="rank-list">
              {g.top.map((p) => (
                <PlayerRow key={p.place} p={p} kind={g.kind} prize={prizeOf(p.place)} mine={g.me.place === p.place} />
              ))}
            </ol>
          )}
        </section>
      ) : (
        <p className="show-field">
          <img src="/goo/rewards/drum.svg" alt="" width={68} height={64} loading="lazy" decoding="async" />
          <span>
            <b>
              {g.entries ?? 0} {plural(g.entries ?? 0, 'участник', 'участника', 'участников')}
            </b>
            победителей выберет случай в конце
          </span>
        </p>
      )}

      {(g.conditions || reqs.length > 0) && (
        <section className="show-how" aria-labelledby="gw-how-title">
          <h2 id="gw-how-title">Как участвовать</h2>
          <ul>
            {reqs.map((r) => (
              <li key={r.text} className={cx(r.done === true && 'is-done', r.done === false && 'is-todo')}>
                <i aria-label={r.done === true ? 'Выполнено' : undefined}>{r.done && <Icon name="check" size={15} />}</i>
                <span>{r.text}</span>
              </li>
            ))}
          </ul>
          {g.channel && running && (
            <button type="button" className="btn btn--sm" data-tone="sky" onClick={() => openTelegramLink(g.channel!.url)}>
              <Glyph name="send" size={22} /> {g.channel.username}
            </button>
          )}
          {g.conditions && <p>{g.conditions}</p>}
          {g.status === 'upcoming' && <p>Розыгрыш ещё не начался — очки начнут считаться со старта.</p>}
        </section>
      )}

      {running && (
        <Dock>
          {g.kind === 'draw' ? (
            <button type="button" className="btn btn--primary btn--lg" disabled={joining || g.me.joined} onClick={join}>
              {g.me.joined ? (
                <>
                  <Icon name="check" size={22} /> Ты участвуешь
                </>
              ) : joining ? (
                'Секунду…'
              ) : (
                <>
                  <Glyph name="ticket" size={28} /> Участвовать
                </>
              )}
            </button>
          ) : g.kind === 'referral_race' ? (
            <a className="btn btn--primary btn--lg" href={routeHref('referrals')}>
              <Glyph name="friends" size={28} /> Пригласить друзей
            </a>
          ) : (
            <button type="button" className="btn btn--gold btn--lg" onClick={() => openSheet('deposit')}>
              <Glyph name="sell" size={28} /> Пополнить и подняться
            </button>
          )}
        </Dock>
      )}
    </section>
  );
}
