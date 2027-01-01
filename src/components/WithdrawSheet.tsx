import { liveSocketOpen } from '../lib/socketState';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { BrainrotThumb } from './BrainrotCard';
import { Coin } from './Coin';
import { Glyph } from './Glyph';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { Krash, type KrashMood } from './goo/Krash';
import { Shelves, type LockerCell } from './goo/Locker';
import { FlowSteps, HelpLine, SheetPane } from './goo/SheetPane';
import { useHat } from './goo/hat';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe } from '../api/queries';
import type { WithdrawalView } from '../../server/withdrawals';
import { MAX_WITHDRAW_ITEMS, OPEN_WITHDRAW_STATUSES, WITHDRAW_STATUS_LABEL, exchangeOffers, exchangeable, formatMsk, inStock, wagerProblem, withdrawBlock, withdrawProblem, type ExchangeOffer } from '../../shared/withdraw';
import type { Brainrot } from '../../shared/types';
import { cx, formatCoins, plural } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { useNow } from '../lib/useNow';
import { toast } from '../store/toast';
import { closeWithdraw, openWithdraw, useUi } from '../store/ui';
import { copyText } from '../lib/copy';
import { navigate } from '../lib/router';
import { WagerMeter } from './Wager';
import '../styles/goo/money.css';

const NICK_KEY = 'brainrotcrash:robloxNick';
const SEEN_KEY = 'brainrotcrash:withdrawSeen';

export type Withdrawal = WithdrawalView;

export const isOpenWithdrawal = (w: Withdrawal | null | undefined): w is Withdrawal => !!w && OPEN_WITHDRAW_STATUSES.includes(w.status);

/** The player's latest withdrawal; refreshed live (topic «withdrawal») and every 30 s while one is open. */
export function useCurrentWithdrawal() {
  return useQuery({
    queryKey: ['withdrawal'],
    queryFn: () => api<Withdrawal | null>('/api/withdrawals/current'),
    // Status changes arrive over the live socket (topic «withdrawal»); the poll is the fallback.
    refetchInterval: (q) => (isOpenWithdrawal(q.state.data) ? (liveSocketOpen() ? 120_000 : 30_000) : false),
    staleTime: 60_000,
  });
}

function refreshWithdrawals() {
  void queryClient.invalidateQueries({ queryKey: ['withdrawal'] });
  void queryClient.invalidateQueries({ queryKey: ['withdrawals'] });
}

/** Several brainrots picked in the locker: the sheet opens with all of them (the store carries one id, the rest wait here). */
let pickedInLocker: number[] = [];
export function openWithdrawMany(ids: number[]) {
  pickedInLocker = ids.slice(0, MAX_WITHDRAW_ITEMS);
  openWithdraw(ids[0] ?? null);
}

const pieces = (n: number) => `${n} ${plural(n, 'брейнрот', 'брейнрота', 'брейнротов')}`;
const cents = (n: number) => Math.round(n * 100) / 100;

/** «Вывод»: a new request (pick brainrots, nick, send) or the open one with its status and «Отменить». */
export function WithdrawSheet() {
  const { withdraw } = useUi();
  const current = useCurrentWithdrawal();
  const open = isOpenWithdrawal(current.data) ? current.data : null;
  return (
    <Sheet open={withdraw.open} onClose={closeWithdraw} title={open ? `Вывод #${open.id}` : 'Вывод в Roblox'} className={cx('psheet', !open && 'psheet--sly')}>
      {withdraw.open && (open ? <WithdrawStatus w={open} /> : <WithdrawForm key={withdraw.preselect ?? 'none'} preselect={withdraw.preselect} />)}
    </Sheet>
  );
}

/** `demo`: an admin's demo gift or its win — never withdrawn or exchanged (iteration 35). */
type RowKind = 'ok' | 'swap' | 'junk' | 'demo';
const KIND_TEXT: Record<RowKind, { title: string; note?: string }> = {
  ok: { title: 'Можно вывести' },
  swap: { title: 'Сначала размен', note: 'этих сейчас нет в наличии' },
  junk: { title: 'Только продать', note: 'слишком дешёвые для вывода' },
  demo: { title: 'Демо', note: 'играть можно, вывести нельзя' },
};
const KINDS: RowKind[] = ['ok', 'swap', 'junk', 'demo'];

