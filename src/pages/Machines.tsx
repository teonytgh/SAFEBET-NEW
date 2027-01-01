import { queryOptions, useQuery } from '@tanstack/react-query';
import { memo, useEffect, useRef, useState } from 'react';
import { MACHINE_COUNTS, type MachinePrizeLeft, type MachinePull, type MachineView } from '../../shared/machines';
import { round2 } from '../../shared/money';
import type { Brainrot } from '../../shared/types';
import { ApiError, api, errorMessage } from '../api/client';
import { act, catalogQuery, holdMe, queryClient, setMe, useCatalog, useMe, type Me } from '../api/queries';
import { Coin } from '../components/Coin';
import { EmptyState } from '../components/EmptyState';
import { Glyph } from '../components/Glyph';
import { Sheet } from '../components/Sheet';
import { CHUTE_DROP, Capsule, CapsuleDefs, ClawCabinet, grabAt } from '../components/goo/ClawCabinet';
import { Dock } from '../components/goo/Dock';
import { Krash } from '../components/goo/Krash';
import { MachineRules } from '../components/goo/MachineRules';
import { MachineWin, type WinDrop } from '../components/goo/MachineWin';
import { SectionHead } from '../components/goo/SectionHead';
import { useHat } from '../components/goo/hat';
import { cx, formatChance, formatCoins, plural, sleep } from '../lib/format';
import { useRoute } from '../lib/router';
import { sfx } from '../lib/sound';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';
import '../styles/goo/machines.css';

const FAST_KEY = 'brainrotcrash:machFast';
const COUNT_KEY = 'brainrotcrash:machCount';
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const save = (key: string, v: string) => {
  try {
    localStorage.setItem(key, v);
  } catch {
    /* private mode */
  }
};

const machinesQuery = queryOptions({
  queryKey: ['machines'],
  queryFn: () => api<{ machines: MachineView[] }>('/api/machines'),
  staleTime: 15_000,
  refetchOnWindowFocus: true,
  // Numbers move by the live push. Only while a machine stands empty the page looks again: new capsules are seconds away.
  refetchInterval: (query) => {
    const empty = query.state.data?.machines.filter((m) => m.state === 'refill') ?? [];
    if (!empty.length) return false;
    return empty.some((m) => Date.now() - (m.past[0]?.at ?? 0) < 90_000) ? 6000 : 60_000;
  },
});

const newRequestId = () =>
  typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
const lostAnswer = (e: unknown) => e instanceof ApiError && (e.status === 0 || e.status >= 500 || e.code === 'error');

