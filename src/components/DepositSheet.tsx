import { useState, type FormEvent } from 'react';
import { Coin } from './Coin';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { errorMessage } from '../api/client';
import { act, setMe, useMe } from '../api/queries';
import { cx, formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import { closeSheet, openSheet, useUi } from '../store/ui';

const PRESETS = [100, 500, 1000, 5000];
const MIN = 10;
const MAX = 1_000_000;

export function DepositSheet() {
  const { sheet } = useUi();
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
    <Sheet open={sheet === 'deposit'} onClose={closeSheet} title="Пополнение">
      {!me.demoDeposits ? (
        <div className="form">
          <p className="form__note form__note--big">Пополнение скоро будет доступно. Следи за новостями в боте!</p>
          <button type="button" className="btn btn--ghost btn--block" onClick={closeSheet}>
            Понятно
          </button>
        </div>
      ) : (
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
          <p className="form__note">Тестовый режим: оплата подключится позже, монеты зачисляются сразу.</p>
        </form>
      )}
    </Sheet>
  );
}
