import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Glyph } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { Ticket } from '../components/Ticket';
import { CaseCard } from '../components/goo/CaseCard';
import { Dock } from '../components/goo/Dock';
import { Scene } from '../components/goo/Scene';
import { SectionHead } from '../components/goo/SectionHead';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe } from '../api/queries';
import type { QuestGame, QuestView } from '../../shared/quests';
import { cx, formatCoins, plural } from '../lib/format';
import { routeHref, type RouteName } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { useNow } from '../lib/useNow';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';
import '../styles/goo/quests.css';

export const QUESTS_KEY = ['quests'] as const;
type QuestsState = { tickets: number; quests: QuestView[] };

/** Where a quest is played. */
const GAME_ROUTE: Record<QuestGame, RouteName> = {
  case: 'home',
  battle: 'battle',
  upgrade: 'upgrader',
  fuse: 'fuse',
  dice: 'dice',
  mines: 'mines',
  // «Дорога» is gone; a road quest still in a stored set leads home.
  road: 'home',
};

const ticketsWord = (n: number) => plural(n, 'тикет', 'тикета', 'тикетов');

/** «Сброс через 11ч 45м»: hours and minutes, days for the weekly ones. */
function resetIn(ms: number) {
  const m = Math.max(0, Math.floor(ms / 60_000));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  return d ? `${d}д ${h}ч` : `${h}ч ${m % 60}м`;
}

function progressText(q: QuestView) {
  const p = Math.min(q.progress, q.target);
  if (q.type === 'turnover' || q.type === 'deposit') return `${formatCoins(Math.max(0, p))} / ${formatCoins(q.target)} B`;
  return `${formatCoins(Math.max(0, p))}/${formatCoins(q.target)}`;
}

/**
 * «Задания» — the park's notice board (2027-01): three new daily quests every day and four weekly ones as pinned notes,
 * paid in tickets; tickets open the cases under the board. Daily ones reset at 00:00 MSK, weekly ones on Monday.
 * The dock takes every finished reward at once.
 */
