import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BrainrotDeposit } from './BrainrotDeposit';
import { Coin } from './Coin';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { Tabs } from './Tabs';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useMe } from '../api/queries';
import { STARS_MAX, STARS_MIN, depositBonus, starsToCoins } from '../../shared/stars';
import { cx, formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic, openInvoice } from '../lib/telegram';
import { toast } from '../store/toast';
import { closeSheet, openSheet, useUi } from '../store/ui';

type Tab = 'stars' | 'brainrots' | 'demo';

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

type Phase = { kind: 'form' } | { kind: 'confirming'; orderId: number; external: boolean } | { kind: 'done'; order: OrderStatus } | { kind: 'late' };

export function DepositSheet() {
  const { sheet } = useUi();
  const me = useMe();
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
        if (d && ['searching', 'trading'].includes(d.status)) setTab('brainrots');
      })
      .catch(() => {});
  }, [open]);

  return (
    <Sheet open={open} onClose={closeSheet} title="Пополнение баланса">
      {phase.kind === 'confirming' && <Confirming orderId={phase.orderId} external={phase.external} onPaid={(order) => setPhase({ kind: 'done', order })} onLate={() => setPhase({ kind: 'late' })} />}
      {phase.kind === 'done' && <Success order={phase.order} />}
      {phase.kind === 'late' && (
        <div className="deposit-state">
          <span className="deposit-state__icon deposit-state__icon--wait">
            <Icon name="clock" size={34} />
          </span>
          <p className="deposit-state__title">Оплата обрабатывается</p>
          <p className="deposit-state__text">Монеты придут автоматически — бот пришлёт сообщение, как только Telegram подтвердит платёж.</p>
          <button type="button" className="btn btn--primary btn--lg btn--block" onClick={closeSheet}>
            Понятно
          </button>
        </div>
      )}
      {phase.kind === 'form' && (
        <>
          <Tabs
            label="Способ пополнения"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'stars', label: 'Звёзды' },
              { value: 'brainrots', label: 'Брейнроты' },
              ...(me.demoDeposits ? [{ value: 'demo' as const, label: 'Тест' }] : []),
            ]}
          />
          {tab === 'brainrots' ? (
            <BrainrotDeposit onClose={closeSheet} />
          ) : tab === 'demo' && me.demoDeposits ? (
            <DemoForm />
          ) : (
            <StarsForm onInvoice={(orderId, external) => setPhase({ kind: 'confirming', orderId, external })} />
          )}
        </>
      )}
    </Sheet>
  );
}

const STAR_PRESETS = [50, 100, 250, 500, 1000];

function StarsForm({ onInvoice }: { onInvoice: (orderId: number, external: boolean) => void }) {
  const me = useMe();
  const [stars, setStars] = useState('');
  const [promo, setPromo] = useState(() => (me.promo.bonus?.status === 'active' ? me.promo.code : ''));
  const [error, setError] = useState<{ field: 'stars' | 'promo' | 'form'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const n = Number(stars);
  const valid = stars !== '' && Number.isInteger(n) && n >= STARS_MIN && n <= STARS_MAX;
  const coins = valid ? starsToCoins(n, me.starRate) : 0;
  const typed = promo.trim().replace(/\s+/g, ' ').toLowerCase();
  const matches = typed !== '' && typed === me.promo.code.toLowerCase();
  const promoUsed = matches && me.promo.bonus?.status === 'used';
  const percent = matches && !promoUsed ? me.promo.percent : 0;
  const bonus = depositBonus(coins, percent);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) {
      setError({ field: 'stars', text: `От ${formatCoins(STARS_MIN)} до ${formatCoins(STARS_MAX)} звёзд` });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const inv = await api<Invoice>('/api/stars/invoice', { body: { stars: n, promo: typed ? promo : undefined } });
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
    <form className="form" onSubmit={submit} noValidate>
      <div className="stars-hero">
        <span className="stars-hero__badge" aria-hidden="true">
          <Icon name="star" size={26} />
        </span>
        <span>
          <span className="stars-hero__title">Telegram Stars</span>
          <span className="stars-hero__text">Монеты зачисляются сразу после оплаты</span>
        </span>
      </div>

      <div className="presets" role="group" aria-label="Быстрый выбор">
        {STAR_PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            className={cx('chip', String(p) === stars && 'is-active')}
            onClick={() => {
              setStars(String(p));
              setError(null);
            }}
          >
            <Icon name="star" size={13} className="chip__star" /> {formatCoins(p)}
          </button>
        ))}
      </div>

      <label className="field">
        <span className="field__label">Количество звёзд</span>
        <span className="stars-calc">
          <span className={cx('field__control', error?.field === 'stars' && 'has-error')}>
            <Icon name="star" size={20} className="field__star" />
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
          </span>
          <span className={cx('stars-calc__result', !valid && 'is-empty')} aria-live="polite">
            = {valid ? formatCoins(coins) : '0'} <Coin size={20} />
          </span>
        </span>
        {error?.field === 'stars' ? (
          <span className="field__error">{error.text}</span>
        ) : (
          <span id="stars-hint" className="field__hint">
            1 ⭐ = {String(me.starRate).replace('.', ',')} B · от {STARS_MIN} до {formatCoins(STARS_MAX)} звёзд
          </span>
        )}
      </label>

      <label className="field">
        <span className="field__label">
          Промокод <span className="field__optional">(необязательно)</span>
        </span>
        <span className={cx('field__control', error?.field === 'promo' && 'has-error')}>
          <Icon name="tag" size={18} />
          <input
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="PROMO"
            value={promo}
            maxLength={64}
            onChange={(e) => {
              setPromo(e.target.value);
              setError(null);
            }}
          />
        </span>
        {error?.field === 'promo' && <span className="field__error">{error.text}</span>}
      </label>

      {percent > 0 && (
        <div className="promo-note promo-note--on" role="status">
          <Icon name="check" size={18} />
          <span>
            +{percent}% бонус — зачислится <b>{valid ? formatCoins(coins + bonus) : '…'}</b> <Coin size={15} />
          </span>
        </div>
      )}
      {promoUsed && <p className="form__note">Бонус этого промокода ты уже получил — счёт будет без бонуса, очисти поле.</p>}
      {typed && !matches && !error && <p className="form__note">Бонус к пополнению дают авто-промокоды с главной (сейчас — {me.promo.code}).</p>}

      {error?.field === 'form' && (
        <p className="field__error field__error--block" role="alert">
          {error.text}
        </p>
      )}

      <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy || !!me.user.frozen}>
        <Icon name="star" size={18} /> {busy ? 'Создаём счёт…' : 'Создать счёт в звёздах'}
      </button>
      <p className="form__note form__note--center">
        {me.user.frozen ? 'Аккаунт заморожен — пополнение недоступно.' : valid ? `Telegram попросит подтвердить оплату ${formatCoins(n)} ⭐` : 'Введи количество звёзд выше.'}
      </p>
    </form>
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
    <div className="deposit-state" role="status">
      <span className="deposit-state__icon deposit-state__icon--spin" aria-hidden="true">
        <Icon name="star" size={32} />
      </span>
      <p className="deposit-state__title">{external ? 'Ждём оплату' : 'Подтверждаем оплату…'}</p>
      <p className="deposit-state__text">{external ? 'Оплати счёт в чате с ботом — баланс обновится сам.' : 'Обычно это занимает пару секунд.'}</p>
    </div>
  );
}