function WithdrawForm({ preselect }: { preselect: number | null }) {
  const me = useMe();
  const catalog = useCatalog();
  const rules = me.withdrawRules;
  const [picked, setPicked] = useState<number[]>(() => {
    const many = pickedInLocker;
    return preselect === null ? [] : many.includes(preselect) ? many : [preselect];
  });
  useEffect(() => () => void (pickedInLocker = []), []);
  const [step, setStep] = useState<'pick' | 'swap' | 'send'>('pick');
  // Never prefilled (2026-11-04: a remembered nick showed up for another account on the same device); the old one is wiped.
  const [nick, setNick] = useState(() => {
    try {
      localStorage.removeItem(NICK_KEY);
    } catch {
      // Storage blocked: nothing to wipe.
    }
    return '';
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const stock = useMemo(() => inStock(catalog.brainrots, rules), [catalog.brainrots, rules]);

  // Dearest first inside each group; the groups are «вывести», «размен», «продать», «демо».
  const rows = useMemo(
    () =>
      me.inventory
        .filter((i) => !i.withdrawalId && catalog.byId.has(i.brainrotId))
        .map((item) => {
          const b = catalog.byId.get(item.brainrotId)!;
          const kind: RowKind = item.demo ? 'demo' : !withdrawBlock(b, rules) ? 'ok' : exchangeable(b, rules) ? 'swap' : 'junk';
          return { item, b, kind };
        })
        .sort((x, y) => y.b.price - x.b.price),
    [me.inventory, catalog.byId, rules],
  );
  const chosen = rows.filter((r) => picked.includes(r.item.id) && r.kind !== 'junk' && r.kind !== 'demo');
  const ready = chosen.filter((r) => r.kind === 'ok');
  const toSwap = chosen.filter((r) => r.kind === 'swap');
  const total = cents(ready.reduce((s, r) => s + r.b.price, 0));
  const problem = toSwap.length ? null : withdrawProblem(ready.map((r) => r.b), rules);
  // «Отыгрыш» (iteration 36): the server refuses the request until it is played out; exchanging still works.
  const unplayed = wagerProblem(me.user.wager);

  function toggle(id: number) {
    setError(null);
    setPicked((list) => {
      if (list.includes(id)) return list.filter((x) => x !== id);
      if (list.length >= MAX_WITHDRAW_ITEMS) {
        toast(`За один вывод — до ${MAX_WITHDRAW_ITEMS} брейнротов`);
        return list;
      }
      return [...list, id];
    });
    sfx.tap();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (step === 'pick') {
      if (toSwap.length) setStep('swap');
      else if (problem || unplayed) {
        sfx.error();
        setError(problem ?? unplayed);
      } else setStep('send');
      return;
    }
    if (step === 'swap') return;
    const stop = toSwap.length ? 'Сначала разменяй брейнротов, которых нет в наличии' : (problem ?? unplayed ?? (/^[A-Za-z0-9_]{3,20}$/.test(nick) ? null : 'Ник в Roblox: латиница, цифры и _ (3–20 символов)'));
    if (stop) {
      sfx.error();
      setError(stop);
      return;
    }
    setBusy(true);
    try {
      const r = await act<Withdrawal>('/api/withdrawals', { itemIds: ready.map((c) => c.item.id), robloxNick: nick });
      setMe(r.me);
      queryClient.setQueryData(['withdrawal'], r.result);
      void queryClient.invalidateQueries({ queryKey: ['withdrawals'] });
      sfx.coin();
      haptic('success');
      toast('Заявка на вывод отправлена — подбираем время', 'success');
    } catch (err) {
      sfx.error();
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!rows.length) {
    return (
      <SheetPane
        foot={
          <button
            type="button"
            className="btn btn--primary btn--lg btn--block"
            onClick={() => {
              closeWithdraw();
              navigate('home');
            }}
          >
            К кейсам
          </button>
        }
      >
        <div className="pstate">
          <Scene tone="grape" mood="sleep" />
          <p className="pstate__title">Выводить пока нечего</p>
          <p className="pstate__text">Выиграй брейнрота в кейсе или апгрейдере — его можно будет забрать в Roblox.</p>
        </div>
      </SheetPane>
    );
  }

  if (step === 'swap' && toSwap.length) {
    return (
      <ExchangePane
        // A new selection starts again from the best offer.
        key={toSwap.map((r) => r.item.id).join(',')}
        items={toSwap.map((r) => ({ id: r.item.id, brainrot: r.b }))}
        stock={stock}
        onBack={() => setStep('pick')}
        onDone={(newIds) => {
          // The exchanged brainrots leave; what came in is picked for the withdrawal right away.
          setPicked((list) => [...list.filter((id) => !toSwap.some((r) => r.item.id === id)), ...newIds].slice(0, MAX_WITHDRAW_ITEMS));
          setError(null);
          setStep('pick');
        }}
      />
    );
  }

  const ruleText = `Вывод — от ${rules.minItems} ${plural(rules.minItems, 'брейнрота', 'брейнротов', 'брейнротов')} или на ${formatCoins(rules.minValue)} B`;

  if (step === 'send' && ready.length) {
    return (
      <SheetPane
        onSubmit={submit}
        foot={
          <>
            {error && <p className="pane__err" role="alert">{error}</p>}
            <div className="g-row">
              <BackButton onClick={() => setStep('pick')} />
              <button type="submit" className="btn btn--primary btn--lg g-grow" disabled={busy || !!unplayed}>
                <Glyph name="send" size={24} /> {busy ? 'Отправляем…' : 'Отправить заявку'}
              </button>
            </div>
          </>
        }
      >
        <FlowSteps steps={['Выбери', 'Отправь', 'Забери']} at={1} />
        <div className="crate" data-private="money">
          <div className="crate__items">
            {ready.slice(0, 5).map((r) => (
              <img key={r.item.id} src={r.b.image} alt="" />
            ))}
            {ready.length > 5 && <b>+{ready.length - 5}</b>}
          </div>
          <p className="crate__label">
            {pieces(ready.length)} · {formatCoins(total)} <Coin size={17} />
          </p>
        </div>
        <label className="pf">
          <span className="pf__label">Твой ник в Roblox</span>
          <span className={cx('pf__box', error && 'is-bad')}>
            <input
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="send"
              value={nick}
              placeholder="Nickname"
              data-private="account"
              onChange={(e) => {
                setNick(e.target.value.trim().slice(0, 20));
                setError(null);
              }}
            />
          </span>
          <span className="pf__hint">На этот ник бот отдаст брейнротов — проверь каждую букву</span>
        </label>
        <HelpLine
          more={
            <>
              <p>Админ назначит время и бота для трейда — придёт сообщение в бот.</p>
              <p>До трейда брейнроты стоят в шкафчике с лентой «на выводе»: продать или поставить их нельзя, но вывод можно отменить.</p>
            </>
          }
        >
          Что будет после отправки
        </HelpLine>
      </SheetPane>
    );
  }

  const cell = ({ item, b, kind }: (typeof rows)[number]): LockerCell => ({
    key: item.id,
    b,
    demo: kind === 'demo',
    selected: picked.includes(item.id) && kind !== 'junk' && kind !== 'demo',
    disabled: kind === 'junk' || kind === 'demo' || busy,
    onTap: () => toggle(item.id),
  });

  return (
    <SheetPane
      onSubmit={submit}
      foot={
        <>
          {chosen.length > 0 && (
            <div className="wsum" data-private="money">
              <span>
                <b>{toSwap.length ? `На размен ${toSwap.length}` : pieces(ready.length)}</b> · {formatCoins(toSwap.length ? cents(toSwap.reduce((s, r) => s + r.b.price, 0)) : total)} <Coin size={16} />
              </span>
              <button type="button" className="link-btn" onClick={() => setPicked([])}>
                Сбросить
              </button>
            </div>
          )}
          {(error ?? (ready.length > 0 ? problem : null)) && (
            <p className="pane__err" role="status">
              {error ?? problem}
            </p>
          )}
          <button type="submit" className={cx('btn btn--lg btn--block', !toSwap.length && 'btn--primary')} data-tone={toSwap.length ? 'sun' : undefined} disabled={busy || !chosen.length || (!toSwap.length && (!!problem || !!unplayed))}>
            {toSwap.length ? (
              <>
                <Glyph name="swap" size={24} /> Разменять
              </>
            ) : !chosen.length ? (
              'Выбери брейнротов'
            ) : unplayed ? (
              <>
                <Glyph name="lock" size={22} /> {`Сначала отыграй ${formatCoins(me.user.wager.left)} B`}
              </>
            ) : (
              'Дальше'
            )}
          </button>
        </>
      }
    >
      <WagerMeter
        wager={me.user.wager}
        rules={rules}
        onPlay={() => {
          closeWithdraw();
          navigate('home');
        }}
      />
      <HelpLine
        more={
          <>
            <p>Брейнротов дешевле {formatCoins(rules.minItemPrice)} B вывести нельзя — их можно продать или поставить в игре.</p>
            <p>Тех, кого нет в наличии, можно разменять на тех, кто есть: сдача придёт монетами.</p>
          </>
        }
      >
        {ruleText}
      </HelpLine>
      {stock.length > 0 && (
        <section className="wstock" aria-label="Сейчас в наличии">
          <h3>Сейчас в наличии</h3>
          <div className="wstock__row">
            {stock.map((b) => (
              <span key={b.id} className="wstock__one">
                <img src={b.image} alt="" loading="lazy" decoding="async" />
                <span>{b.name}</span>
                <b>
                  {formatCoins(b.price)} <Coin size={12} />
                </b>
              </span>
            ))}
          </div>
        </section>
      )}
      {KINDS.map((kind) => {
        const list = rows.filter((r) => r.kind === kind);
        if (!list.length) return null;
        return (
          <section key={kind} className={cx('wgroup', `is-${kind}`)}>
            <h3>
              {KIND_TEXT[kind].title} <i>{list.length}</i>
              {KIND_TEXT[kind].note && <small>{KIND_TEXT[kind].note}</small>}
            </h3>
            <div className="wgroup__box">
              <Shelves cells={list.map(cell)} />
            </div>
          </section>
        );
      })}
    </SheetPane>
  );
}

const BackButton = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className="icon-btn wback" aria-label="Назад" onClick={onClick}>
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </button>
);

/**
 * «Размен»: ready-made offers (closest fit first, then one kind each) and steppers to adjust; the change is paid to the
 * balance.
 */
function ExchangePane({ items, stock, onDone, onBack }: { items: { id: number; brainrot: Brainrot }[]; stock: Brainrot[]; onDone: (newIds: number[]) => void; onBack: () => void }) {
  const value = cents(items.reduce((s, i) => s + i.brainrot.price, 0));
  const offers = useMemo(() => exchangeOffers(value, stock), [value, stock]);
  const [take, setTake] = useState<Record<string, number>>(() => Object.fromEntries((offers[0]?.take ?? []).map((t) => [t.brainrotId, t.count])));
  const [busy, setBusy] = useState(false);
  const priceOf = (id: string) => stock.find((b) => b.id === id)?.price ?? 0;
  const count = Object.values(take).reduce((a, b) => a + b, 0);
  const totalTake = cents(Object.entries(take).reduce((s, [id, n]) => s + priceOf(id) * n, 0));
  const change = cents(value - totalTake);
  const sameAs = (o: ExchangeOffer) => o.take.length === Object.values(take).filter((n) => n > 0).length && o.take.every((t) => take[t.brainrotId] === t.count);

  function step(id: string, d: number) {
    const next = Math.max(0, (take[id] ?? 0) + d);
    const nextTotal = totalTake + d * priceOf(id);
    if (d > 0 && (nextTotal > value + 0.001 || count >= MAX_WITHDRAW_ITEMS)) {
      sfx.error();
      return;
    }
    sfx.tick();
    setTake((t) => ({ ...t, [id]: next }));
  }

  async function exchange() {
    setBusy(true);
    try {
      const r = await act<{ itemIds: number[]; change: number }>('/api/withdrawals/exchange', {
        itemIds: items.map((i) => i.id),
        take: Object.entries(take)
          .filter(([, n]) => n > 0)
          .map(([brainrotId, n]) => ({ brainrotId, count: n })),
      });
      setMe(r.me);
      sfx.coin();
      haptic('success');
      toast(`Размен готов${r.result.change > 0 ? ` — сдача ${formatCoins(r.result.change)} B на балансе` : ''}`, 'success');
      onDone(r.result.itemIds);
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  const give = (
    <div className="xch__side">
      <span className="xch__cap">Отдаёшь</span>
      <div className="xch__pile">
        {items.slice(0, 4).map((i) => (
          <img key={i.id} src={i.brainrot.image} alt={i.brainrot.name} title={i.brainrot.name} />
        ))}
        {items.length > 4 && <b>+{items.length - 4}</b>}
      </div>
      <b className="xch__sum">
        {formatCoins(value)} <Coin size={15} />
      </b>
    </div>
  );

  if (!offers.length) {
    return (
      <SheetPane
        foot={
          <button type="button" className="btn btn--lg btn--block" onClick={onBack}>
            Выбрать ещё
          </button>
        }
      >
        <div className="pstate">
          <Scene tone="orange" mood="sad" />
          <p className="pstate__title">На размен не хватает</p>
          <p className="pstate__text">{formatCoins(value)} B — меньше самого дешёвого брейнрота из наличия. Добавь ещё брейнротов или продай этих.</p>
        </div>
      </SheetPane>
    );
  }

  return (
    <SheetPane
      foot={
        <div className="g-row">
          <BackButton onClick={onBack} />
          <button type="button" className="btn btn--gold btn--lg g-grow" disabled={busy || count === 0} onClick={exchange}>
            <Glyph name="swap" size={24} /> {busy ? 'Меняем…' : 'Разменять'}
          </button>
        </div>
      }
    >
      <div className="xch">
        {give}
        <img className="xch__arrows" src="/goo/prof/way-trade.svg" width={58} height={51} alt="" />
        <div className="xch__side is-get">
          <span className="xch__cap">Получаешь</span>
          <div className="xch__pile">
            {Object.entries(take)
              .filter(([, n]) => n > 0)
              .slice(0, 4)
              .map(([id, n]) => {
                const b = stock.find((x) => x.id === id);
                return b ? (
                  <span key={id}>
                    <img src={b.image} alt={b.name} title={b.name} />
                    {n > 1 && <i>×{n}</i>}
                  </span>
                ) : null;
              })}
            {count === 0 && <em>выбери ниже</em>}
          </div>
          <b className="xch__sum">
            {formatCoins(totalTake)} <Coin size={15} />
          </b>
          <small>
            + сдача {formatCoins(change)} B
          </small>
        </div>
      </div>
      {offers.length > 1 && (
        <div className="xoffers" role="group" aria-label="Варианты размена">
          {offers.slice(0, 4).map((o, i) => (
            <button
              key={i}
              type="button"
              className={cx('xoffer', sameAs(o) && 'is-on')}
              aria-pressed={sameAs(o)}
              onClick={() => {
                sfx.tap();
                setTake(Object.fromEntries(o.take.map((t) => [t.brainrotId, t.count])));
              }}
            >
              <span className="xoffer__take">
                {o.take.map((t) => {
                  const b = stock.find((x) => x.id === t.brainrotId)!;
                  return (
                    <span key={t.brainrotId}>
                      <img src={b.image} alt={b.name} />
                      {t.count > 1 && <b>×{t.count}</b>}
                    </span>
                  );
                })}
              </span>
              <small>сдача {formatCoins(o.change)} B</small>
            </button>
          ))}
        </div>
      )}
      <ul className="xlist">
        {stock
          .filter((b) => b.price <= value + 0.001)
          .map((b) => (
            <li key={b.id}>
              <BrainrotThumb brainrot={b} size={44} />
              <span className="xlist__name">
                {b.name}
                <small>{formatCoins(b.price)} B</small>
              </span>
              <span className="stepper">
                <button type="button" aria-label={`Меньше: ${b.name}`} disabled={!take[b.id] || busy} onClick={() => step(b.id, -1)}>
                  −
                </button>
                <b>{take[b.id] ?? 0}</b>
                <button type="button" aria-label={`Больше: ${b.name}`} disabled={busy || totalTake + b.price > value + 0.001 || count >= MAX_WITHDRAW_ITEMS} onClick={() => step(b.id, 1)}>
                  +
                </button>
              </span>
            </li>
          ))}
      </ul>
    </SheetPane>
  );
}

/** Крашик on a sunburst: the picture of a state that fills a sheet. */
export function Scene({ tone, mood, children }: { tone: string; mood: KrashMood; children?: ReactNode }) {
  const hat = useHat();
  return (
    <div className="pstate__art g-rays" data-tone={tone}>
      <Krash pose="stand" mood={mood} hat={hat} />
      {children}
    </div>
  );
}

// ---------- The open request: a little railway ----------

const STOPS = [
  { id: 'pending', label: 'Подбор', icon: 'search' },
  { id: 'scheduled', label: 'Время', icon: 'clock' },
  { id: 'trading', label: 'Трейд', icon: 'swap' },
  { id: 'done', label: 'Готово', icon: 'trophy' },
] as const;
const RIDE_MOOD: Record<Withdrawal['status'], KrashMood> = { pending: 'idle', scheduled: 'wow', trading: 'win', expired: 'sad', done: 'win', rejected: 'sad', cancelled: 'sleep' };

/** Крашик carries the brainrots in a cart from stop to stop; `at` is where the request really is. */
function Ride({ status }: { status: Withdrawal['status'] }) {
  const hat = useHat();
  const at = status === 'expired' ? 2 : Math.max(0, STOPS.findIndex((s) => s.id === status));
  return (
    <div className={cx('ride', `is-${status}`)}>
      <div className="ride__sky" aria-hidden="true">
        <div className="ride__cart" style={{ left: `${12.5 + at * 25}%` }}>
          <Krash pose="peek" mood={RIDE_MOOD[status]} hat={hat} />
          <svg viewBox="0 0 96 50">
            <g stroke="#1c0d31" strokeWidth="4.500" strokeLinejoin="round">
              <path d="M6 5 H90 L82 35 H14 Z" fill="var(--red)" />
              <path d="M70 7 H88 L81 33 H64 Z" fill="var(--red-lo)" stroke="none" />
              <path d="M6 5 H90 L82 35 H14 Z" fill="none" />
              <path d="M10 18 H86" stroke="var(--sun)" strokeWidth="5" />
              <circle cx="28" cy="38" r="9" fill="var(--stone)" />
              <circle cx="68" cy="38" r="9" fill="var(--stone)" />
            </g>
          </svg>
        </div>
      </div>
      <ol className="ride__stops" aria-label={`Статус: ${WITHDRAW_STATUS_LABEL[status]}`}>
        {STOPS.map((s, i) => (
          <li key={s.id} className={cx(i < at && 'is-done', i === at && 'is-now')} aria-current={i === at ? 'step' : undefined}>
            <i>{i < at ? '✓' : <Glyph name={s.icon} size={24} />}</i>
            {s.label}
          </li>
        ))}
      </ol>
    </div>
  );
}

function WithdrawStatus({ w }: { w: Withdrawal }) {
  const catalog = useCatalog();
  const [busy, setBusy] = useState(false);

  async function cancel() {
    setBusy(true);
    try {
      const r = await act<Withdrawal>(`/api/withdrawals/${w.id}/cancel`);
      setMe(r.me);
      refreshWithdrawals();
      sfx.tap();
      toast('Вывод отменён — брейнроты снова в инвентаре', 'success');
      closeWithdraw();
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SheetPane
      foot={
        w.canCancel ? (
          <button type="button" className="btn btn--ghost btn--block" disabled={busy} onClick={cancel}>
            Отменить и вернуть брейнротов
          </button>
        ) : (
          <p className="pane__note">Трейд начался — отменить уже нельзя. Вопросы: /paysupport в боте</p>
        )
      }
    >
      <Ride status={w.status} />
      <div className="wsay">
        {w.status === 'pending' && (
          <>
            <b>Ищем время и бота</b>
            <p>Админ назначит трейд — придёт сообщение в бот. Приложение можно закрыть.</p>
          </>
        )}
        {w.status === 'scheduled' && w.scheduledAt && (
          <>
            <b>Трейд {formatMsk(w.scheduledAt)}</b>
            <p>За 5 минут напомним. Трейд будешь кидать на ник:</p>
            {w.botNick && <BotNick nick={w.botNick} />}
          </>
        )}
        {w.status === 'trading' && (
          <>
            <b>Твоя очередь!</b>
            <p>Кинь трейд в Roblox на этот ник:</p>
            <BotNick nick={w.botNick ?? ''} />
            {w.deadline && <TradeClock until={w.deadline} />}
          </>
        )}
        {w.status === 'expired' && (
          <>
            <b>Время на трейд вышло</b>
            <p>Админ назначит новое время или вернёт брейнротов.{w.canCancel ? ' Можно и самому забрать их обратно.' : ''}</p>
          </>
        )}
      </div>
      <div className="wgroup">
        <h3>
          В тележке <i>{w.items.reduce((s, i) => s + i.count, 0)}</i>
          <small data-private="money">
            {formatCoins(w.value)} B · ник {w.robloxNick}
          </small>
        </h3>
        <ul className="wlist">
          {w.items.map((i) => {
            const b = catalog.byId.get(i.brainrotId);
            return (
              <li key={i.brainrotId}>
                {b && <BrainrotThumb brainrot={b} size={44} />}
                <span>
                  {i.name}
                  {i.count > 1 && <em> ×{i.count}</em>}
                </span>
                <b>
                  {formatCoins(i.price * i.count)} <Coin size={15} />
                </b>
              </li>
            );
          })}
        </ul>
      </div>
    </SheetPane>
  );
}

/** Only the clock re-renders each second. */
export function TradeClock({ until }: { until: number }) {
  const now = useNow(1000);
  const left = Math.max(0, until - now);
  return (
    <span className="tclock" role="timer">
      <Glyph name="stopwatch" size={26} /> {Math.floor(left / 60_000)}:{String(Math.floor((left % 60_000) / 1000)).padStart(2, '0')}
    </span>
  );
}

export function BotNick({ nick }: { nick: string }) {
  return (
    <button type="button" className="botn" onClick={() => copyText(nick, 'Ник скопирован')} aria-label={`Скопировать ник ${nick}`}>
      <Glyph name="robot" size={30} /> <b>{nick}</b> <Icon name="copy" size={18} />
    </button>
  );
}

const POP_TITLE: Partial<Record<Withdrawal['status'], string>> = { trading: 'Твоя очередь!', expired: 'Время вышло', done: 'Вывод выполнен', rejected: 'Вывод отклонён' };

/**
 * Pops up when the withdrawal changes in a way the player must see right now: it's their turn (bot nick and a
 * 5-minute timer), the time ran out, it was withdrawn or rejected. Each change is shown once.
 */
export function WithdrawalWatcher() {
  const current = useCurrentWithdrawal();
  const [shown, setShown] = useState<Withdrawal | null>(null);
  const w = current.data ?? null;

  useEffect(() => {
    if (!w || !['trading', 'expired', 'done', 'rejected'].includes(w.status)) return;
    const key = `${w.id}:${w.status}`;
    let seen: string[] = [];
    try {
      seen = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as string[];
    } catch {
      seen = [];
    }
    // Finished requests older than a day aren't news any more.
    if (seen.includes(key) || (w.status !== 'trading' && Date.now() - w.updatedAt > 86_400_000)) return;
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, key].slice(-20)));
    } catch {
      // Then it may show once more after a reload.
    }
    setShown(w);
    if (w.status === 'done') sfx.bigWin();
    else if (w.status === 'trading') sfx.whoosh();
    else sfx.error();
    haptic(w.status === 'done' ? 'success' : w.status === 'trading' ? 'tap' : 'error');
    void queryClient.invalidateQueries({ queryKey: ['me'] });
    void queryClient.invalidateQueries({ queryKey: ['withdrawals'] });
  }, [w]);

  const live = shown && w && w.id === shown.id ? w : shown;
  return (
    <Sheet open={!!live} onClose={() => setShown(null)} title={live ? (POP_TITLE[live.status] ?? '') : ''} className={cx('psheet', live && (live.status === 'done' || live.status === 'trading') && 'psheet--win')}>
      {live &&
        (live.status === 'trading' ? (
          <WithdrawStatus w={live} />
        ) : (
          <SheetPane
            foot={
              <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => setShown(null)}>
                Понятно
              </button>
            }
          >
            <div className="pstate">
              <Scene tone={live.status === 'done' ? 'lime' : live.status === 'expired' ? 'orange' : 'red'} mood={live.status === 'done' ? 'win' : 'sad'} />
              {live.status === 'done' && (
                <p className="pstate__sum" data-private="money">
                  {formatCoins(live.value)} <Coin size={32} />
                </p>
              )}
              <p className="pstate__text">
                {live.status === 'expired' && `За 5 минут трейд по выводу #${live.id} не состоялся. Брейнроты пока на выводе — админ назначит новое время или вернёт их.`}
                {live.status === 'done' && `Вывод #${live.id} уже в Roblox — проверь инвентарь!`}
                {live.status === 'rejected' && `Вывод #${live.id} отклонён — брейнроты вернулись в шкафчик.${live.note ? ` Причина: ${live.note}` : ''}`}
              </p>
            </div>
          </SheetPane>
        ))}
    </Sheet>
  );
}