export function Quests() {
  const now = useNow(30_000);
  const me = useMe();
  const catalog = useCatalog();
  const list = useQuery({ queryKey: QUESTS_KEY, queryFn: () => api<QuestsState>('/api/quests'), staleTime: 15_000 });
  const [busy, setBusy] = useState<string | null>(null);
  // The profile carries the balance (updated by every claim and every ticket case opening).
  const tickets = me.user.tickets;
  const ticketCases = catalog.cases.filter((c) => c.kind === 'tickets' && c.ticketPrice).sort((a, b) => a.ticketPrice! - b.ticketPrice!);

  /** Takes the rewards one after another (the server pays each on its own), one toast for all. */
  async function claim(list_: QuestView[]) {
    if (busy || !list_.length) return;
    let sum = 0;
    let failed: unknown = null;
    for (const q of list_) {
      setBusy(list_.length > 1 ? 'all' : q.id);
      try {
        const r = await act<QuestsState & { reward: number }>(`/api/quests/${q.id}/claim`);
        setMe(r.me);
        queryClient.setQueryData(QUESTS_KEY, { tickets: r.result.tickets, quests: r.result.quests });
        sum += r.result.reward;
      } catch (e) {
        failed = e;
        break;
      }
    }
    if (sum > 0) {
      sfx.cashout();
      haptic('success');
      toast(`${list_.length > 1 ? 'Награды забраны!' : 'Задание выполнено!'} +${sum} ${ticketsWord(sum)}`, 'success');
    }
    if (failed) {
      sfx.error();
      toast(errorMessage(failed), 'error');
      void list.refetch();
    }
    setBusy(null);
  }

  const quests = list.data?.quests ?? [];
  const isReady = (q: QuestView) => q.progress >= q.target && !q.claimed;
  const ready = quests.filter(isReady);
  const readySum = ready.reduce((n, q) => n + q.reward, 0);
  const groups = [
    { kind: 'daily' as const, title: 'Сегодня', items: quests.filter((q) => q.kind === 'daily') },
    { kind: 'weekly' as const, title: 'Неделя', items: quests.filter((q) => q.kind === 'weekly') },
  ];
  // The day's notes first; the week's when only they have something to take.
  const [picked, setPicked] = useState<'daily' | 'weekly' | null>(null);
  const tab = picked ?? (!groups[0]!.items.some(isReady) && groups[1]!.items.some(isReady) ? 'weekly' : 'daily');
  const group = groups.find((g) => g.kind === tab)!;
  const left = group.items.reduce((n, q) => n + (q.claimed ? 0 : q.reward), 0);
  const canOpen = ticketCases.filter((c) => c.ticketPrice! <= tickets).at(-1);
  const nearest = quests.filter((q) => q.progress < q.target).sort((a, b) => b.progress / b.target - a.progress / a.target)[0];

  return (
    <section className="qst" aria-labelledby="quests-title">
      <Scene art="quests" krash={{ x: 793, y: 49, w: 106, pose: 'peek', mood: ready.length ? 'wow' : 'idle' }}>
        <h1 id="quests-title">Задания</h1>
        <span className="qst__purse" data-tour="tickets">
          <Ticket size={30} />
          <span>
            <b>{formatCoins(tickets)}</b>
            <small>{ticketsWord(tickets)} у тебя</small>
          </span>
        </span>
      </Scene>

      <div className="qboard">
        <span className="qboard__roof" aria-hidden="true">
          <img src="/goo/rewards/board-roof.svg" alt="" width={400} height={92} decoding="async" />
        </span>
        <div className="qboard__frame">
          <div className="qboard__tabs" role="tablist" aria-label="Период">
            {groups.map((g) => {
              const n = g.items.filter(isReady).length;
              return (
                <button key={g.kind} type="button" role="tab" aria-selected={tab === g.kind} className={cx('qboard__tab', tab === g.kind && 'is-on')} onClick={() => setPicked(g.kind)}>
                  {g.title}
                  <small>
                    {g.items.filter((q) => q.progress >= q.target).length}/{g.items.length}
                  </small>
                  {n > 0 && <i aria-label={`Можно забрать: ${n}`}>{n}</i>}
                </button>
              );
            })}
          </div>
          {list.isPending && <p className="qboard__say">Вешаем листочки…</p>}
          {list.isError && (
            <p className="qboard__say">
              Задания не загрузились.
              <button type="button" className="btn btn--sm" onClick={() => void list.refetch()}>
                Ещё раз
              </button>
            </p>
          )}
          {group.items.length > 0 && (
            <p className="qboard__reset">
              <Icon name="clock" size={15} /> Новые через {resetIn((group.items[0]?.endsAt ?? 0) - now)}
              {left > 0 && (
                <span>
                  ещё до {formatCoins(left)} <Ticket size={17} />
                </span>
              )}
            </p>
          )}
          <ul className="qboard__notes" key={tab}>
            {group.items.map((q, i) => (
              <Note key={q.id} q={q} n={i} busy={busy} onClaim={() => void claim([q])} />
            ))}
          </ul>
        </div>
      </div>

      <SectionHead icon="ticket" title="Кейсы за тикеты" />
      <div className="qst__cases">
        {ticketCases.map((c) => {
          const short = c.ticketPrice! - tickets;
          return (
            <div key={c.id} className={cx('qst__case', short <= 0 && 'is-ready')}>
              <CaseCard kase={c} tone={short <= 0 ? 'lime' : 'grape'} />
              <span className="g-bar" aria-hidden="true">
                <i style={{ ['--f' as string]: Math.min(1, tickets / c.ticketPrice!) }} />
              </span>
              <small>{short <= 0 ? 'Хватает — открывай!' : `ещё ${formatCoins(short)} ${ticketsWord(short)}`}</small>
            </div>
          );
        })}
      </div>

      <a className="qst__pass" href={routeHref('pass')}>
        <img src="/goo/rewards/cart.svg" alt="" width={92} height={56} loading="lazy" decoding="async" />
        <span>
          <b>Батл пасс</b>
          <small>Каждое задание даёт ещё и опыт пасса</small>
        </span>
        <Icon name="chevronRight" size={20} />
      </a>

      <details className="qst__how">
        <summary>
          <Glyph name="info" size={24} /> Что считается
        </summary>
        <p>
          Считаются только платные ставки: бесплатные кейсы и подарочные ключи в задания не идут. «Задепай» считает пополнения недели за вычетом выводов. Тикеты не сгорают и тратятся только на кейсы за тикеты — монетами их не заменить. Монеты из
          тикет-кейсов падают прямо на баланс, брейнроты — в инвентарь. Время — московское.
        </p>
      </details>

      {ready.length > 0 ? (
        <Dock>
          <button type="button" className="btn btn--primary btn--lg" disabled={!!busy} onClick={() => void claim(ready)}>
            <Ticket size={28} /> {busy ? 'Забираем…' : ready.length > 1 ? `Забрать всё · +${formatCoins(readySum)}` : `Забрать · +${formatCoins(readySum)}`}
          </button>
        </Dock>
      ) : canOpen ? (
        <Dock>
          <a className="btn btn--primary btn--lg" href={routeHref('case', canOpen.id)}>
            <Glyph name="cases" size={28} /> Открыть «{canOpen.name}»
          </a>
        </Dock>
      ) : nearest ? (
        <Dock>
          <QuestGo q={nearest} big />
        </Dock>
      ) : null}
    </section>
  );
}