/** One press = one request id: an answer lost on the way is asked for again, never paid again. */
async function sendPull(m: MachineView, count: number): Promise<{ result: MachinePull; me: Me }> {
  const requestId = newRequestId();
  try {
    return await act<MachinePull>('/api/machines/pull', { id: m.id, count, requestId, expectedPrice: m.price });
  } catch (e) {
    if (!lostAnswer(e)) throw e;
    for (let i = 1; i <= 3; i++) {
      await sleep(700 * i);
      try {
        return await api<{ result: MachinePull; me: Me }>(`/api/case/opened/${requestId}`);
      } catch (again) {
        if (again instanceof ApiError && again.status === 404) throw new ApiError(404, 'not_pulled', 'Капсулы не достали — монеты не списаны, попробуй ещё раз', {});
      }
    }
    throw e;
  }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Machines() {
  const q = useQuery(machinesQuery);
  return (
    <div className="mach">
      <CapsuleDefs />
      {q.data ? (
        q.data.machines.length ? (
          <Hall machines={q.data.machines} />
        ) : (
          <>
            <h1 className="page-title">Автоматы</h1>
            <EmptyState title="Автоматы отдыхают" text="Крашик протирает стёкла. Загляни попозже — капсулы никуда не денутся." />
          </>
        )
      ) : q.isError ? (
        <>
          <h1 className="page-title">Автоматы</h1>
          <EmptyState title="Не получилось открыть зал" text={errorMessage(q.error)} action={<button type="button" className="btn btn--primary" onClick={() => void q.refetch()}>Ещё раз</button>} />
        </>
      ) : (
        <>
          <h1 className="page-title">Автоматы</h1>
          <div className="mach-wait" role="status"><Krash pose="face" mood="sleep" className="mach-wait__krash" /><p>Включаем свет в зале…</p></div>
        </>
      )}
    </div>
  );
}

interface Run {
  /** Capsules already lying in the tray (their colours). */
  tray: number[];
  /** Shown in the glass while the claw works. */
  left: number;
  total: number;
}

function Hall({ machines }: { machines: MachineView[] }) {
  const me = useMe();
  const catalog = useCatalog();
  const hat = useHat();
  const route = useRoute();
  const [id, setId] = useState(() => route.param ?? machines[0]!.id);
  const live = machines.find((m) => m.id === id) ?? machines[0]!;
  const [count, setCount] = useState(() => (MACHINE_COUNTS as readonly number[]).includes(Number(read(COUNT_KEY))) ? Number(read(COUNT_KEY)) : 1);
  const [fast, setFast] = useState(() => read(FAST_KEY) === '1');
  const [rules, setRules] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [frozen, setFrozen] = useState<MachineView | null>(null);
  const [cap, setCap] = useState(0);
  const [wins, setWins] = useState<WinDrop[] | null>(null);
  const [selling, setSelling] = useState(false);
  const [mood, setMood] = useState<'idle' | 'wow' | 'win' | 'sad'>('idle');
  // While the claw works the machine keeps the numbers it started with: other players' pulls wait for the end.
  const m = frozen ?? live;
  const busy = run !== null;
  const own = round2(me.user.balance - me.user.demoBalance);
  const open = m.state === 'open' && m.left > 0;
  const n = open && count > m.left ? ([...MACHINE_COUNTS].reverse().find((c) => c <= m.left) ?? 1) : count;
  const cost = round2(m.price * n);
  const short = round2(cost - own);

  const x = useRef<HTMLDivElement>(null);
  const y = useRef<HTMLDivElement>(null);
  const l = useRef<SVGSVGElement>(null);
  const r = useRef<SVGSVGElement>(null);
  const load = useRef<HTMLDivElement>(null);
  const drop = useRef<HTMLDivElement>(null);
  const skip = useRef(false);
  const anims = useRef(new Set<Animation>());
  const alive = useRef(true);
  const pendingMe = useRef<Me | null>(null);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      skip.current = true;
      if (pendingMe.current) setMe(pendingMe.current);
      holdMe(false);
    };
  }, []);

  /** Moves a layer and leaves it there. On «Пропустить» it is there at once. */
  async function go(el: Element | null, to: { transform?: string; opacity?: number }, ms: number, easing = 'ease-in-out') {
    const node = el as HTMLElement | null;
    if (!node) return;
    if (!skip.current && ms > 0) {
      const from = getComputedStyle(node);
      const a = node.animate([{ transform: from.transform, opacity: from.opacity }, { transform: to.transform ?? from.transform, opacity: to.opacity ?? from.opacity }], { duration: ms, easing, fill: 'forwards' });
      anims.current.add(a);
      await a.finished.catch(() => undefined);
      anims.current.delete(a);
      a.cancel();
    }
    if (to.transform !== undefined) node.style.transform = to.transform;
    if (to.opacity !== undefined) node.style.opacity = String(to.opacity);
  }
  const fingers = (deg: number, ms: number) => Promise.all([go(l.current, { transform: `rotate(${deg}deg)` }, ms), go(r.current, { transform: `rotate(${-deg}deg)` }, ms)]);

  function reset() {
    for (const [ref, t] of [[x, 'translateX(0%)'], [y, 'translateY(0%)'], [drop, 'translateY(0%)']] as const) if (ref.current) ref.current.style.transform = t;
    for (const ref of [load, drop]) if (ref.current) ref.current.style.opacity = '0';
    for (const ref of [l, r]) if (ref.current) ref.current.style.transform = 'rotate(0deg)';
  }

  async function play(from: number, k: number, total: number): Promise<number> {
    const left = from - k;
    const at = grabAt(left);
    // One capsule takes its time, three or five go in a quick row.
    const s = (total === 1 ? 1 : 0.62) * (fast ? 0.45 : 1);
    setCap(at.cap);
    void fingers(16, 260 * s);
    sfx.step();
    await go(x.current, { transform: `translateX(${at.x}%)` }, 620 * s, 'cubic-bezier(.45,.05,.35,1)');
    await go(y.current, { transform: `translateY(${at.y}%)` }, 480 * s, 'cubic-bezier(.5,0,.8,.6)');
    await fingers(0, 150 * s);
    if (!skip.current) sfx.knock();
    await go(load.current, { opacity: 1 }, 0);
    setRun((q) => q && { ...q, left: left - 1 });
    await go(y.current, { transform: 'translateY(0%)' }, 520 * s, 'cubic-bezier(.3,0,.3,1)');
    await go(x.current, { transform: 'translateX(0%)' }, 560 * s, 'cubic-bezier(.45,.05,.35,1)');
    void fingers(16, 120 * s);
    await go(load.current, { opacity: 0 }, 0);
    await go(drop.current, { opacity: 1, transform: 'translateY(0%)' }, 0);
    await go(drop.current, { transform: `translateY(${CHUTE_DROP}%)` }, 300 * s, 'cubic-bezier(.6,0,1,.8)');
    await go(drop.current, { opacity: 0 }, 0);
    void go(drop.current, { transform: 'translateY(0%)' }, 0);
    if (!skip.current) sfx.land();
    setRun((q) => q && { ...q, tray: [...q.tray, at.cap] });
    await sleep(skip.current ? 0 : 140 * s);
    return at.cap;
  }

  async function pull(k: number) {
    if (busy || selling) return;
    setWins(null);
    setMood('wow');
    setFrozen(live);
    skip.current = reducedMotion();
    const start = live.left;
    setRun({ tray: [], left: start, total: k });
    holdMe(true);
    sfx.coin();
    try {
      // The claw starts after the answer: nothing moves for coins that weren't taken.
      const { result, me: next } = await sendPull(live, k);
      pendingMe.current = next;
      if (!alive.current) {
        setMe(next);
        return;
      }
      if (result.drops.some((d) => d.brainrotId && !catalog.byId.has(d.brainrotId))) await queryClient.refetchQueries({ queryKey: catalogQuery.queryKey });
      // Others may have pulled meanwhile: the glass shows what really stood there when these capsules were taken.
      const before = result.machine.left + k;
      const caps: number[] = [];
      for (let i = 0; i < k && alive.current; i++) caps.push(await play(before, i, k));
      if (!alive.current) return;
      await sleep(skip.current ? 0 : 260);
      queryClient.setQueryData(machinesQuery.queryKey, (d) => d && { machines: d.machines.map((o) => (o.id === result.machineId ? { ...result.machine, past: o.past } : o)) });
      setWins(result.drops.map((d, i) => ({ ...d, cap: caps[i] ?? 0 })));
      setMood(result.drops.reduce((n, d) => n + d.value, 0) > result.machine.price * k ? 'win' : 'idle');
      setMe(next);
      pendingMe.current = null;
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      setMood('sad');
      void queryClient.invalidateQueries({ queryKey: machinesQuery.queryKey });
    } finally {
      reset();
      setRun(null);
      setFrozen(null);
      holdMe(false);
    }
  }

  async function sell(list: WinDrop[]) {
    const items = list.flatMap((d) => (d.itemId ? [d.itemId] : []));
    if (!items.length || selling) return;
    setSelling(true);
    try {
      const a = await act<{ coins: number }>('/api/inventory/sell', { itemIds: items });
      setMe(a.me);
      sfx.cashout();
      const after = (wins ?? []).map((d) => (d.itemId && items.includes(d.itemId) ? { ...d, sold: true } : d));
      if (after.some((d) => d.itemId && !d.sold)) setWins(after);
      else closeWins();
      toast(`+${formatCoins(a.result.coins)} за продажу`, 'success');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setSelling(false);
    }
  }
  function closeWins() {
    setWins(null);
    setMood('idle');
    void queryClient.invalidateQueries({ queryKey: machinesQuery.queryKey });
  }
  function pick(next: string) {
    if (busy) return;
    sfx.tap();
    setId(next);
    setMood('idle');
  }

  const left = run ? run.left : m.left;
  const refs = { x, y, l, r, load, drop };
  const main = !open ? (
    <button type="button" className="btn btn--lg" disabled>Засыпаем капсулы…</button>
  ) : busy ? (
    <button type="button" className="btn btn--lg" onClick={() => { skip.current = true; anims.current.forEach((a) => a.finish()); }}>Пропустить</button>
  ) : short > 0 ? (
    <button type="button" className="btn btn--gold btn--lg" onClick={() => openSheet('deposit')}>Не хватает <Coin size={20} /> {formatCoins(short)}</button>
  ) : (
    <button type="button" className="btn btn--primary btn--lg" disabled={!!me.user.frozen} onClick={() => void pull(n)}>
      {me.user.frozen ? 'Аккаунт заморожен' : <>Тянуть за <Coin size={20} /> {formatCoins(cost)}</>}
    </button>
  );

  return (
    <>
      <header className="mach-top">
        <h1 className="page-title">Автоматы</h1>
        <button type="button" className="icon-btn mach-fast" aria-pressed={fast} aria-label="Быстрая клешня" title="Быстрая клешня" onClick={() => { setFast(!fast); save(FAST_KEY, fast ? '0' : '1'); }}>
          <Glyph name="bolt" size={24} />
        </button>
        <button type="button" className="icon-btn" aria-label="Как это работает" onClick={() => setRules(true)}><Glyph name="faq" size={24} /></button>
      </header>

      <div className="mach-hall">
        <nav className="mach-shelf" aria-label="Автоматы зала">
          {machines.map((o) => {
            const shown = o.id === m.id ? left : o.left;
            return (
              <button key={o.id} type="button" className="mach-mini" data-tone={o.tone} aria-pressed={o.id === m.id} disabled={busy && o.id !== m.id} onClick={() => pick(o.id)}
                aria-label={`${o.name}, ${formatCoins(o.price)} монет, ${o.state === 'open' ? `осталось ${shown} из ${o.total}` : 'засыпаем капсулы'}`}>
                <span className="mach-mini__view"><ClawCabinet art={o.art} tone={o.tone} name={o.name} price={formatCoins(o.price)} left={shown} /></span>
                <span className="mach-mini__price"><Coin size={15} /> {formatCoins(o.price)}</span>
                <span className="g-bar" aria-hidden="true"><i style={{ ['--f' as string]: o.total ? shown / o.total : 0 }} /></span>
              </button>
            );
          })}
        </nav>

        <section className="mach-stage g-rays" data-tone={m.tone} aria-label={`Автомат «${m.name}»`} aria-busy={busy}>
          <div className="mach-stage__floor" aria-hidden="true" />
          {open && (
            <p className="mach-stick" role="status">
              <span>Осталось</span> <b key={left}>{left}</b> <span>из {m.total}</span>
            </p>
          )}
          <ClawCabinet key={m.id} id={m.id} art={m.art} tone={m.tone} name={m.name} price={formatCoins(m.price)} left={left} cap={cap} refs={refs} fillKey={m.poolId ?? 'none'} className="mach-stage__cab">
            <div className="mach-tray">{run?.tray.map((c, i) => <Capsule key={i} cap={c} className="mach-tray__cap" />)}</div>
            {!open && (
              <div className="mach-sold" role="status">
                <b>{m.past[0] && m.past[0].taken < m.past[0].total ? 'Меняем призы' : 'Разобрали!'}</b>
                <span>Засыпаем новые капсулы</span>
              </div>
            )}
          </ClawCabinet>
          <Krash mood={open ? mood : 'sleep'} hat={hat} className="mach-stage__krash" style={{ ['--lx' as string]: busy ? -0.9 : -0.2, ['--ly' as string]: busy ? -0.5 : 0.1 }} />
        </section>

        <div className="mach-side">
          <section className="g-stack mach-left" aria-labelledby="mach-left">
            <SectionHead icon="eye" title="Что осталось" id="mach-left"><span className="g-price mach-left__n">{open ? `${left} из ${m.total}` : 'пусто'}</span></SectionHead>
            <span className="g-bar mach-left__bar" data-tone={m.tone} role="progressbar" aria-label="Осталось капсул" aria-valuemin={0} aria-valuemax={m.total} aria-valuenow={left}><i style={{ ['--f' as string]: left / m.total }} /></span>
            {open ? <Prizes m={m} byId={catalog.byId} /> : <p className="hint">Новый список призов появится вместе с капсулами.</p>}
            {me.user.demoBalance > 0 && <p className="hint">Автоматы берут только свои монеты, демо — нет.</p>}
          </section>
        </div>
      </div>

      <Dock className="mach-dock">
        <div className="segmented mach-count" role="radiogroup" aria-label="Сколько капсул">
          {MACHINE_COUNTS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={n === c} className={cx('segmented__opt', n === c && 'is-active')} disabled={busy || !open || c > m.left} onClick={() => { setCount(c); save(COUNT_KEY, String(c)); }}>
              ×{c}
            </button>
          ))}
        </div>
        {main}
      </Dock>

      {wins && (
        <MachineWin
          key={wins[0]!.position}
          drops={wins}
          cost={live.price * wins.length}
          byId={catalog.byId}
          busy={selling}
          onSell={(d) => void sell(d)}
          onClose={closeWins}
          again={!open ? null : short > 0 ? { label: 'Не хватает', coins: short, onClick: () => { closeWins(); openSheet('deposit'); } } : { label: `Ещё ${n === 1 ? 'раз' : `×${n}`} за`, coins: cost, onClick: () => void pull(n) }}
        />
      )}
      <Sheet open={rules} onClose={() => setRules(false)} title="Как работают автоматы">
        <MachineRules m={live} />
      </Sheet>
    </>
  );
}

