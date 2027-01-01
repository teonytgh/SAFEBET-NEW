import { useEffect, useState } from 'react';
import { api, ApiError, errorMessage, pinStore, usePin } from '../api/client';
import { Krash, type KrashMood } from './goo/Krash';
import { useHat } from './goo/hat';
import { Glyph } from './Glyph';
import { haptic } from '../lib/telegram';
import { navigate } from '../lib/router';
import { meQuery, queryClient } from '../api/queries';
import { cx } from '../lib/format';
import { toast } from '../store/toast';
import { PIN_HINT_MAX, PIN_MAX_IPS, PIN_WORD_MAX } from '../../shared/pin';
import '../styles/goo/pin.css';

interface PinStatus { required: boolean; set: boolean; unlocked: boolean; hasWord: boolean; hint: string | null; lockedUntil: number | null }
interface Tokens { token: string; device: string | null }

/** Крашик on guard looks over the vault's door. */
function Guard({ mood }: { mood: KrashMood }) {
  const hat = useHat();
  return <Krash pose="peek" mood={mood} hat={hat} className="vault__guard" />;
}

/** «Не спрашивать на этом устройстве 30 дней»: the device unlock lives in this device's storage only. */
const DEVICE_KEY = 'brainrotcrash:pin-device';
const REMEMBER_KEY = 'brainrotcrash:pin-remember';
const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* private mode: just not remembered */
  }
};

/**
 * Admins, owners and media partners enter a 4-digit PIN when they open the admin or media panel (set once, typed twice,
 * with an optional recovery keyword). The unlock lives in memory and dies when the app is minimised, unless this device
 * is remembered for 30 days or the IP is trusted. 3 wrong tries strip the role (owners are only paused) — the server
 * decides, this is the keypad.
 */