const PAPER = ['cream', 'sky', 'pink', 'lime'] as const;
const PIN = ['red', 'sun', 'sky', 'lime'] as const;

/** One pinned note: what to do, how far it is, the ticket it pays. */
function Note({ q, n, busy, onClaim }: { q: QuestView; n: number; busy: string | null; onClaim: () => void }) {
  const done = q.progress >= q.target;
  const share = Math.max(0, Math.min(1, q.progress / q.target));
  return (
    <li className={cx('qnote', `qnote--${PAPER[n % 4]}`, done && !q.claimed && 'is-ready', q.claimed && 'is-claimed')} style={{ ['--d' as string]: `${n * 60}ms` }}>
      <img className="qnote__pin" src={`/goo/rewards/pin-${PIN[n % 4]}.svg`} alt="" width={30} height={34} decoding="async" />
      <span className="qnote__art" aria-hidden="true">
        <img src={q.image} alt="" loading="lazy" decoding="async" width={64} height={64} />
      </span>
      <div className="qnote__what">
        <b>{q.name}</b>
        <p>
          {q.text}
          {q.caseName && !q.text.includes(q.caseName) && <> · «{q.caseName}»</>}
        </p>
      </div>
      <span className="qnote__pay" aria-label={`Награда: ${q.reward} ${ticketsWord(q.reward)}`}>
        +{q.reward}
        <Ticket size={20} />
      </span>
      <div className="qnote__foot">
        <span className="qnote__track">
          <span className="qnote__bar" role="progressbar" aria-valuemin={0} aria-valuemax={q.target} aria-valuenow={Math.max(0, Math.min(q.progress, q.target))} aria-label={q.name}>
            <i style={{ transform: `scaleX(${share})` }} />
          </span>
          <small>{progressText(q)}</small>
        </span>
        {q.claimed ? null : done ? (
          <button type="button" className="btn btn--primary btn--sm" disabled={!!busy} onClick={onClaim}>
            {busy === q.id ? '…' : 'Забрать'}
          </button>
        ) : (
          <QuestGo q={q} />
        )}
      </div>
      {q.claimed && <span className="qnote__stamp">Получено</span>}
    </li>
  );
}

/** The way to do a quest. */
function QuestGo({ q, big }: { q: QuestView; big?: boolean }) {
  const cls = cx('btn', big ? 'btn--lg' : 'btn--sm');
  if (q.type === 'deposit')
    return (
      <button type="button" className={cls} data-tone={big ? 'sun' : undefined} onClick={() => openSheet('deposit')}>
        Пополнить
      </button>
    );
  const [label, long, href] =
    q.type === 'friend'
      ? ['Позвать', 'Позвать друга', routeHref('referrals')]
      : q.type === 'case_open' && q.caseId
        ? ['Открыть', `Открыть «${q.caseName ?? 'кейс'}»`, routeHref('case', q.caseId)]
        : q.game
          ? ['Играть', `${q.name} — играть`, routeHref(GAME_ROUTE[q.game])]
          : ['', '', ''];
  if (!href) return null;
  return (
    <a className={cls} data-tone={big ? 'mint' : undefined} href={href}>
      {big ? long : label}
    </a>
  );
}