/** The whole truth about the machine: every prize, how many of it are left and its chance right now. */
const Prizes = memo(function Prizes({ m, byId }: { m: MachineView; byId: Map<string, Brainrot> }) {
  const valueOf = (p: MachinePrizeLeft) => (p.brainrotId ? (byId.get(p.brainrotId)?.price ?? 0) : p.coins);
  // Gone prizes step back to the end.
  const list = [...m.prizes].sort((a, b) => Number(b.left > 0) - Number(a.left > 0) || valueOf(b) - valueOf(a));
  return (
    <ul className="mach-prizes">
      {list.map((p) => {
        const b = p.brainrotId ? byId.get(p.brainrotId) : null;
        const v = valueOf(p);
        return (
          <li key={p.brainrotId ?? `c${p.coins}`} className={cx('mach-prize', `tier-${tierOf(v)}`, !p.left && 'is-gone')}>
            <span className="mach-prize__pic">{b ? <img src={b.image} alt="" width={58} height={58} loading="lazy" decoding="async" /> : <Coin size={34} />}</span>
            <span className="mach-prize__txt">
              <b>{b ? b.name : p.brainrotId ? 'Брейнрот' : 'Монеты'}</b>
              <span className="g-price"><Coin size={14} /> {formatCoins(v)}</span>
            </span>
            <span className="mach-prize__odds">
              {p.left ? <b>{formatChance(p.left / m.left)}</b> : <b>забрали</b>}
              <small>{p.left ? `${p.left} из ${p.total}` : `${p.total} ${plural(p.total, 'капсула', 'капсулы', 'капсул')}`}</small>
            </span>
          </li>
        );
      })}
    </ul>
  );
});
