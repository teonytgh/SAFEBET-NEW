import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { BrainrotThumb } from './BrainrotCard';
import { Coin } from './Coin';
import { Glyph } from './Glyph';
import { Icon } from './Icon';
import { PromoField, usePromoCheck } from './goo/PromoField';
import { FlowSteps, SheetPane } from './goo/SheetPane';
import { api, errorMessage } from '../api/client';
import { queryClient, useCatalog, useMe } from '../api/queries';
import type { ItemDepositView } from '../../server/itemDeposits';
import type { Brainrot } from '../../shared/types';
import { round2 } from '../../shared/money';
import { MUTATIONS } from '../../shared/mutations';
import { DEPOSIT_MOD_GROUPS, DEPOSIT_SECTION_LABEL, DEPOSIT_SECTION_OF, MAX_DEPOSIT_ITEMS, MAX_DEPOSIT_MODS, depositModGroup, moddedPrice, depositMutationMult, DEPOSIT_MUTATION_MULT, type DepositMod, type DepositSection } from '../../shared/deposit';
import { cx, formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';
import { DepositGifts, DepositWagerNote } from './Wager';
import { BotNick, Scene, TradeClock } from './WithdrawSheet';
import '../styles/goo/money.css';

const MAX_ITEMS = MAX_DEPOSIT_ITEMS;
// The old remembered nick (no longer used) is wiped once.
try {
  localStorage.removeItem('brainrotcrash:robloxNick');
} catch {
  // Storage blocked.
}
const SEEN_KEY = 'brainrotcrash:depositSeen';
const OPEN = new Set(['searching', 'trading']);
type Sort = 'desc' | 'asc' | 'name';

function storage(key: string, value?: string): string {
  try {
    if (value === undefined) return localStorage.getItem(key) ?? '';
    localStorage.setItem(key, value);
  } catch {
    // Private mode: the value just isn't remembered.
  }
  return value ?? '';
}


/**
 * The deposit by trade (brainrots and gears in one request): pick up to 5, send them by trade, get coins once an admin
 * accepts. An open request takes the whole pane; a section the admins closed takes no new ones.
 */
export function BrainrotDeposit({ top, onClose }: { top: ReactNode; onClose: () => void }) {
  // Polls only while the request is open (waiting for a bot or for the trade).
  const current = useQuery({
    queryKey: ['itemDeposit'],
    queryFn: () => api<ItemDepositView | null>('/api/item-deposits/current'),
    staleTime: 0,
    refetchInterval: (q) => (q.state.data && OPEN.has(q.state.data.status) ? 2000 : false),
  });
  const dep = current.data ?? null;
  const [seen, setSeen] = useState(() => storage(SEEN_KEY));
  const [again, setAgain] = useState<ItemDepositView['items'] | null>(null);

  const dismiss = (id: number) => {
    storage(SEEN_KEY, String(id));
    setSeen(String(id));
  };

  useEffect(() => {
    if (dep?.status === 'credited' && seen !== String(dep.id)) {
      sfx.bigWin();
      haptic('success');
      void queryClient.invalidateQueries({ queryKey: ['me'] });
    }
    if (dep?.status === 'trading') {
      sfx.whoosh();
      haptic('success');
    }
  }, [dep?.status, dep?.id, seen]);

  if (current.isPending) {
    return (
      <SheetPane>
        {top}
        <p className="pane__note">Загружаем…</p>
      </SheetPane>
    );
  }
  if (dep && OPEN.has(dep.status)) return <DepositStatus dep={dep} />;
  // Finished requests are shown once (even if the admin acted while the app was closed).
  if (dep && dep.status !== 'cancelled' && seen !== String(dep.id) && Date.now() - dep.createdAt < 24 * 3600_000) {
    return (
      <DepositResult
        dep={dep}
        onDone={() => {
          dismiss(dep.id);
          if (dep.status === 'credited') onClose();
        }}
        onRetry={() => {
          dismiss(dep.id);
          setAgain(dep.items);
        }}
      />
    );
  }
  return <DepositForm key={again ? 'again' : 'new'} initial={again} top={top} />;
}

// ---------- Form: pick → details ----------

/** One entry of the admin-managed deposit list (price = coins credited per piece) and its tab. */
type DepositOffer = Brainrot & { section?: DepositSection };

function DepositForm({ initial, top }: { initial: ItemDepositView['items'] | null; top: ReactNode }) {
  const me = useMe();
  const catalog = useCatalog();
  const [section, setSection] = useState<DepositSection>('brainrots');
  const closed = catalog.depositOpen?.[section] === false;
  const [range, setRange] = useState(false);
  // Which brainrots are accepted, and at what price, is decided by the admins (Админка → Пополнения → Список).
  const offers = useQuery({ queryKey: ['depositCatalog'], queryFn: () => api<DepositOffer[]>('/api/item-deposits/catalog'), staleTime: 60_000 });
  const byId = useMemo(() => new Map((offers.data ?? []).map((o) => [o.id, o])), [offers.data]);
  const [counts, setCounts] = useState<Record<string, number>>(() => {
    const c: Record<string, number> = {};
    for (const i of initial ?? []) c[i.brainrotId] = (c[i.brainrotId] ?? 0) + i.count;
    return c;
  });
  // Бафы (mutations/traits) the player says their brainrot has: each one moves its price by its percent (the admin
  // checks them on the trade). One set per brainrot — every copy of it in this deposit.
  const modsQ = useQuery({ queryKey: ['depositMods'], queryFn: () => api<DepositMod[]>('/api/item-deposits/mods'), staleTime: 300_000 });
  const modById = useMemo(() => new Map((modsQ.data ?? []).map((m) => [m.id, m])), [modsQ.data]);
  const [mods, setMods] = useState<Record<string, string[]>>(() => Object.fromEntries((initial ?? []).map((i) => [i.brainrotId, (i.mods ?? []).map((m) => m.id)])));
  const [modsOpen, setModsOpen] = useState<string | null>(null);
  // The one mutation the player's brainrot has (2026-11-17): its deposit price × the mutation's multiplier.
  const [muts, setMuts] = useState<Record<string, string>>(() => Object.fromEntries((initial ?? []).filter((i) => (i as { mutation?: { id: string } }).mutation).map((i) => [i.brainrotId, (i as unknown as { mutation: { id: string } }).mutation.id])));
  const [mutOpen, setMutOpen] = useState<string | null>(null);
  // «Разделить»: every piece of a brainrot gets its own line and its own mutation (key `<id>#<i>`).
  const [split, setSplit] = useState<Record<string, boolean>>({});
  const [step, setStep] = useState<'pick' | 'details'>('pick');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<Sort>('desc');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  // The player types their own Roblox nick every time — nothing prefilled (someone else's nick showed up, 2026-11-04).
  const [nick, setNick] = useState('');
  const [promo, setPromo] = useState(() => (me.promo.bonus?.status === 'active' ? me.promo.code : ''));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const picked = Object.entries(counts).filter(([, n]) => n > 0);
  const pieces = picked.reduce((s, [, n]) => s + n, 0);
  const lines = picked
    .flatMap(([id, count]) => {
      const b = byId.get(id)!;
      const chosen = (mods[id] ?? []).map((m) => modById.get(m)).filter((m): m is DepositMod => !!m);
      const parts = split[id] && count > 1 ? Array.from({ length: count }, (_, i) => ({ k: `${id}#${i}`, n: 1 })) : [{ k: id, n: count }];
      return parts.map(({ k, n }) => {
        const mut = muts[k] ?? null;
        return { k, b, count: n, total: count, chosen, mut, price: b ? moddedPrice(round2(b.price * depositMutationMult(mut)), chosen.map((m) => m.percent)) : 0 };
      });
    })
    .filter((l) => l.b)
    .sort((a, b) => b.price - a.price);
  const value = round2(lines.reduce((s, l) => s + l.price * l.count, 0));

  function toggleMod(id: string, mod: string) {
    sfx.tap();
    setMods((all) => {
      const cur = all[id] ?? [];
      if (cur.includes(mod)) return { ...all, [id]: cur.filter((m) => m !== mod) };
      if (cur.length >= MAX_DEPOSIT_MODS) {
        toast(`Не больше ${MAX_DEPOSIT_MODS} бафов на одного брейнрота`);
        return all;
      }
      return { ...all, [id]: [...cur, mod] };
    });
  }
  // Any other code may be a media partner's (+20 % on brainrot deposits too): the server checks it as you type.
  const check = usePromoCheck('brainrots', promo);
  const { percent } = check;
  const bonus = percent ? round2((value * percent) / 100) : 0;

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    const lo = Number(min.replace(',', '.')) || 0;
    const hi = Number(max.replace(',', '.')) || Infinity;
    const items = (offers.data ?? []).filter((b) => (b.section ?? 'brainrots') === section && (!q || b.name.toLowerCase().includes(q)) && b.price >= lo && b.price <= hi);
    return items.sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'asc' ? a.price - b.price : b.price - a.price));
  }, [offers.data, search, sort, min, max, section]);
  const inTab = (offers.data ?? []).filter((b) => (b.section ?? 'brainrots') === section).length;

  function add(id: string, delta: number) {
    if (delta > 0 && pieces >= MAX_ITEMS) {
      toast(`Максимум ${MAX_ITEMS} брейнротов за одно пополнение`);
      return;
    }
    sfx.tap();
    setCounts((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + delta) }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^[A-Za-z0-9_]{3,20}$/.test(nick)) {
      setError('Ник в Roblox: латиница, цифры и _ (3–20 символов)');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api('/api/item-deposits', {
        body: { items: lines.map((l) => ({ brainrotId: l.b.id, count: l.count, mods: l.chosen.map((m) => m.id), mutation: l.mut ?? undefined })), robloxNick: nick, promo: check.typed ? promo : undefined },
      });
      sfx.coin();
      await queryClient.invalidateQueries({ queryKey: ['itemDeposit'] });
    } catch (err) {
      sfx.error();
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const flow = (at: number) => <FlowSteps steps={['Выбери', 'Проверь', 'Отдай трейдом']} at={at} />;

  if (step === 'details' && lines.length) {
    return (
      <SheetPane
        onSubmit={submit}
        foot={
          <>
            {error && (
              <p className="pane__err" role="alert">
                {error}
              </p>
            )}
            <div className="rcpt" aria-live="polite">
              <span>
                Всего получишь
                {bonus > 0 && (
                  <small>
                    {formatCoins(value)} + {formatCoins(bonus)} код
                  </small>
                )}
              </span>
              <b>
                {formatCoins(round2(value + bonus))} <Coin size={22} />
              </b>
            </div>
            <div className="g-row">
              <button type="button" className="icon-btn wback" aria-label="Изменить выбор" onClick={() => setStep('pick')}>
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                  <path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button type="submit" className="btn btn--primary btn--lg g-grow" disabled={busy || !!me.user.frozen}>
                {me.user.frozen ? 'Аккаунт заморожен' : busy ? 'Создаём заявку…' : 'Создать заявку'}
              </button>
            </div>
          </>
        }
      >
        {flow(1)}
        <ul className="dlines">
          {lines.map(({ k, b, count, total, chosen, mut, price }) => (
            <li key={k} className="dline">
              <div className="dline__main">
                <BrainrotThumb brainrot={b} size={56} />
                <span className="dline__name">
                  {b.name}
                  {count > 1 && <em> ×{count}</em>}
                </span>
                <b className="dline__price">
                  {formatCoins(round2(price * count))} <Coin size={16} />
                </b>
                <button type="button" className="dline__x" aria-label={`Убрать ${b.name}`} onClick={() => setCounts((c) => ({ ...c, [b.id]: 0 }))}>
                  <Icon name="close" size={16} />
                </button>
              </div>
              {chosen.length > 0 && (
                <span className="dline__mods">
                  {chosen.map((m) => (
                    <i key={m.id} className={cx('mchip', `is-${depositModGroup(m.percent)}`)}>
                      {m.name}
                    </i>
                  ))}
                </span>
              )}
              <div className="dline__acts">
                <button type="button" className={cx('chip chip--sm', mut && 'is-active')} aria-expanded={mutOpen === k} onClick={() => setMutOpen((o) => (o === k ? null : k))}>
                  {mut ? (
                    <>
                      <img src={`/mutations/${mut}.webp`} alt="" width={20} height={20} /> {MUTATIONS.find((m) => m.id === mut)?.label} ×{DEPOSIT_MUTATION_MULT[mut]}
                    </>
                  ) : (
                    'Указать мутацию'
                  )}
                </button>
                {(modsQ.data?.length ?? 0) > 0 && (
                  <button type="button" className={cx('chip chip--sm', chosen.length > 0 && 'is-active')} aria-expanded={modsOpen === b.id} onClick={() => setModsOpen((o) => (o === b.id ? null : b.id))}>
                    {chosen.length ? `Бафы: ${chosen.length}` : 'Есть бафы?'}
                  </button>
                )}
                {total > 1 && (
                  <button
                    type="button"
                    className="chip chip--sm"
                    onClick={() => {
                      sfx.tap();
                      setSplit((a) => ({ ...a, [b.id]: !a[b.id] }));
                      setMutOpen(null);
                    }}
                  >
                    {split[b.id] ? 'объединить' : 'разделить'}
                  </button>
                )}
              </div>
              {mutOpen === k && (
                <div className="muts" role="radiogroup" aria-label="Мутация">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={!mut}
                    className={cx('mut is-none', !mut && 'is-on')}
                    onClick={() => {
                      setMuts((a) => {
                        const n = { ...a };
                        delete n[k];
                        return n;
                      });
                      setMutOpen(null);
                    }}
                  >
                    без мутации
                  </button>
                  {MUTATIONS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={mut === m.id}
                      className={cx('mut', mut === m.id && 'is-on')}
                      onClick={() => {
                        sfx.tap();
                        setMuts((a) => ({ ...a, [k]: m.id }));
                        setMutOpen(null);
                      }}
                    >
                      <img src={`/mutations/${m.id}.webp`} alt="" width={30} height={30} />
                      <span>{m.label}</span>
                      <b>×{DEPOSIT_MUTATION_MULT[m.id]}</b>
                    </button>
                  ))}
                  <p className="muts__note">Цена брейнрота × множитель мутации. Админ проверит мутацию на трейде — если её нет, заявку отклонят.</p>
                </div>
              )}
              {modsOpen === b.id && (
                <div className="mods">
                  {DEPOSIT_MOD_GROUPS.map((g) => {
                    const items = (modsQ.data ?? []).filter((m) => depositModGroup(m.percent) === g.id);
                    if (!items.length) return null;
                    return (
                      <section key={g.id}>
                        <h4>
                          {g.label} <small>{g.hint}</small>
                        </h4>
                        <div>
                          {items.map((m) => {
                            const on = chosen.some((c) => c.id === m.id);
                            return (
                              <button key={m.id} type="button" className={cx('mchip', `is-${g.id}`, on && 'is-on')} aria-pressed={on} onClick={() => toggleMod(b.id, m.id)}>
                                {m.name}{' '}
                                <b>
                                  {m.percent > 0 ? '+' : ''}
                                  {m.percent}%
                                </b>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                  <p className="muts__note">Несколько бафов складываются. Админ проверит их на трейде — если бафа нет, заявку отклонят.</p>
                </div>
              )}
            </li>
          ))}
        </ul>
        <label className="pf">
          <span className="pf__label">Твой ник в Roblox</span>
          <span className={cx('pf__box', error?.includes('Ник') && 'is-bad')}>
            <Glyph name="profile" size={26} />
            <input
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="Nickname"
              value={nick}
              maxLength={20}
              data-private="account"
              onChange={(e) => {
                setNick(e.target.value.trim());
                setError(null);
              }}
            />
          </span>
        </label>
        <PromoField via="brainrots" value={promo} onChange={setPromo} check={check} />
        <DepositGifts />
        <DepositWagerNote rules={me.withdrawRules} />
      </SheetPane>
    );
  }

  const slots = lines.length || pieces ? picked.flatMap(([id, n]) => Array.from({ length: n }, () => id)) : [];

  return (
    <SheetPane
      foot={
        <div className="tray">
          <div className="tray__slots" role="group" aria-label={`Выбрано ${pieces} из ${MAX_ITEMS}`}>
            {Array.from({ length: MAX_ITEMS }, (_, i) => {
              const id = slots[i];
              const b = id ? byId.get(id) : undefined;
              return b ? (
                <button key={i} type="button" className={cx('tray__slot', `tier-${tierOf(b.price)}`)} aria-label={`Убрать ${b.name}`} onClick={() => add(b.id, -1)}>
                  <img src={b.image} alt="" />
                </button>
              ) : (
                <i key={i} className="tray__slot" aria-hidden="true" />
              );
            })}
          </div>
          <button type="button" className="btn btn--primary btn--lg" disabled={!pieces} onClick={() => setStep('details')}>
            {pieces ? (
              <>
                Дальше · {formatCoins(value)} <Coin size={18} />
              </>
            ) : (
              'Выбери до 5'
            )}
          </button>
        </div>
      }
    >
      {top}
      {flow(0)}
      <div className="segmented" role="group" aria-label="Что отдаёшь">
        {(['brainrots', 'gears'] as const).map((s) => (
          <button key={s} type="button" className={cx('segmented__opt', section === s && 'is-active')} aria-pressed={section === s} onClick={() => setSection(s)}>
            {DEPOSIT_SECTION_LABEL[s]}
          </button>
        ))}
      </div>
      {closed ? (
        <div className="pstate">
          <img src="/goo/prof/closed.svg" width={130} height={104} alt="" />
          <p className="pstate__title">Пополнение {DEPOSIT_SECTION_OF[section]} закрыто</p>
          <p className="pstate__text">Админы скоро откроют его снова. А пока можно пополнить звёздами.</p>
        </div>
      ) : (
        <>
          <div className="dfind">
            <label className="pf__box">
              <Glyph name="search" size={24} />
              <input type="search" placeholder="Поиск…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label={`Поиск: ${DEPOSIT_SECTION_LABEL[section]}`} />
            </label>
            <button type="button" className="chip" onClick={() => setSort((s) => (s === 'desc' ? 'asc' : s === 'asc' ? 'name' : 'desc'))}>
              {sort === 'desc' ? 'Дороже ↓' : sort === 'asc' ? 'Дешевле ↑' : 'По имени'}
            </button>
            <button type="button" className={cx('icon-btn', (range || min || max) && 'is-on')} aria-label="Цена от и до" aria-expanded={range} onClick={() => setRange((v) => !v)}>
              <Glyph name="sliders" size={24} />
            </button>
            {range && (
              <>
                <span className="pf__box">
                  <input inputMode="decimal" placeholder="Цена от" value={min} onChange={(e) => setMin(e.target.value.replace(/[^\d.,]/g, ''))} aria-label="Цена от" />
                </span>
                <span className="pf__box">
                  <input inputMode="decimal" placeholder="до" value={max} onChange={(e) => setMax(e.target.value.replace(/[^\d.,]/g, ''))} aria-label="Цена до" />
                </span>
              </>
            )}
          </div>
          <div className="dgrid">
            {list.map((b) => {
              const n = counts[b.id] ?? 0;
              return (
                <div key={b.id} className={cx('dcard', `tier-${tierOf(b.price)}`, n > 0 && 'is-on')}>
                  <button type="button" className="dcard__pick" onClick={() => add(b.id, 1)} aria-label={`Добавить ${b.name}`}>
                    <span className="dcard__art">
                      <img src={b.image} alt="" loading="lazy" decoding="async" />
                    </span>
                    <span className="dcard__name">{b.name}</span>
                    <span className="dcard__price">
                      {formatCoins(b.price)} <Coin size={14} />
                    </span>
                  </button>
                  {n > 0 && (
                    <>
                      <span className="dcard__n">{n}</span>
                      <button type="button" className="dcard__minus" aria-label={`Убрать одного ${b.name}`} onClick={() => add(b.id, -1)}>
                        −
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          {offers.isPending ? <p className="pane__note">Загружаем список…</p> : !list.length && <p className="pane__note">{!inTab ? `В «${DEPOSIT_SECTION_LABEL[section]}» пока ничего нет` : 'Ничего не нашли'}</p>}
        </>
      )}
    </SheetPane>
  );
}

// ---------- Live request ----------

function DepositStatus({ dep }: { dep: ItemDepositView }) {
  const [busy, setBusy] = useState(false);

  async function cancel() {
    setBusy(true);
    try {
      await api(`/api/item-deposits/${dep.id}/cancel`, { body: {} });
      await queryClient.invalidateQueries({ queryKey: ['itemDeposit'] });
      toast('Заявка отменена');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  const trade = dep.status === 'trading' && !!dep.botNick;
  return (
    <SheetPane
      foot={
        trade ? undefined : (
          <button type="button" className="btn btn--ghost btn--block" onClick={cancel} disabled={busy}>
            Отменить заявку
          </button>
        )
      }
    >
      <FlowSteps steps={['Заявка', 'Трейд', 'Монеты']} at={trade ? 1 : 0} />
      <div className="pstate" role="status">
        <Scene tone={trade ? 'pink' : 'sky'} mood={trade ? 'win' : 'wow'} />
        <p className="pstate__title">{trade ? 'Твоя очередь! Отправь трейд на ник' : 'Подбираем для тебя бота…'}</p>
        {trade && (
          <>
            <BotNick nick={dep.botNick!} />
            <TradeClock until={dep.deadline ?? 0} />
          </>
        )}
        <p className="pstate__text">
          {trade
            ? 'Отправь трейд в Roblox на этот ник, чтобы передать брейнротов. Как только админ примет трейд — монеты придут на баланс.'
            : 'Как только бот будет готов, здесь появится ник для трейда и таймер на 5 минут. Бот тоже напишет в Telegram — окно можно закрыть.'}
        </p>
      </div>
      <div className="rcpt">
        <span>
          Заявка #{dep.id}
          <small>{dep.items.map((i) => (i.count > 1 ? `${i.name} ×${i.count}` : i.name)).join(', ')}</small>
        </span>
        <b>
          {formatCoins(dep.total)} <Coin size={20} />
        </b>
      </div>
    </SheetPane>
  );
}

function DepositResult({ dep, onDone, onRetry }: { dep: ItemDepositView; onDone: () => void; onRetry: () => void }) {
  const ok = dep.status === 'credited';
  const expired = dep.status === 'expired';
  return (
    <SheetPane
      foot={
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={expired ? onRetry : onDone} autoFocus>
          {ok ? 'Отлично' : expired ? 'Попробовать ещё раз' : 'Понятно'}
        </button>
      }
    >
      <div className="pstate">
        <Scene tone={ok ? 'lime' : expired ? 'orange' : 'red'} mood={ok ? 'win' : 'sad'} />
        <p className="pstate__title">{ok ? 'Пополнение зачислено' : expired ? 'Время вышло' : 'Заявка отклонена'}</p>
        {ok && (
          <p className="pstate__sum">
            +{formatCoins(dep.credited ?? dep.total)} <Coin size={32} />
          </p>
        )}
        <p className="pstate__text">
          {ok
            ? `Заявка #${dep.id} · брейнроты приняты`
            : expired
              ? 'Трейд не пришёл за 5 минут. Попробуй ещё раз — выбор брейнротов сохранится.'
              : 'Админ отклонил заявку. Если это ошибка — напиши боту /paysupport.'}
        </p>
      </div>
    </SheetPane>
  );
}