export function PinGate({ needed, children }: { needed: boolean; children: React.ReactNode }) {
  const { token } = usePin();
  const [status, setStatus] = useState<PinStatus | null>(null);
  const [first, setFirst] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null); // a confirmed new PIN waiting for the keyword step
  const [forgot, setForgot] = useState(false);
  const [digits, setDigits] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(() => read(REMEMBER_KEY) === '1');

  useEffect(() => {
    const hide = () => {
      if (document.visibilityState === 'hidden') pinStore.set(() => ({ token: null }));
    };
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, []);

  function load() {
    setStatus(null);
    const device = read(DEVICE_KEY) ?? undefined;
    api<PinStatus>('/api/pin', { pin: device ?? '' }).then(
      (s) => {
        if (s.unlocked) {
          pinStore.set(() => ({ token: device ?? 'ip' }));
          return;
        }
        if (device) write(DEVICE_KEY, null); // a new PIN or 30 days passed
        setStatus(s);
      },
      () => setStatus({ required: true, set: true, unlocked: false, hasWord: false, hint: null, lockedUntil: null }),
    );
  }

  useEffect(() => {
    if (!needed || token) return;
    setDigits('');
    setFirst(null);
    setPending(null);
    setForgot(false);
    setMsg(null);
    load();
  }, [needed, token]);

  if (!needed || token)
    return (
      <>
        {children}
        {needed && <PinSettingsCard />}
      </>
    );
  if (!status) return <div className="vault" aria-busy="true" />;

  function unlock(res: Tokens) {
    haptic('success');
    write(REMEMBER_KEY, remember ? '1' : '0');
    if (res.device) write(DEVICE_KEY, res.device);
    pinStore.set(() => ({ token: res.device ?? res.token }));
  }
  function fail(e: unknown) {
    haptic('error');
    setDigits('');
    setMsg(errorMessage(e));
    if (e instanceof ApiError && e.code === 'pin_stripped') {
      void queryClient.invalidateQueries({ queryKey: meQuery.queryKey });
      navigate('home');
    }
  }

  async function finishSetup(word: string, hint: string) {
    setBusy(true);
    try {
      unlock(await api<Tokens>('/api/pin/set', { body: { pin: pending, confirm: pending, word: word || null, hint, remember } }));
    } catch (e) {
      fail(e);
      if (!(e instanceof ApiError && (e.code === 'word_format' || e.code === 'hint_has_word'))) {
        setPending(null);
        setFirst(null);
      }
    } finally {
      setBusy(false);
    }
  }

  async function submit(pin: string) {
    if (!status!.set) {
      if (first === null) {
        setFirst(pin);
        setDigits('');
        setMsg(null);
        return;
      }
      if (pin !== first) {
        setFirst(null);
        fail(new ApiError(400, 'pin_mismatch', 'PIN-коды не совпадают — придумай заново', {}));
        return;
      }
      setPending(pin);
      setDigits('');
      setMsg(null);
      return;
    }
    setBusy(true);
    try {
      unlock(await api<Tokens>('/api/pin/verify', { body: { pin, remember } }));
    } catch (e) {
      fail(e);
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

  const back = (
    <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('home')}>
      Назад
    </button>
  );

  if (pending)
    return (
      <div className="vault" role="dialog" aria-label="Ключевое слово">
        <Guard mood="idle" />
        <WordForm
          title="Ключевое слово"
          intro="Если забудешь PIN, это слово вернёт доступ. Подсказку увидишь, когда нажмёшь «Забыл PIN». Можно пропустить."
          busy={busy}
          onSave={(w, h) => void finishSetup(w, h)}
          onSkip={() => void finishSetup('', '')}
        />
        <p className="vault__msg" role="alert">{msg}</p>
      </div>
    );

  if (forgot)
    return (
      <div className="vault" role="dialog" aria-label="Забыл PIN">
        <Guard mood="sad" />
        <h1 className="vault__title">Забыл PIN</h1>
        {status.hasWord ? (
          <RecoverForm
            hint={status.hint}
            busy={busy}
            onSubmit={async (word) => {
              setBusy(true);
              try {
                await api('/api/pin/recover', { body: { word } });
                haptic('success');
                toast('Доступ восстановлен — задай новый PIN', 'success');
                write(DEVICE_KEY, null);
                setForgot(false);
                setMsg(null);
                load();
              } catch (e) {
                fail(e);
              } finally {
                setBusy(false);
              }
            }}
          />
        ) : (
          <p className="vault__hint">Ключевое слово не задано. Попроси владельца сбросить PIN в твоей карточке игрока.</p>
        )}
        <p className="vault__msg" role="alert">{msg}</p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => (setForgot(false), setMsg(null))}>
          Ввести PIN
        </button>
      </div>
    );

  const setting = !status.set;
  const title = setting ? (first === null ? 'Придумай PIN-код' : 'Повтори PIN-код') : 'Введи PIN-код';
  return (
    <div className="vault" role="dialog" aria-label={title}>
      <Guard mood={msg ? 'sad' : digits.length ? 'wow' : 'sly'} />
      <h1 className="vault__title">{title}</h1>
      <p className="vault__hint">
        {setting ? 'PIN защищает админку и медиа-панель. 3 неверные попытки — роль снимается.' : 'После 3 неверных попыток роль снимается.'}
      </p>
      <div className="vault__dots" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i < digits.length ? 'on' : ''} />
        ))}
      </div>
      <p className="vault__msg" role="alert">{msg}</p>
      <div className="vault__pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map((k, i) =>
          k ? (
            <button key={i} type="button" className={cx('vault__key', k === '<' && 'is-back')} onClick={() => press(k)} aria-label={k === '<' ? 'Стереть' : k}>
              {k === '<' ? (
                <svg viewBox="0 0 30 24" width="30" height="24" aria-hidden="true">
                  <path d="M10 3 H27 V21 H10 L2 12 Z M14 8 L22 16 M22 8 L14 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                k
              )}
            </button>
          ) : (
            <span key={i} />
          ),
        )}
      </div>
      <label className="vault__remember">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        Не спрашивать на этом устройстве 30 дней
      </label>
      <div className="vault__row">
        {!setting && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => (setForgot(true), setMsg(null))}>
            Забыл PIN
          </button>
        )}
        {back}
      </div>
    </div>
  );
}

function WordForm({ title, intro, busy, onSave, onSkip }: { title: string; intro: string; busy: boolean; onSave: (w: string, h: string) => void; onSkip?: () => void }) {
  const [word, setWord] = useState('');
  const [hint, setHint] = useState('');
  return (
    <form
      className="vform"
      onSubmit={(e) => {
        e.preventDefault();
        if (word.trim()) onSave(word, hint);
      }}
    >
      <h1 className="vault__title">{title}</h1>
      <p className="vault__hint">{intro}</p>
      <input className="input vault__input" value={word} maxLength={PIN_WORD_MAX} onChange={(e) => setWord(e.target.value)} placeholder="Ключевое слово, например «мамаптичка»" autoComplete="off" />
      <input className="input vault__input" value={hint} maxLength={PIN_HINT_MAX} onChange={(e) => setHint(e.target.value)} placeholder="Подсказка, например «летает и поёт»" autoComplete="off" />
      <div className="vault__row">
        <button type="submit" className="btn btn--primary btn--sm" disabled={busy || !word.trim()}>
          Сохранить
        </button>
        {onSkip && (
          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={onSkip}>
            Пропустить
          </button>
        )}
      </div>
    </form>
  );
}

