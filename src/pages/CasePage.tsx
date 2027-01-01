import { useMemo, useRef, useState, type ReactNode } from 'react';
import '../styles/goo/case.css';
import { NICK_CASE_COOLDOWN_MS, NICK_TAG } from '../../shared/bonuses';
import { OPEN_COUNTS } from '../../shared/cases';
import { round2 } from '../../shared/money';
import { FREE_CASE_COOLDOWN_MS, type Brainrot, type CaseDef } from '../../shared/types';
import { ApiError, api, errorMessage } from '../api/client';
import { act, catalogQuery, queryClient, refreshCatalog, setMe, useCatalog, useMe, type Me } from '../api/queries';
import { CaseMachine, useCaseShow, type OpenMode } from '../components/CaseOpening';
import { Coin } from '../components/Coin';
import { DemoTag } from '../components/DemoTag';
import { EmptyState } from '../components/EmptyState';
import { FreeGate, freeGateReady, onlyShareLeft, refreshFreeGate, useChannelStep, useFreeGate, useFreeShare } from '../components/FreeGate';
import { Glyph } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { PriceChart, PriceTrend } from '../components/PriceChart';
import { Ticket } from '../components/Ticket';
import { CaseStage } from '../components/goo/CaseStage';
import { Dock } from '../components/goo/Dock';
import type { KrashMood } from '../components/goo/Krash';
import { SectionHead } from '../components/goo/SectionHead';
import { caseScene } from '../lib/caseScene';
import { copyText } from '../lib/copy';
import { cx, formatCoins, formatCountdown } from '../lib/format';
import { routeHref } from '../lib/router';
import { luckIcon } from '../lib/luck';
import { sfx } from '../lib/sound';
import { TIER_LABEL, tierOf } from '../lib/tier';
import { Countdown, useReached } from '../lib/useNow';
import { bfActive } from '../lib/winter';
import { useLayout } from '../store/layout';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';

const MODE_KEY = 'brainrotcrash:caseMode';
/** The speed button goes round these three. */
const MODES: Record<OpenMode, { label: string; icon: string; next: OpenMode }> = {
  slow: { label: 'Обычно', icon: 'clock', next: 'fast' },
  fast: { label: 'Быстро', icon: 'bolt', next: 'skip' },
  skip: { label: 'Сразу', icon: 'skip', next: 'slow' },
};

/** How many paid cases one press opens. */
const COUNT_KEY = 'brainrotcrash:caseCount';

function readMode(): OpenMode {
  try {
    const v = localStorage.getItem(MODE_KEY);
    return v === 'fast' || v === 'skip' ? v : 'slow';
  } catch {
    return 'slow';
  }
}

function readCount(): number {
  try {
    const v = Number(localStorage.getItem(COUNT_KEY));
    return (OPEN_COUNTS as readonly number[]).includes(v) ? v : 1;
  } catch {
    return 1;
  }
}

function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Preference just won't persist.
  }
}

type CaseDrop = { brainrotId: string; itemId: number | null; coins: number; demo?: boolean };

const newRequestId = () =>
  typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;

/** No answer at all (network, a proxy or Cloudflare error page): the opening may still have happened. */
const lostAnswer = (e: unknown) => e instanceof ApiError && (e.status === 0 || e.status >= 500 || e.code === 'error');

/**
 * Asks the server what press `requestId` gave: the spin plays as if the answer had come. A 404 means the opening
 * never happened (nothing was charged); null when the server can't be asked either.
 */
async function findOpening(requestId: string): Promise<{ result: CaseDrop & { drops?: CaseDrop[] }; me: Me } | null> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    await new Promise((ok) => setTimeout(ok, 700 * attempt));
    try {
      return await api<{ result: CaseDrop & { drops?: CaseDrop[] }; me: Me }>(`/api/case/opened/${requestId}`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) throw new ApiError(404, 'not_opened', 'Открытие не прошло — монеты не списаны, попробуй ещё раз', {});
    }
  }
  return null;
}

const Img = ({ name, size }: { name: string; size: number }) => <img src={`/goo/i/${name}.svg`} width={size} height={size} alt="" aria-hidden="true" draggable={false} />;

