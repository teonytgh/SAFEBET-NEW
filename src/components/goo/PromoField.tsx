import { useQuery } from '@tanstack/react-query';
import { api, errorMessage } from '../../api/client';
import { useMe } from '../../api/queries';
import { cx } from '../../lib/format';
import { useDebounced } from '../../lib/useDebounced';
import { Glyph } from '../Glyph';

interface Answer {
  kind: 'auto' | 'partner' | 'code';
  code: string;
  percent: number;
  partnerName: string | null;
}

export interface PromoCheck {
  typed: string;
  /** The percent the server gives for this code now; 0 = none. */
  percent: number;
  state: 'empty' | 'checking' | 'ok' | 'used' | 'bad';
  text: string | null;
}

/** The deposit code as the player types it: the 2-hour auto code is known here, any other one is asked from the server. */
export function usePromoCheck(via: 'stars' | 'brainrots', promo: string): PromoCheck {
  const me = useMe();
  const typed = promo.trim().replace(/\s+/g, ' ').toLowerCase();
  const auto = typed !== '' && typed === me.promo.code.toLowerCase();
  const asked = useDebounced(typed, 400);
  const q = useQuery({
    queryKey: ['deposit-promo', via, asked],
    queryFn: () => api<Answer>(`/api/deposit-promo?via=${via}&code=${encodeURIComponent(asked)}`),
    enabled: asked.length >= 2 && asked !== me.promo.code.toLowerCase(),
    staleTime: 60_000,
    retry: false,
  });
  if (!typed) return { typed, percent: 0, state: 'empty', text: null };
  if (auto) {
    return me.promo.bonus?.status === 'used'
      ? { typed, percent: 0, state: 'used', text: 'Бонус этого промокода ты уже получил — счёт будет без бонуса, очисти поле.' }
      : { typed, percent: me.promo.percent, state: 'ok', text: 'Промокод принят' };
  }
  if (typed.length < 2) return { typed, percent: 0, state: 'empty', text: null };
  if (asked !== typed || q.isPending) return { typed, percent: 0, state: 'checking', text: 'Проверяем код…' };
  if (q.isError) return { typed, percent: 0, state: 'bad', text: errorMessage(q.error) };
  const a = q.data;
  if (a.kind === 'auto') return { typed, percent: 0, state: 'empty', text: null };
  return { typed, percent: a.percent, state: 'ok', text: a.kind === 'code' ? `Промокод ${a.code} принят` : `Код партнёра принят${a.partnerName ? ` (${a.partnerName})` : ''}` };
}

export function PromoField({ via, value, onChange, check, error }: { via: 'stars' | 'brainrots'; value: string; onChange: (v: string) => void; check: PromoCheck; error?: string | null }) {
  const me = useMe();
  const bad = !!error || check.state === 'bad';
  const canPaste = !value && me.promo.code && me.promo.bonus?.status !== 'used';
  return (
    <div className="pf">
      <label className="pf__label" htmlFor={`promo-${via}`}>
        Промокод или код партнёра <small>(необязательно)</small>
      </label>
      <span className={cx('pf__box', bad ? 'is-bad' : check.state === 'ok' && 'is-good')}>
        <Glyph name="tag" size={26} />
        <input id={`promo-${via}`} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="PROMO" value={value} maxLength={64} aria-invalid={bad} onChange={(e) => onChange(e.target.value)} />
        {check.state === 'ok' && <span className="pf__sticker">+{check.percent}%</span>}
        {check.state === 'checking' && <span className="pf__sticker is-wait">…</span>}
        {canPaste && (
          <button type="button" className="btn btn--sm" data-tone="sun" onClick={() => onChange(me.promo.code)}>
            {me.promo.code} +{me.promo.percent}%
          </button>
        )}
      </span>
      {(error || check.text || via === 'stars') && (
        <span className={cx('pf__hint', bad ? 'is-bad' : check.state === 'ok' && 'is-good')} role="status">
          {error ?? check.text ?? 'Код партнёра даёт +15% к пополнению звёздами'}
        </span>
      )}
    </div>
  );
}
