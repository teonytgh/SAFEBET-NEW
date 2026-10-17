import { useState, type FormEvent } from 'react';
import { Coin } from './Coin';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { cx, formatCoins } from '../lib/format';
import { haptic } from '../lib/telegram';
import { DEPOSIT_MAX, DEPOSIT_MIN, activePromo, deposit, useGame } from '../store/game';
import { toast } from '../store/toast';
import { closeSheet, openSheet, useUi } from '../store/ui';

const PRESETS = [100, 500, 1000, 5000];

export function DepositSheet() {
  const { sheet } = useUi();
  const state = useGame();
  const [amount, setAmount] = useState('500');
  const [error, setError] = useState<string | null>(null);

  const promo = activePromo(state, Date.now());
  const value = Number(amount);
  const valid = Number.isInteger(value) && value >= DEPOSIT_MIN && value <= DEPOSIT_MAX;
  const bonus = promo && valid ? Math.floor((value * promo.percent) / 100) : 0;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) {
      setError(`Сумма от ${formatCoins(DEPOSIT_MIN)} до ${formatCoins(DEPOSIT_MAX)}`);
      return;
    }
    const result = deposit(value);
    haptic('success');
    toast(`Зачислено ${formatCoins(value + result.bonus)} B`, 'success');
    closeSheet();
  }

  return (
    <Sheet open={sheet === 'deposit'} onClose={closeSheet} title="Пополнение">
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

        {promo ? (
          <div className="promo-note promo-note--on">
            <Icon name="tag" size={18} />
            <span>
              Промокод <b>{promo.code}</b>: +{promo.percent}% → <b>+{formatCoins(bonus)}</b>
            </span>
          </div>
        ) : (
          <button type="button" className="promo-note" onClick={() => openSheet('promo')}>
            <Icon name="tag" size={18} />
            <span>Есть промокод? Активируй и получи до +15%</span>
            <Icon name="chevronRight" size={18} />
          </button>
        )}

        <button type="submit" className="btn btn--primary btn--lg btn--block">
          Пополнить {valid ? formatCoins(value + bonus) : ''} <Coin size={18} />
        </button>
        <p className="form__note">Демо-режим: оплата подключится позже, сейчас монеты зачисляются сразу.</p>
      </form>
    </Sheet>
  );
}
