import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { BrainrotDeposit } from './BrainrotDeposit';
import { Coin } from './Coin';
import { Glyph } from './Glyph';
import { Sheet } from './Sheet';
import { PromoField, usePromoCheck } from './goo/PromoField';
import { SheetPane } from './goo/SheetPane';
import { api, errorMessage } from '../api/client';
import { queryClient, useMe } from '../api/queries';
import { STARS_MAX, STARS_MIN, depositBonus, starsToCoins } from '../../shared/stars';
import { rubToCoins } from '../../shared/crypto';
import { cx, formatCoins, plural } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic, openInvoice, openTelegramLink } from '../lib/telegram';
import { toast } from '../store/toast';
import { closeSheet, useUi } from '../store/ui';
import { DepositGifts as Gifts, DepositWagerNote, useDepositExtras } from './Wager';
import { Scene } from './WithdrawSheet';
import '../styles/goo/money.css';

/** «Крипта» is hidden (2026-11-04, the owner); the form and the server stay ready: true brings the third way back. */
const CRYPTO_TAB: boolean = false;

type Tab = 'stars' | 'crypto' | 'trade';

interface Invoice {
  orderId: number;
  link: string;
  stars: number;
  coins: number;
  bonus: number;
  percent: number;
}

interface OrderStatus {
  orderId: number;
  status: 'pending' | 'paid';
  stars: number;
  coins: number;
  bonus: number;
  percent: number;
}

type Phase =
  | { kind: 'form' }
  | { kind: 'confirming'; orderId: number; external: boolean }
  | { kind: 'done'; order: OrderStatus }
  | { kind: 'late' }
  | { kind: 'crypto'; orderId: number; url: string }
  | { kind: 'cryptoDone'; order: CryptoOrder };

export function DepositSheet() {
  const { sheet } = useUi();
  const open = sheet === 'deposit';
  const [tab, setTab] = useState<Tab>('stars');
  const [phase, setPhase] = useState<Phase>({ kind: 'form' });

  useEffect(() => {
    if (!open) {
      setPhase({ kind: 'form' });
      return;
    }
    // An open brainrot request (or a result the player hasn't seen) takes over the sheet.
    void queryClient
      .fetchQuery({ queryKey: ['itemDeposit'], queryFn: () => api<{ status: string } | null>('/api/item-deposits/current'), staleTime: 0 })
      .then((d) => {
        if (d && ['searching', 'trading'].includes(d.status)) setTab('trade');
      })
      .catch(() => {});
  }, [open]);

  const top = <Ways tab={tab} onChange={setTab} />;

  return (
    <Sheet open={open} onClose={closeSheet} title="Пополнение баланса" className={cx('psheet', (phase.kind === 'done' || phase.kind === 'cryptoDone') && 'psheet--win')}>
      {phase.kind === 'confirming' && <Confirming orderId={phase.orderId} external={phase.external} onPaid={(order) => setPhase({ kind: 'done', order })} onLate={() => setPhase({ kind: 'late' })} />}
      {phase.kind === 'done' && (
        <Paid sum={phase.order.coins + phase.order.bonus}>
          {formatCoins(phase.order.stars)} ⭐{phase.order.bonus ? ` · бонус +${phase.order.percent}% (${formatCoins(phase.order.bonus)} B)` : ''}
        </Paid>
      )}
      {phase.kind === 'crypto' && <CryptoWaiting orderId={phase.orderId} url={phase.url} onPaid={(order) => setPhase({ kind: 'cryptoDone', order })} onBack={() => setPhase({ kind: 'form' })} />}
      {phase.kind === 'cryptoDone' && <Paid sum={phase.order.coins}>{rub(phase.order.rub)} криптой</Paid>}
      {phase.kind === 'late' && (
        <State
          tone="sky"
          mood="idle"
          title="Оплата обрабатывается"
          foot={
            <button type="button" className="btn btn--primary btn--lg btn--block" onClick={closeSheet}>
              Понятно
            </button>
          }
        >
          Монеты придут автоматически — бот пришлёт сообщение, как только Telegram подтвердит платёж.
        </State>
      )}
      {phase.kind === 'form' &&
        (tab === 'stars' ? (
          <StarsForm top={top} onInvoice={(orderId, external) => setPhase({ kind: 'confirming', orderId, external })} />
        ) : tab === 'crypto' ? (
          <CryptoForm top={top} onInvoice={(orderId, url) => setPhase({ kind: 'crypto', orderId, url })} />
        ) : (
          <BrainrotDeposit top={top} onClose={closeSheet} />
        ))}
    </Sheet>
  );
}