function Success({ order }: { order: OrderStatus }) {
  useEffect(() => {
    sfx.bigWin();
    haptic('success');
  }, []);
  return (
    <div className="deposit-state deposit-state--done">
      <span className="deposit-state__icon deposit-state__icon--done" aria-hidden="true">
        <Icon name="check" size={38} />
      </span>
      <p className="deposit-state__title">Баланс успешно пополнен</p>
      <p className="deposit-state__amount">
        +{formatCoins(order.coins + order.bonus)} <Coin size={26} />
      </p>
      <p className="deposit-state__text">
        {formatCoins(order.stars)} ⭐{order.bonus ? ` · бонус +${order.percent}% (${formatCoins(order.bonus)} B)` : ''}
      </p>
      <button type="button" className="btn btn--primary btn--lg btn--block" onClick={closeSheet} autoFocus>
        Отлично
      </button>
    </div>
  );
}

const PRESETS = [100, 500, 1000, 5000];
const MIN = 10;
const MAX = 1_000_000;

function DemoForm() {
  const me = useMe();
  const [amount, setAmount] = useState('500');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const bonus = me.promo.bonus?.status === 'active' ? me.promo.bonus : null;
  const value = Number(amount);
  const valid = Number.isInteger(value) && value >= MIN && value <= MAX;
  const extra = bonus && valid ? Math.floor((value * bonus.percent) / 100) : 0;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) {
      setError(`Сумма от ${formatCoins(MIN)} до ${formatCoins(MAX)}`);
      return;
    }
    setBusy(true);
    try {
      const r = await act<{ amount: number; bonus: number }>('/api/deposit', { amount: value });
      setMe(r.me);
      sfx.coin();
      haptic('success');
      toast(`Зачислено ${formatCoins(r.result.amount + r.result.bonus)} B`, 'success');
      closeSheet();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="presets" role="group" aria-label="Быстрый выбор суммы">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            className={cx('chip', String(p) === amount && 'is-active')}
            onClick={() => {
              setAmount(String(p));
              setError(null);
            }}
          >
            <Coin size={14} /> {formatCoins(p)}
          </button>
        ))}
      </div>

      <label className="field">
        <span className="field__label">Сумма</span>
        <span className={cx('field__control', error && 'has-error')}>
          <Coin size={20} />
          <input
            inputMode="numeric"
            autoComplete="off"
            value={amount}
            aria-invalid={!!error}
            aria-describedby={error ? 'deposit-error' : undefined}
            onChange={(e) => {
              setAmount(e.target.value.replace(/\D/g, '').slice(0, 7));
              setError(null);
            }}
          />
        </span>
        {error && (
          <span id="deposit-error" className="field__error">
            {error}
          </span>
        )}
      </label>

      {bonus ? (
        <div className="promo-note promo-note--on">
          <Icon name="tag" size={18} />
          <span>
            Авто-промокод: +{bonus.percent}% → <b>+{formatCoins(extra)}</b>
          </span>
        </div>
      ) : (
        <button type="button" className="promo-note" onClick={() => openSheet('promo')}>
          <Icon name="tag" size={18} />
          <span>Есть промокод? Активируй и получи до +15%</span>
          <Icon name="chevronRight" size={18} />
        </button>
      )}

      <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy || !!me.user.frozen}>
        Пополнить {valid ? formatCoins(value + extra) : ''} <Coin size={18} />
      </button>
      <p className="form__note">Тестовый режим для проверки: монеты зачисляются бесплатно. Выключается в админке → Тех. работы.</p>
    </form>
  );
}