/** What is inside, dearest first: the top prize on a big plate, the rest around and below it. */
function Prizes({ prizes, mystery }: { prizes: Brainrot[]; mystery: boolean }) {
  return (
    <section className="cprizes" aria-labelledby="case-prizes">
      <SectionHead icon="chest" title="Что внутри" count={prizes.length} id="case-prizes" />
      {mystery && <p className="hint">Мистери: дроп скрыт до остановки</p>}
      <ul className="cprizes__grid">
        {prizes.map((b, i) => {
          const tier = tierOf(b.price);
          return (
            <li key={b.id} className={cx('cprize', `tier-${tier}`, i === 0 && 'is-top')}>
              {i === 0 && (
                <span className="cprize__crown">
                  <Glyph name="crown" size={44} />
                </span>
              )}
              <span className="cprize__art">
                <img src={b.image} alt="" loading="lazy" decoding="async" draggable={false} />
              </span>
              <b className="cprize__name">{b.name}</b>
              <span className="cprize__price">
                <Coin size={i === 0 ? 18 : 14} /> {formatCoins(b.price)}
              </span>
              <span className="visually-hidden">{TIER_LABEL[tier]}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** A floating price («Биткоин»): its last moves on a little exchange screen and the prices it goes between. */
function PriceScreen({ kase }: { kase: CaseDef }) {
  return (
    <div className="cticker" role="note">
      <div className="cticker__screen">
        {kase.priceHistory && kase.priceHistory.length > 1 && <PriceChart prices={kase.priceHistory} className="cticker__chart" />}
        <span className="cticker__now">
          <Coin size={18} /> <b>{formatCoins(kase.price)}</b>
          {kase.priceHistory && <PriceTrend prices={kase.priceHistory} />}
        </span>
      </div>
      <div className="cticker__row">
        {[...kase.priceCycle!]
          .sort((a, b) => b - a)
          .map((p) => (
            <span key={p} className="g-tag" data-tone={p === kase.price ? 'lime' : undefined}>
              {formatCoins(p)}
            </span>
          ))}
      </div>
      <p className="hint">Цена меняется каждые 5–10 минут. Шансы считаются от текущей цены, в среднем кейс отдаёт меньше, чем стоит.</p>
    </div>
  );
}

export function CasePage({ id }: { id: string }) {
  // Another case = another machine: a flight, a result or a sold stamp never moves over to it.
  return <CaseScreen key={id} id={id} />;
}

function CaseScreen({ id }: { id: string }) {
  const me = useMe();
  const catalog = useCatalog();
  const pc = useLayout().mode === 'pc';
  // No page-wide clock (it re-rendered the page and its 128-card reel every second): the cool-downs flip once, at their
  // moment (useReached), and the countdowns tick inside <Countdown> only.
  const freeCooled = useReached(me.user.freeCaseAt ? me.user.freeCaseAt + FREE_CASE_COOLDOWN_MS : 0);
  const nickCooled = useReached(me.user.nickCaseAt ? me.user.nickCaseAt + NICK_CASE_COOLDOWN_MS : 0);
  const luckOn = !useReached(me.luck?.until ?? 0);
  const [mode, setMode] = useState<OpenMode>(readMode);
  const [count, setCount] = useState(readCount);
  const [busy, setBusy] = useState(false);
  const [hop, setHop] = useState(0);
  const machine = useRef<HTMLDivElement>(null);
  const kase = catalog.caseById.get(id);
  const show = useCaseShow(kase);
  const freeReady = kase?.kind === 'free' && freeCooled;
  const gate = useFreeGate(freeReady);
  const shareLeft = freeReady && onlyShareLeft(gate.data);
  const freeShare = useFreeShare(shareLeft);
  const channel = useChannelStep(gate.data);

  const pool = useMemo(() => {
    if (!kase) return [];
    return kase.items.flatMap((i) => {
      const brainrot = catalog.byId.get(i.brainrotId);
      return brainrot ? [{ brainrot, weight: i.weight }] : [];
    });
  }, [kase, catalog.byId]);
  const prizes = useMemo(() => pool.map((p) => p.brainrot).sort((a, b) => b.price - a.price), [pool]);

  if (!kase) {
    return (
      <EmptyState
        title="Кейс не найден"
        text="Его убрали или ссылка старая."
        action={
          <a className="btn btn--primary" href="#/">
            Все кейсы
          </a>
        }
      />
    );
  }

  const free = kase.kind === 'free';
  const nick = kase.bonus === 'nick';
  const referral = kase.bonus === 'referral';
  // «Новогодний сезон»: winter cases open with keys (the shop, the calendar); the black case on a Black Friday only.
  const winterCase = kase.bonus === 'winter';
  const blackClosed = kase.bonus === 'black' && !bfActive(catalog.winter);
  const costless = kase.kind !== 'paid';
  // Ticket cases cost quest tickets, never coins.
  const ticketPrice = kase.kind === 'tickets' ? (kase.ticketPrice ?? 0) : 0;
  const ticketShort = ticketPrice ? Math.max(0, ticketPrice - me.user.tickets) : 0;
  const readyAt = free && me.user.freeCaseAt ? me.user.freeCaseAt + FREE_CASE_COOLDOWN_MS : nick && me.user.nickCaseAt ? me.user.nickCaseAt + NICK_CASE_COOLDOWN_MS : 0;
  const cooling = free ? !freeCooled : nick ? !nickCooled : false;
  // Several at once only for paid cases; gift, free and bonus openings go one by one.
  const n = costless ? 1 : count;
  const total = round2(kase.price * n);
  // Demo and own coins never mix in one payment (iteration 35): the bigger of the two pays.
  const spendable = Math.max(me.user.demoBalance, round2(me.user.balance - me.user.demoBalance));
  const missing = costless ? 0 : round2(total - spendable);
  const short = missing > 0;
  const frozen = !!me.user.frozen;
  const keys = me.caseKeys[kase.id] ?? 0;
  const gated = free && !cooling && !freeGateReady(gate.data);
  // Only the share left: the big button shares and opens in one tap.
  const shareAndOpen = gated && shareLeft;
  const limit = kase.limit ?? null;
  const soldOut = !!limit && limit.left <= 0;
  const spinning = show.phase === 'spin';
  const done = show.phase === 'result';
  const won = show.opening?.wins ?? [];

  // «Ещё раз» calls this with the result still in the window. The server takes one payment for all `times`.
  async function open(useKey: boolean, times = 1) {
    if (busy || spinning || !kase || show.justDone()) return;
    setBusy(true);
    // One id per press: a retry never opens twice, and an answer lost on the way can be looked up.
    const requestId = newRequestId();
    try {
      let r: { result: CaseDrop & { drops?: CaseDrop[] }; me: Me };
      try {
        r = await act<CaseDrop & { drops?: CaseDrop[] }>('/api/case/open', {
          caseId: kase.id,
          useKey,
          count: useKey ? 1 : times,
          requestId,
          // The price on screen: a floating price («Биткоин») may have moved, and then nothing is charged.
          expectedPrice: kase.price,
        });
      } catch (e) {
        const found = lostAnswer(e) ? await findOpening(requestId) : null;
        if (!found) throw e;
        r = found;
      }
      const got = r.result.drops ?? [r.result];
      // Paid and delivered already: a drop this app doesn't know yet (just added by an admin) means a stale
      // catalog, never a failed opening.
      let byId = catalog.byId;
      if (got.some((d) => !byId.has(d.brainrotId))) {
        const fresh = await queryClient.fetchQuery({ ...catalogQuery, staleTime: 0 });
        byId = new Map(fresh.brainrots.map((b) => [b.id, b]));
      }
      if (got.some((d) => !byId.has(d.brainrotId))) {
        setMe(r.me);
        toast('Дроп уже в инвентаре — обнови приложение, чтобы увидеть его', 'success');
        return;
      }
      const wins = got.map((d) => ({ won: byId.get(d.brainrotId)!, itemId: d.itemId }));
      sfx.open();
      setHop((h) => h + 1);
      show.start({ wins, demo: r.result.demo === true, count: wins.length, me: r.me, key: Date.now() }, mode);
      bringIntoView();
      // The next free opening asks for a new share; a limited case has fewer left.
      if (kase.kind === 'free' && !useKey) void refreshFreeGate();
      if (kase.limit) void refreshCatalog();
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      if (e instanceof ApiError && (e.code === 'need_channel' || e.code === 'need_share')) void refreshFreeGate();
      if (e instanceof ApiError && (e.code === 'price_changed' || kase.limit)) void refreshCatalog();
    } finally {
      setBusy(false);
    }
  }

  /** The window and its panel have to be on screen, above the dock: the prizes below may have been scrolled to. */
  function bringIntoView() {
    requestAnimationFrame(() => {
      const el = machine.current?.querySelector('.cmach');
      if (!el) return;
      const r = el.getBoundingClientRect();
      const css = getComputedStyle(document.documentElement);
      const px = (name: string) => Number.parseFloat(css.getPropertyValue(name)) || 0;
      const top = px('--head-h') + 18;
      const bottom = window.innerHeight - (pc ? 20 : px('--nav-h') + px('--dock-h') + px('--hud-h'));
      const by = r.bottom > bottom ? Math.min(r.bottom - bottom, Math.max(0, r.top - top)) : r.top < top ? r.top - top : 0;
      if (by) window.scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  }

  // «Поделиться и открыть»: the case opens as soon as the share counts.
  async function shareThenOpen() {
    if (await freeShare.run()) await open(false);
  }

  function chooseCount(c: number) {
    setCount(c);
    show.close();
    remember(COUNT_KEY, String(c));
  }

  function nextMode() {
    const m = MODES[mode].next;
    setMode(m);
    remember(MODE_KEY, m);
  }

  const again = done && !costless && won.length === n;
  const coin = <Coin size={20} />;

  // ---- the dock's big buttons: one thing to do in every state
  const payLabel: ReactNode = again ? (
    <>
      <span>Ещё раз за</span> {coin} {formatCoins(total)}
    </>
  ) : n > 1 ? (
    <>
      <span>Открыть</span> ×{n} <span>за</span> {coin} {formatCoins(total)}
    </>
  ) : (
    <>
      <span>Открыть за</span> {coin} {formatCoins(kase.price)}
    </>
  );

  let main: ReactNode = null;
  if (spinning) {
    main = (
      <button key="skip" type="button" className="btn btn--lg cdock__main" onClick={show.skip}>
        <Img name="skip" size={26} /> <span>Пропустить</span>
      </button>
    );
  } else if (soldOut) {
    main = (
      <button key="sold" type="button" className="btn btn--lg cdock__main" disabled>
        Разобрали
      </button>
    );
  } else if (winterCase) {
    main = keys === 0 && (
      <a key="winter" className="btn btn--primary btn--lg cdock__main" href={routeHref('winter')}>
        <Glyph name="key" size={26} /> <span>Взять ключ в лавке</span>
      </a>
    );
  } else if (blackClosed) {
    main = (
      <button key="black" type="button" className="btn btn--lg cdock__main" disabled>
        Только в Чёрную пятницу
      </button>
    );
  } else if (referral) {
    main = keys === 0 && (
      <a key="ref" className="btn btn--primary btn--lg cdock__main" href={routeHref('referrals')}>
        <Glyph name="friends" size={28} /> <span>Пригласить друга</span>
      </a>
    );
  } else if (ticketShort > 0) {
    main = keys === 0 && (
      <a key="tickets" className="btn btn--gold btn--lg cdock__main is-two" href={routeHref('quests')}>
        <span className="cdock__line">
          <span>Не хватает</span> <Ticket size={20} /> {formatCoins(ticketShort)}
        </span>
        <small>Тикеты дают за задания</small>
      </a>
    );
  } else if (short) {
    main = (
      <button key="short" type="button" className="btn btn--gold btn--lg cdock__main is-two" onClick={() => openSheet('deposit')}>
        <span className="cdock__line">
          <span>Не хватает</span> {coin} {formatCoins(missing)}
        </span>
        <small>{me.user.demoBalance > 0 && me.user.balance >= total ? 'Демо-монеты и свои не складываются' : 'Пополнить баланс'}</small>
      </button>
    );
  } else if (gated && !shareAndOpen) {
    // The next condition of the free case, done by the same big button.
    main = gate.isError && !gate.data ? (
      <button key="gate-retry" type="button" className="btn btn--lg cdock__main" onClick={() => void gate.refetch()}>
        Повторить проверку
      </button>
    ) : (
      <button key="gate" type="button" className="btn btn--primary btn--lg cdock__main" onClick={channel.act} disabled={frozen || !channel.next || channel.checking} data-tour="free-open">
        {channel.next === 'check' ? (
          <span>Проверить подписку</span>
        ) : channel.next ? (
          <>
            <Glyph name="megaphone" size={28} /> <span>Подписаться на канал</span>
          </>
        ) : (
          <span>Открыть бесплатно</span>
        )}
      </button>
    );
  } else {
    main = (
      <button
        key={again ? 'again' : 'open'}
        type="button"
        className={cx('btn btn--lg cdock__main', keys > 0 && !cooling ? 'btn--ghost' : 'btn--primary', again && 'g-pop')}
        onClick={() => void (shareAndOpen ? shareThenOpen() : open(false, n))}
        disabled={busy || cooling || frozen || freeShare.sharing}
        aria-busy={busy}
        data-tour={free ? 'free-open' : undefined}
      >
        {shareAndOpen ? (
          <>
            <Img name="share" size={26} /> <span>{freeShare.sharing ? 'Отправляем…' : 'Поделиться и открыть'}</span>
          </>
        ) : cooling ? (
          <>
            <Glyph name="clock" size={26} /> <span>Через</span> <Countdown to={readyAt} format={formatCountdown} />
          </>
        ) : busy ? (
          'Открываем…'
        ) : ticketPrice ? (
          <>
            <span>{done ? 'Ещё раз за' : 'Открыть за'}</span> <Ticket size={20} /> {formatCoins(ticketPrice)}
          </>
        ) : costless ? (
          'Открыть бесплатно'
        ) : (
          payLabel
        )}
      </button>
    );
  }

  const gift = !spinning && keys > 0 && (
    <button key="gift" type="button" className="btn btn--lg cdock__main cdock__gift" data-tone="pink" onClick={() => void open(true)} disabled={busy || frozen}>
      <Glyph name={winterCase ? 'key' : 'bonus'} size={28} />
      <span>{referral ? 'За друзей' : winterCase ? 'Открыть ключом' : 'Подарок'}</span> ×{keys}
      {(me.demoKeys?.[kase.id] ?? 0) > 0 && <DemoTag className="cdock__demo" />}
    </button>
  );

  const speed = (
    <button type="button" className={cx('cspeed', `is-${mode}`, !costless && 'cspeed--wide')} onClick={nextMode} disabled={spinning} aria-label={`Скорость открытия: ${MODES[mode].label}. Нажми, чтобы сменить`}>
      <Img name={MODES[mode].icon} size={24} />
      <span>{MODES[mode].label}</span>
    </button>
  );

  const controls = (
    <div className={cx('cdock', costless && 'is-row')}>
      {costless ? (
        speed
      ) : (
        <div className="cdock__row">
          <div className="ccount" role="radiogroup" aria-label="Сколько кейсов открыть за раз">
            {OPEN_COUNTS.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={count === c} className={cx('ccount__opt', count === c && 'is-on')} onClick={() => chooseCount(c)} disabled={spinning || busy}>
                x{c}
              </button>
            ))}
          </div>
          {speed}
        </div>
      )}
      <div className="cdock__go">
        {gift}
        {main}
      </div>
    </div>
  );

  const top = won.reduce((m, w) => Math.max(m, w.won.price), 0);
  const mood: KrashMood = spinning ? 'idle' : done ? (top > kase.price ? 'win' : 'idle') : cooling || soldOut || blackClosed ? 'sleep' : 'idle';

  const note: ReactNode = frozen
    ? 'Аккаунт заморожен — открывать кейсы нельзя'
    : free
      ? 'Бесплатный кейс — раз в 12 часов'
      : nick
        ? 'Кейс за ник — раз в 12 часов'
        : winterCase
          ? 'Ключи — в Зимней лавке, в календаре и за серию входов'
          : referral
            ? 'Один раз на аккаунт: за друга по твоей ссылке или за вход по ссылке друга'
            : ticketPrice
              ? 'Открывается за тикеты из заданий'
              : n > 1
                ? 'У каждого кейса свой дроп'
                : 'Листай призы пальцем';

  const scene = caseScene(kase, catalog.sections.find((x) => x.id === kase.sectionId)?.title);
  const tag = ticketPrice ? (
    <>
      <Ticket size={20} /> {formatCoins(ticketPrice)}
    </>
  ) : winterCase || referral ? (
    <>
      <Glyph name="key" size={22} /> <small>ключ</small>
    </>
  ) : costless ? (
    <small>даром</small>
  ) : (
    <>
      <Coin size={18} /> {formatCoins(kase.price)}
    </>
  );

  return (
    <section className={cx('cpage', pc && 'is-pc')} aria-labelledby="case-title" data-scene={scene}>
      <div className="cbooth" ref={machine}>
        <a className="cbooth__back" href={routeHref('home')} aria-label="Назад ко всем кейсам">
          <Icon name="chevronLeft" size={24} />
        </a>
        <CaseStage kase={kase} title={kase.name} tag={tag} mood={mood} watching={spinning} hop={hop}>
          {kase.badge && <span className={cx('cstage__badge', `is-${kase.badge}`)}>{kase.badge === 'new' ? 'Новый' : 'Новый вид'}</span>}
          {soldOut && <span className="cstamp cstage__sold">Разобрали</span>}
        </CaseStage>
        {limit && (
          <div className="climit" role="note">
            <Glyph name="limit" size={40} />
            <span className="climit__text">
              {soldOut ? (
                <b>Разобрали</b>
              ) : (
                <>
                  <span>Осталось</span> <b>{formatCoins(limit.left)}</b>
                </>
              )}{' '}
              <span>из</span> {formatCoins(limit.total)}
            </span>
            <span className="g-bar">
              <i style={{ '--f': Math.max(0, Math.min(1, limit.left / Math.max(1, limit.total))) } as React.CSSProperties} />
            </span>
          </div>
        )}
        {me.luck && luckOn && !costless && (
          <p className="cluck">
            <img src={luckIcon(me.luck.x)} alt="" width={30} height={30} /> <b>x{me.luck.x}</b> <span>удача · ещё</span> <Countdown to={me.luck.until} format={formatCountdown} />
          </p>
        )}
        <CaseMachine
          kase={kase}
          pool={pool}
          prizes={prizes}
          show={show}
          count={n}
          idle={
            <div className="cmach__idle">
              <p className="cmach__say">
                <span>{note}</span>
              </p>
              <button type="button" className="cmach__fair" onClick={() => openSheet('fair')}>
                <Glyph name="shield" size={24} /> <span>Честно</span>
              </button>
            </div>
          }
        />
        {pc ? controls : <Dock className="cdock-wrap">{controls}</Dock>}
      </div>

      <div className="cside">
        {free && !cooling && gate.data && <FreeGate gate={gate.data} channel={channel} share={freeShare} />}
        {free && !cooling && gate.isError && !gate.data && (
          <p className="hint" role="alert">
            Не удалось проверить условия бесплатного кейса.{' '}
            <button type="button" className="link-btn" onClick={() => void gate.refetch()}>
              Повторить
            </button>
          </p>
        )}
        {nick && !cooling && (
          <div className="cnick">
            <div className="cnick__badge">
              <span>Меня зовут</span>
              <p>
                {me.user.name.replace(new RegExp(`\\s*${NICK_TAG}$`, 'i'), '') || 'Игрок'} <b>{NICK_TAG}</b>
              </p>
            </div>
            <ol className="cnick__steps">
              <li>Скопируй тег</li>
              <li>Telegram → Настройки → Изменить профиль: допиши его в конец имени</li>
              <li>Вернись и открой кейс</li>
            </ol>
            <button type="button" className="btn btn--block" data-tone="sky" onClick={() => copyText(` ${NICK_TAG}`, `«${NICK_TAG}» скопирован`)}>
              <Icon name="copy" size={18} /> <span>Скопировать</span> {NICK_TAG}
            </button>
          </div>
        )}
        {kase.priceCycle && <PriceScreen kase={kase} />}
        <Prizes prizes={prizes} mystery={kase.mystery} />
      </div>
    </section>
  );
}
