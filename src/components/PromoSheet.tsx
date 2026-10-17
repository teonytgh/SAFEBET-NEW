import { useState, type FormEvent } from 'react';
import { Sheet } from './Sheet';
import { cx } from '../lib/format';
import { haptic } from '../lib/telegram';
import { activatePromo, type PromoResult } from '../store/game';
import { toast } from '../store/toast';
import { closeSheet, openSheet, useUi } from '../store/ui';

const ERRORS: Record<Exclude<PromoResult, 'ok'>, string> = {
  invalid: 'Такого промокода нет или он уже сменился',
  used: 'Этот промокод уже использован',
  active: 'Промокод уже активирован — пополни баланс',
};

export function PromoSheet() {
  const { sheet } = useUi();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) {
      setError('Введи промокод');
      return;
    }
    const result = activatePromo(code);
    if (result !== 'ok') {
      haptic('error');
      setError(ERRORS[result]);
      return;
    }
    haptic('success');
    toast('Промокод активирован — бонус к следующему пополнению', 'success');
    setCode('');
    openSheet('deposit');
  }

  return (
    <Sheet open={sheet === 'promo'} onClose={closeSheet} title="Промокод">
      <form className="form" onSubmit={submit} noValidate>
        <label className="field">
          <span className="field__label">Код</span>
          <span className={cx('field__control', error && 'has-error')}>
            <input
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="Например, ROCKET"
              value={code}
              aria-invalid={!!error}
              aria-describedby={error ? 'promo-error' : undefined}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase().slice(0, 24));
                setError(null);
              }}
            />
          </span>
          {error && (
            <span id="promo-error" className="field__error">
              {error}
            </span>
          )}
        </label>
        <button type="submit" className="btn btn--primary btn--lg btn--block">
          Активировать
        </button>
        <p className="form__note">Новый авто-промокод появляется на главной каждые 2 часа.</p>
      </form>
    </Sheet>
  );
}