function RecoverForm({ hint, busy, onSubmit }: { hint: string | null; busy: boolean; onSubmit: (w: string) => void }) {
  const [word, setWord] = useState('');
  return (
    <form
      className="vform"
      onSubmit={(e) => {
        e.preventDefault();
        if (word.trim()) onSubmit(word);
      }}
    >
      <p className="vault__hint">Введи ключевое слово — PIN сбросится и ты задашь новый. Ошибка считается как неверный PIN.</p>
      <input className="input vault__input" value={word} onChange={(e) => setWord(e.target.value)} placeholder={hint ? `Подсказка: ${hint}` : 'Ключевое слово'} autoComplete="off" />
      {hint && <p className="vault__hint">Подсказка: {hint}</p>}
      <button type="submit" className="btn btn--primary btn--sm" disabled={busy || !word.trim()}>
        Восстановить доступ
      </button>
    </form>
  );
}

interface PinSettings { ips: string[]; myIp: string | null; hasWord: boolean; hint: string | null }

/** Under the unlocked panel: this device for 30 days, trusted IPs, the recovery keyword. */
function PinSettingsCard() {
  const [open, setOpen] = useState(false);
  const [s, setS] = useState<PinSettings | null>(null);
  const [ip, setIp] = useState('');
  const [editWord, setEditWord] = useState(false);
  const [busy, setBusy] = useState(false);
  const [device, setDevice] = useState(() => !!read(DEVICE_KEY));

  useEffect(() => {
    if (open && !s) api<PinSettings>('/api/pin/settings').then(setS, (e) => toast(errorMessage(e), 'error'));
  }, [open, s]);

  async function run<T>(fn: () => Promise<T>, done: (r: T) => void) {
    setBusy(true);
    try {
      done(await fn());
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }
  const saveIps = (ips: string[]) => run(() => api<{ ips: string[] }>('/api/pin/ips', { body: { ips } }), (r) => s && setS({ ...s, ips: r.ips }));

  return (
    <section className="vset">
      <button type="button" className="vset__head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Glyph name="lock" size={28} /> Настройки PIN-кода <Glyph name="chevron" size={18} />
      </button>
      {open && (
        <div className="vset__body">
          <label className="vault__remember">
            <input
              type="checkbox"
              checked={device}
              disabled={busy}
              onChange={(e) => {
                if (!e.target.checked) {
                  write(DEVICE_KEY, null);
                  write(REMEMBER_KEY, '0');
                  setDevice(false);
                  return;
                }
                void run(
                  () => api<{ device: string }>('/api/pin/device', { method: 'POST' }),
                  (r) => {
                    write(DEVICE_KEY, r.device);
                    write(REMEMBER_KEY, '1');
                    setDevice(true);
                  },
                );
              }}
            />
            Не спрашивать на этом устройстве 30 дней
          </label>

          <h3>Разрешённые IP</h3>
          <p className="vault__hint">С этих адресов PIN не спрашивается. Домашний IP часто меняется — добавляй только постоянный.</p>
          {!s ? (
            <p className="vault__hint">Загрузка…</p>
          ) : (
            <>
              {s.ips.map((x) => (
                <div key={x} className="vset__ip">
                  <code>{x}</code>
                  <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => void saveIps(s.ips.filter((y) => y !== x))}>
                    Убрать
                  </button>
                </div>
              ))}
              {s.ips.length < PIN_MAX_IPS && (
                <>
                  {s.myIp && !s.ips.includes(s.myIp) && (
                    <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => void saveIps([...s.ips, s.myIp!])}>
                      Добавить мой IP ({s.myIp})
                    </button>
                  )}
                  <form
                    className="vset__ip"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (ip.trim()) void saveIps([...s.ips, ip.trim()]).then(() => setIp(''));
                    }}
                  >
                    <input className="input vault__input" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="IP-адрес" inputMode="decimal" />
                    <button type="submit" className="btn btn--ghost btn--sm" disabled={busy || !ip.trim()}>
                      Добавить
                    </button>
                  </form>
                </>
              )}

              <h3>Ключевое слово</h3>
              {editWord ? (
                <WordForm
                  title=""
                  intro="Новое слово и подсказка заменят старые."
                  busy={busy}
                  onSave={(w, h) =>
                    void run(
                      () => api<{ hasWord: boolean; hint: string | null }>('/api/pin/word', { body: { word: w, hint: h } }),
                      (r) => {
                        setS({ ...s, ...r });
                        setEditWord(false);
                        toast('Ключевое слово сохранено', 'success');
                      },
                    )
                  }
                  onSkip={() => setEditWord(false)}
                />
              ) : (
                <>
                  <p className="vault__hint">{s.hasWord ? `Задано${s.hint ? ` · подсказка: ${s.hint}` : ''}` : 'Не задано — без него забытый PIN сбросит только владелец.'}</p>
                  <div className="vault__row">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditWord(true)}>
                      {s.hasWord ? 'Изменить' : 'Задать'}
                    </button>
                    {s.hasWord && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        disabled={busy}
                        onClick={() => void run(() => api<{ hasWord: boolean; hint: null }>('/api/pin/word', { body: { word: null } }), (r) => setS({ ...s, ...r }))}
                      >
                        Удалить
                      </button>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
