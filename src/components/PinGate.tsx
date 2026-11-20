import { useEffect, useState } from 'react';
import { api, ApiError, errorMessage, pinStore, usePin } from '../api/client';
import { BrandMark } from './Logo';
import { haptic } from '../lib/telegram';
import { navigate } from '../lib/router';
import { meQuery, queryClient } from '../api/queries';

interface PinStatus { required: boolean; set: boolean; lockedUntil: number | null }

/**
 * Admins, owners and media partners enter a 4-digit PIN when they open the admin or media panel (set once, typed twice).
 * The unlock lives in memory only: minimising the mini app asks for it again. 3 wrong tries strip the
 * admin / media role (owners are only paused for 15 minutes) — the server decides, this is the keypad.
 */
export function PinGate({ needed, children }: { needed: boolean; children: React.ReactNode }) {
  const { token } = usePin();
  const [status, setStatus] = useState<PinStatus | null>(null);
  const [first, setFirst] = useState<string | null>(null);
  const [digits, setDigits] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const hide = () => {
      if (document.visibilityState === 'hidden') pinStore.set(() => ({ token: null }));
    };
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, []);

  useEffect(() => {
    if (!needed || token) return;
    setDigits('');
    setFirst(null);
    setMsg(null);
    api<PinStatus>('/api/pin').then(setStatus, () => setStatus({ required: true, set: true, lockedUntil: null }));
  }, [needed, token]);

  if (!needed || token) return <>{children}</>;
  if (!status) return <div className="pin-gate" />;

  const setting = !status.set;
  const title = setting ? (first === null ? 'Придумай PIN-код' : 'Повтори PIN-код') : 'Введи PIN-код';

  async function submit(pin: string) {
    if (setting && first === null) {
      setFirst(pin);
      setDigits('');
      setMsg(null);
      return;
    }
    setBusy(true);
    try {
      const res = setting
        ? await api<{ token: string }>('/api/pin/set', { body: { pin: first, confirm: pin } })
        : await api<{ token: string }>('/api/pin/verify', { body: { pin } });
      haptic('success');
      pinStore.set(() => ({ token: res.token }));
    } catch (e) {
      haptic('error');
      setDigits('');
      if (setting) setFirst(null);
      setMsg(errorMessage(e));
      if (e instanceof ApiError && e.code === 'pin_stripped') {
        void queryClient.invalidateQueries({ queryKey: meQuery.queryKey });
        navigate('home');
      }
    } finally {
      setBusy(false);
    }
  }

  function press(d: string) {
    if (busy) return;
    if (d === '<') return setDigits((s) => s.slice(0, -1));
    const next = (digits + d).slice(0, 4);
    setDigits(next);
    if (next.length === 4) void submit(next);
  }

  return (
    <div className="pin-gate" role="dialog" aria-label={title}>
      <BrandMark />
      <h1 className="pin-gate__title">{title}</h1>
      <p className="pin-gate__hint">
        {setting ? 'PIN защищает админку и медиа-панель. 3 неверные попытки — роль снимается.' : 'Для админов и медиа. После 3 неверных попыток роль снимается.'}
      </p>
      <div className="pin-gate__dots" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i < digits.length ? 'on' : ''} />
        ))}
      </div>
      <p className="pin-gate__msg" role="alert">{msg}</p>
      <div className="pin-gate__pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map((k, i) =>
          k ? (
            <button key={i} type="button" className="pin-gate__key" onClick={() => press(k)} aria-label={k === '<' ? 'Стереть' : k}>
              {k === '<' ? '⌫' : k}
            </button>
          ) : (
            <span key={i} />
          ),
        )}
      </div>
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('home')}>
        Назад
      </button>
    </div>
  );
}