const WAYS: { id: Tab; label: string; note: string; art: string; tone: string }[] = [
  { id: 'stars', label: 'Звёзды', note: 'сразу', art: 'way-stars', tone: 'sun' },
  ...(CRYPTO_TAB ? [{ id: 'crypto' as const, label: 'Крипта', note: 'CryptoBot', art: 'way-crypto', tone: 'sky' }] : []),
  { id: 'trade', label: 'Брейнроты', note: 'трейд в Roblox', art: 'way-trade', tone: 'pink' },
];

/** The ways to pay: illustrated ticket-window tabs. */
function Ways({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <div className="ways" role="tablist" aria-label="Способ пополнения">
      {WAYS.map((w) => (
        <button key={w.id} type="button" role="tab" aria-selected={tab === w.id} className={cx('way', tab === w.id && 'is-on')} data-tone={w.tone} onClick={() => onChange(w.id)}>
          <img src={`/goo/prof/${w.art}.svg`} width={66} height={58} alt="" />
          <span>
            <b>{w.label}</b>
            <small>{w.note}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

/** A state that fills the sheet: Крашик's scene, the words, the buttons in the foot. */
function State({ tone, mood, title, children, foot }: { tone: string; mood: 'idle' | 'win' | 'sad' | 'wow' | 'sleep'; title: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <SheetPane foot={foot}>
      <div className="pstate" role="status">
        <Scene tone={tone} mood={mood} />
        <p className="pstate__title">{title}</p>
        <p className="pstate__text">{children}</p>
      </div>
    </SheetPane>
  );
}

function Paid({ sum, children }: { sum: number; children: ReactNode }) {
  useEffect(() => {
    sfx.bigWin();
    haptic('success');
  }, []);
  return (
    <SheetPane
      foot={
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={closeSheet} autoFocus>
          Отлично
        </button>
      }
    >
      <div className="pstate">
        <Scene tone="lime" mood="win" />
        <p className="pstate__title">Баланс успешно пополнен</p>
        <p className="pstate__sum">
          +{formatCoins(sum)} <Coin size={32} />
        </p>
        <p className="pstate__text">{children}</p>
      </div>
    </SheetPane>
  );
}

const STAR_PACKS = [50, 100, 250, 500, 1000, 2500];

interface PackView {
  key: string;
  coins: number;
  extra: number;
  price: ReactNode;
  on: boolean;
  pick: () => void;
}

/** The stall: bags of coins under an awning, the price tag below each. */
function Stall({ packs, label }: { packs: PackView[]; label: string }) {
  return (
    <div className="cashst" role="group" aria-label={label}>
      <i className="cashst__awning" aria-hidden="true" />
      <div className="cashst__grid">
        {packs.map((p, i) => (
          <button key={p.key} type="button" className={cx('pack', p.on && 'is-on')} aria-pressed={p.on} onClick={p.pick}>
            <img src={`/goo/prof/bag-${Math.min(6, i + 1)}.svg`} width={82} height={71} alt="" />
            <b className="pack__coins">
              {formatCoins(p.coins)} <Coin size={15} />
            </b>
            {p.extra > 0 && <em className="pack__extra">+{formatCoins(p.extra)}</em>}
            <span className="pack__price">{p.price}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** What is paid and what comes, exactly as the server counts it. */
function Receipt({ pay, coins, extras }: { pay: ReactNode; coins: number; extras: [string, number][] }) {
  const list = extras.filter(([, n]) => n > 0);
  const all = Math.round((coins + list.reduce((s, [, n]) => s + n, 0)) * 100) / 100;
  return (
    <div className="rcpt" aria-live="polite">
      <span>
        {pay}
        {list.length > 0 && (
          <small>
            {formatCoins(coins)}
            {list.map(([label, n]) => ` + ${formatCoins(n)} ${label}`).join('')}
          </small>
        )}
      </span>
      <b>
        {formatCoins(all)} <Coin size={22} />
      </b>
    </div>
  );
}

function StarsForm({ top, onInvoice }: { top: ReactNode; onInvoice: (orderId: number, external: boolean) => void }) {
  const me = useMe();
  const { firstBonus } = useDepositExtras();
  const [stars, setStars] = useState('100');
  const [promo, setPromo] = useState(() => (me.promo.bonus?.status === 'active' ? me.promo.code : ''));
  const [error, setError] = useState<{ field: 'stars' | 'promo' | 'form'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const n = Number(stars);
  const valid = stars !== '' && Number.isInteger(n) && n >= STARS_MIN && n <= STARS_MAX;
  const coins = valid ? starsToCoins(n, me.starRate) : 0;
  const check = usePromoCheck('stars', promo);
  const bonus = depositBonus(coins, check.percent);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) {
      setError({ field: 'stars', text: `От ${formatCoins(STARS_MIN)} до ${formatCoins(STARS_MAX)} звёзд` });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const inv = await api<Invoice>('/api/stars/invoice', { body: { stars: n, promo: check.typed ? promo : undefined } });
      haptic('tap');
      const status = await openInvoice(inv.link);
      if (status === 'paid') {
        onInvoice(inv.orderId, false);
      } else if (status === 'pending') {
        onInvoice(inv.orderId, true);
      } else if (status === 'failed') {
        sfx.error();
        setError({ field: 'form', text: 'Оплата не прошла — попробуй ещё раз' });
      } else {
        toast('Оплата отменена');
      }
    } catch (err) {
      sfx.error();
      const text = errorMessage(err);
      setError({ field: /промокод/i.test(text) ? 'promo' : 'form', text });
    } finally {
      setBusy(false);
    }
  }

  return (
    <SheetPane
      onSubmit={submit}
      foot={
        <>
          {error?.field === 'form' && (
            <p className="pane__err" role="alert">
              {error.text}
            </p>
          )}
          {valid && (
            <Receipt
              pay={`${formatCoins(n)} ${plural(n, 'звезда', 'звезды', 'звёзд')}`}
              coins={coins}
              extras={[
                ['код', bonus],
                ['первое', firstBonus(coins)],
              ]}
            />
          )}
          <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy || !!me.user.frozen}>
            {me.user.frozen ? 'Аккаунт заморожен' : busy ? 'Создаём счёт…' : valid ? (
              <>
                Оплатить {formatCoins(n)} <Glyph name="star" size={24} />
              </>
            ) : (
              'Выбери мешок монет'
            )}
          </button>
        </>
      }
    >
      {top}
      <Stall
        label="Быстрый выбор"
        packs={STAR_PACKS.map((p) => {
          const c = starsToCoins(p, me.starRate);
          return {
            key: String(p),
            coins: c,
            extra: Math.round((depositBonus(c, check.percent) + firstBonus(c)) * 100) / 100,
            price: (
              <>
                {formatCoins(p)} <Glyph name="star" size={18} />
              </>
            ),
            on: String(p) === stars,
            pick: () => {
              setStars(String(p));
              setError(null);
            },
          };
        })}
      />
      <Gifts />
      <label className="pf">
        <span className="pf__label">Своё количество звёзд</span>
        <span className={cx('pf__box', error?.field === 'stars' && 'is-bad')}>
          <Glyph name="star" size={26} />
          <input
            inputMode="numeric"
            autoComplete="off"
            placeholder="Например: 100"
            value={stars}
            aria-invalid={error?.field === 'stars'}
            aria-describedby="stars-hint"
            onChange={(e) => {
              setStars(e.target.value.replace(/\D/g, '').slice(0, 5));
              setError(null);
            }}
          />
          <span className={cx('pf__side', valid && 'is-on')}>
            = {formatCoins(coins)} <Coin size={18} />
          </span>
        </span>
        <span id="stars-hint" className={cx('pf__hint', error?.field === 'stars' && 'is-bad')}>
          {error?.field === 'stars' ? error.text : `1 ⭐ = ${String(me.starRate).replace('.', ',')} B · от ${STARS_MIN} до ${formatCoins(STARS_MAX)} звёзд`}
        </span>
      </label>
      <PromoField
        via="stars"
        value={promo}
        check={check}
        error={error?.field === 'promo' ? error.text : null}
        onChange={(v) => {
          setPromo(v);
          setError(null);
        }}
      />
      <DepositWagerNote rules={me.withdrawRules} />
    </SheetPane>
  );
}

/** Telegram has taken the stars; the webhook credits the coins a moment later, so wait for the order to flip to paid. */
function Confirming({ orderId, external, onPaid, onLate }: { orderId: number; external: boolean; onPaid: (o: OrderStatus) => void; onLate: () => void }) {
  const order = useQuery({
    queryKey: ['starOrder', orderId],
    queryFn: () => api<OrderStatus>(`/api/stars/orders/${orderId}`),
    refetchInterval: (q) => (q.state.data?.status === 'paid' ? false : 1200),
    staleTime: 0,
  });

  // Callbacks change identity on every parent render; keep the timers and effects pinned to the latest ones.
  const handlers = useRef({ onPaid, onLate });
  handlers.current = { onPaid, onLate };

  useEffect(() => {
    if (order.data?.status !== 'paid') return;
    void queryClient.invalidateQueries({ queryKey: ['me'] });
    handlers.current.onPaid(order.data);
  }, [order.data]);

  useEffect(() => {
    // An external invoice may be paid minutes later; an in-app "paid" lands within seconds.
    const t = setTimeout(() => handlers.current.onLate(), external ? 180_000 : 45_000);
    return () => clearTimeout(t);
  }, [external]);

  return (
    <State tone="sun" mood="wow" title={external ? 'Ждём оплату' : 'Подтверждаем оплату…'}>
      {external ? 'Оплати счёт в чате с ботом — баланс обновится сам.' : 'Обычно это занимает пару секунд.'}
    </State>
  );
}

// ---------- Crypto (iteration 38): roubles → coins, paid in USDT / TON / BTC… through @CryptoBot ----------

interface CryptoInfo {
  enabled: boolean;
  rate: number;
  min: number;
  max: number;
  assets: string[];
  packs: { rub: number; coins: number }[];
}

interface CryptoOrder {
  orderId: number;
  status: 'pending' | 'paid' | 'expired';
  rub: number;
  coins: number;
}

const rub = (n: number) => `${formatCoins(n)} ₽`;

/** Opens CryptoBot's invoice: a t.me link stays inside Telegram, anything else in the browser. */
function openPay(url: string) {
  if (url.startsWith('https://t.me/')) openTelegramLink(url);
  else window.open(url, '_blank', 'noopener');
}

function CryptoForm({ top, onInvoice }: { top: ReactNode; onInvoice: (orderId: number, url: string) => void }) {
  const me = useMe();
  const { firstBonus } = useDepositExtras();
  const info = useQuery({ queryKey: ['crypto'], queryFn: () => api<CryptoInfo>('/api/crypto'), staleTime: 60_000 });
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const d = info.data;
  if (!d?.enabled) {
    return (
      <SheetPane>
        {top}
        <div className="pstate">
          <img src="/goo/prof/closed.svg" width={130} height={104} alt="" />
          <p className="pstate__title">{d ? 'Крипта скоро' : 'Загружаем…'}</p>
          {d && <p className="pstate__text">Оплату криптой ещё подключают — пока пополняй звёздами или брейнротами.</p>}
        </div>
      </SheetPane>
    );
  }
  const n = Number(amount);
  const valid = amount !== '' && Number.isInteger(n) && n >= d.min && n <= d.max;
  const coins = valid ? rubToCoins(n, d.rate) : 0;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) {
      setError(`От ${rub(d!.min)} до ${rub(d!.max)}`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const inv = await api<{ orderId: number; url: string }>('/api/crypto/invoice', { body: { rub: n } });
      haptic('tap');
      openPay(inv.url);
      onInvoice(inv.orderId, inv.url);
    } catch (err) {
      sfx.error();
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SheetPane
      onSubmit={submit}
      foot={
        <>
          {valid && <Receipt pay={rub(n)} coins={coins} extras={[['первое', firstBonus(coins)]]} />}
          <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy || !!me.user.frozen}>
            {me.user.frozen ? 'Аккаунт заморожен' : busy ? 'Создаём счёт…' : valid ? `Оплатить ${rub(n)} криптой` : 'Оплатить криптой'}
          </button>
        </>
      }
    >
      {top}
      <Stall
        label="Сумма пополнения"
        packs={d.packs.map((p) => ({
          key: String(p.rub),
          coins: p.coins,
          extra: firstBonus(p.coins),
          price: rub(p.rub),
          on: String(p.rub) === amount,
          pick: () => {
            setAmount(String(p.rub));
            setError(null);
          },
        }))}
      />
      <Gifts />
      <label className="pf">
        <span className="pf__label">Своя сумма, ₽</span>
        <span className={cx('pf__box', error && 'is-bad')}>
          <input
            inputMode="numeric"
            autoComplete="off"
            placeholder="Например: 300"
            value={amount}
            aria-invalid={!!error}
            onChange={(e) => {
              setAmount(e.target.value.replace(/\D/g, '').slice(0, 6));
              setError(null);
            }}
          />
          <span className={cx('pf__side', valid && 'is-on')}>
            = {formatCoins(coins)} <Coin size={18} />
          </span>
        </span>
        <span className={cx('pf__hint', error && 'is-bad')}>{error ?? `1 ₽ = ${String(d.rate).replace('.', ',')} B · от ${rub(d.min)} до ${rub(d.max)} · курс монеты — по CryptoBot`}</span>
      </label>
      <p className="pf__hint">Чем можно оплатить: {d.assets.join(', ')}. Откроется @CryptoBot — баланс пополнится сам.</p>
      <DepositWagerNote rules={me.withdrawRules} />
    </SheetPane>
  );
}

/** The player pays in CryptoBot; the order flips to paid by the webhook or the server's own check. */
function CryptoWaiting({ orderId, url, onPaid, onBack }: { orderId: number; url: string; onPaid: (o: CryptoOrder) => void; onBack: () => void }) {
  const order = useQuery({
    queryKey: ['cryptoOrder', orderId],
    queryFn: () => api<CryptoOrder>(`/api/crypto/orders/${orderId}`),
    refetchInterval: (q) => (q.state.data && q.state.data.status !== 'pending' ? false : 2500),
    staleTime: 0,
  });
  const handlers = useRef({ onPaid });
  handlers.current = { onPaid };
  useEffect(() => {
    if (order.data?.status !== 'paid') return;
    void queryClient.invalidateQueries({ queryKey: ['me'] });
    handlers.current.onPaid(order.data);
  }, [order.data]);
  const expired = order.data?.status === 'expired';
  return (
    <State
      tone={expired ? 'orange' : 'sky'}
      mood={expired ? 'sad' : 'wow'}
      title={expired ? 'Счёт истёк' : 'Ждём оплату в CryptoBot'}
      foot={
        <>
          {!expired && (
            <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => openPay(url)}>
              Открыть счёт ещё раз
            </button>
          )}
          <button type="button" className="btn btn--ghost btn--block" onClick={expired ? onBack : closeSheet}>
            {expired ? 'Новый счёт' : 'Закрыть — оплачу позже'}
          </button>
        </>
      }
    >
      {expired
        ? 'Счёт действовал час. Создай новый — это быстро.'
        : order.data
          ? `${rub(order.data.rub)} → ${formatCoins(order.data.coins)} B. Оплати счёт в @CryptoBot — баланс обновится сам, а бот пришлёт сообщение.`
          : 'Оплати счёт в @CryptoBot — баланс обновится сам.'}
    </State>
  );
}
