import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Coin } from '../components/Coin';
import { DemoTag } from '../components/DemoTag';
import { EventBanner, useEvents } from '../components/Events';
import { Burst, Confetti } from '../components/Fx';
import { Glyph } from '../components/Glyph';
import { Dock } from '../components/goo/Dock';
import { FuseMachine, JarArt, LeverArt, ReactorGlass } from '../components/goo/FuseArt';
import { FairLine, FameBoard, GameHead, RunChips, reduced } from '../components/goo/G2Bits';
import { Krash, type KrashMood } from '../components/goo/Krash';
import type { InventoryItem } from '../components/InventoryGrid';
import { Sheet } from '../components/Sheet';
import { StakeSheet } from '../components/StakeSheet';
import { FastToggle } from '../components/Toggle';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe, type Me } from '../api/queries';
import { MAX_FUSE_ITEMS, MIN_FUSE_ITEMS, fuseMessage, fuseOutcome, fuseTable, pickFuse, type FuseResult, type FuseState } from '../../shared/fuse';
import { round2 } from '../../shared/money';
import type { Brainrot } from '../../shared/types';
import { Countdown, useNow, useReached } from '../lib/useNow';
import { cx, formatCoins, formatCountdown, plural } from '../lib/format';
import { sha256Hex, sleep } from '../lib/halloween';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';
import { MIXED_DEMO, mixesDemo } from '../lib/demo';
import '../styles/goo/fuse.css';

const STATE_KEY = ['fuse'] as const;
const openDay = (at: number) => new Date(at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });

type Phase = 'idle' | 'open' | 'grab' | 'feed' | 'gulp' | 'chew' | 'spit' | 'done';

const STATUS: Partial<Record<Phase, string>> = {
  open: 'Крашик открывает рот…',
  grab: 'Трубы гудят…',
  feed: 'Набор летит по трубам…',
  gulp: 'Ам!',
  chew: 'Переваривает набор…',
  spit: 'Тьфу! Дроп!',
};
const MOOD: Record<Exclude<Phase, 'idle' | 'done'>, KrashMood> = { open: 'wow', grab: 'wow', feed: 'wow', gulp: 'win', chew: 'sleep', spit: 'wow' };

/**
 * Winter Fuse (rules in shared/fuse.ts): 3–4 brainrots in, one random out. «Goo Park» (2027-01): Крашик's fusion lab — the jars are
 * the stake, the lever starts it, Крашик in the reactor eats the set and the hatch gives the prize.
 */
export function Fuse() {
  const me = useMe();
  const catalog = useCatalog();
  const fuseEvent = useEvents(useNow(5000)).some((e) => e.id === 'fuse');
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<FuseState>('/api/fuse'), staleTime: 30_000 });
  const opensAt = state.data?.opensAt ?? 0;
  const opened = useReached(opensAt);
  const soon = opensAt && !opened ? opensAt : 0;
  const [picked, setPicked] = useState<number[]>([]);
  const [fast, setFast] = useState(false);
  const [pending, setPending] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [feeding, setFeeding] = useState<{ key: number; images: string[] } | null>(null);
  const [poked, setPoked] = useState(false);
  const lastPoke = useRef(0);
  const [drop, setDrop] = useState<{ result: FuseResult; key: number; from: Brainrot[] } | null>(null);
  const [sheet, setSheet] = useState(false);
  const [picking, setPicking] = useState(false);
  const [selling, setSelling] = useState(false);
  const [pace, setPace] = useState(1);
  const [verified, setVerified] = useState<boolean | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const unapplied = useRef<Me | null>(null);

  useEffect(
    () => () => {
      if (unapplied.current) setMe(unapplied.current);
    },
    [],
  );

  // Provably fair: the revealed key hashes to what was shown and picks this very brainrot from the catalog.
  useEffect(() => {
    if (!drop) return;
    let alive = true;
    const r = drop.result;
    Promise.all([sha256Hex(r.seed), sha256Hex(fuseMessage(r.seed))])
      .then(([h, k]) => {
        const table = fuseTable(r.stakeValue, catalog.targets);
        if (alive) setVerified(h === r.hash && !!table && pickFuse(table, k).id === r.brainrotId);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [drop, catalog.targets]);

  const busy = pending || (phase !== 'idle' && phase !== 'done');
  const frozen = !!me.user.frozen;
  const free = me.inventory.filter((i) => !i.withdrawalId);
  const pickedItems = picked.flatMap((id) => {
    const item = free.find((i) => i.id === id);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const stakeValue = round2(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const table = useMemo(() => (stakeValue > 0 ? fuseTable(stakeValue, catalog.targets) : null), [stakeValue, catalog.targets]);
  const problem = frozen
    ? 'Аккаунт заморожен — играть нельзя'
    : pickedItems.length < MIN_FUSE_ITEMS
      ? `Выбери ещё ${MIN_FUSE_ITEMS - pickedItems.length}`
      : !table
        ? 'Слишком дорогой набор — машине нечем ответить'
        : null;

  function toggle(item: InventoryItem) {
    if (busy) return;
    if (phase === 'done') setPhase('idle');
    if (picked.includes(item.id)) {
      sfx.tap();
      setPicked((list) => list.filter((id) => id !== item.id));
      return;
    }
    if (mixesDemo(pickedItems.map((p) => p.item), item)) {
      sfx.error();
      toast(MIXED_DEMO);
      return;
    }
    if (pickedItems.length >= MAX_FUSE_ITEMS) {
      sfx.error();
      toast(`В фьюз — до ${MAX_FUSE_ITEMS} брейнротов. Нажми на банку, чтобы убрать`);
      return;
    }
    sfx.tap();
    setPicked((list) => [...list.filter((id) => pickedItems.some((p) => p.item.id === id)), item.id]);
  }

  /** «Автоподбор»: the cheapest brainrots fill the free slots — a fuse is a good place for junk. */
  function autoPick(like?: Brainrot[]) {
    if (busy) return;
    const taken = new Set(pickedItems.map((p) => p.item.id));
    const pool = free
      .filter((i) => !taken.has(i.id) && catalog.byId.has(i.brainrotId))
      .map((i) => ({ i, price: catalog.byId.get(i.brainrotId)!.price }));
    const chosen = pickedItems.map((p) => p.item.id);
    if (like?.length) {
      // «Повторить похожий набор»: the closest prices to the last set.
      for (const b of like) {
        const best = pool.filter((x) => !chosen.includes(x.i.id)).sort((a, z) => Math.abs(a.price - b.price) - Math.abs(z.price - b.price))[0];
        if (best && chosen.length < MAX_FUSE_ITEMS) chosen.push(best.i.id);
      }
    } else {
      for (const x of pool.sort((a, z) => a.price - z.price)) if (chosen.length < MAX_FUSE_ITEMS) chosen.push(x.i.id);
    }
    if (chosen.length < MIN_FUSE_ITEMS) {
      sfx.error();
      toast(`Нужно хотя бы ${MIN_FUSE_ITEMS} брейнрота — открой кейс, и они появятся`);
      return;
    }
    sfx.tap();
    if (phase === 'done') setPhase('idle');
    setPicked(chosen);
  }

  function clear() {
    if (busy) return;
    sfx.tap();
    setPicked([]);
  }

  async function go() {
    if (busy || problem) return;
    const from = pickedItems.map((p) => p.b);
    setPending(true);
    let r: { result: FuseResult; me: Me };
    try {
      r = await act<FuseResult>('/api/fuse', { itemIds: pickedItems.map((p) => p.item.id) });
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      setPending(false);
      return;
    }
    const res = r.result;
    unapplied.current = r.me;
    // The set stays in the jars (now as what is being eaten) while the stake empties.
    setFeeding({ key: Date.now(), images: from.map((b) => b.image) });
    setPending(false);
    setPicked([]);
    setVerified(null);
    setDrop(null);
    queryClient.setQueryData<FuseState>(STATE_KEY, (old) => (old ? { ...old, nextHash: res.nextHash } : old));
    const top = scene.current?.getBoundingClientRect().top ?? 0;
    if (top < 56 || top > window.innerHeight * 0.4) window.scrollBy({ top: top - 72, behavior: reduced() ? 'auto' : 'smooth' });

    const pace = fast ? 0.45 : 1;
    setPace(pace);
    haptic('tap');
    // Крашик opens his mouth…
    setPhase('open');
    sfx.creak();
    await sleep(460 * pace);
    // …the pipes start to hum…
    setPhase('grab');
    sfx.slurp();
    await sleep(440 * pace);
    // …and the set flies down to him.
    setPhase('feed');
    for (let k = 0; k < from.length; k++) setTimeout(() => sfx.absorb(), (180 + k * 90) * pace);
    await sleep((480 + from.length * 90) * pace);
    // Gulp!
    setPhase('gulp');
    setFeeding(null);
    sfx.gulp();
    haptic('error');
    await sleep(620 * pace);
    setPhase('chew');
    sfx.knock();
    setTimeout(() => sfx.ghost(), 260 * pace);
    await sleep(1300 * pace);
    // Spit: the hatch throws the drop out.
    setPhase('spit');
    sfx.slurp();
    sfx.flash();
    const won = catalog.byId.get(res.brainrotId);
    const rare = !!won && ['legendary', 'secret'].includes(tierOf(won.price));
    setDrop({ result: res, key: Date.now(), from });
    await sleep(380 * pace);
    if (res.value >= res.stakeValue) {
      if (res.multiplier >= 1.5 || rare) sfx.bigWin();
      else sfx.win();
      haptic('success');
    } else {
      sfx.lose();
      haptic('tap');
    }
    await sleep(650 * pace);
    unapplied.current = null;
    setMe(r.me);
    setPhase('done');
    setSheet(true);
    queryClient.setQueryData<FuseState>(STATE_KEY, (old) =>
      old ? { ...old, mine: [{ from: from.map((b) => b.id), brainrotId: res.brainrotId, stakeValue: res.stakeValue, value: res.value, at: Date.now() }, ...old.mine].slice(0, 12) } : old,
    );
    if (res.value > res.stakeValue) void queryClient.invalidateQueries({ queryKey: STATE_KEY });
  }

  /** Poke Крашик while he rests: he growls and shudders. */
  function poke() {
    if (busy || Date.now() - lastPoke.current < 900) return;
    lastPoke.current = Date.now();
    sfx.growl();
    haptic('tap');
    setPoked(true);
    setTimeout(() => setPoked(false), 650);
  }

  async function sell() {
    if (!drop || selling) return;
    setSelling(true);
    try {
      const r = await act<{ coins: number }>('/api/inventory/sell', { itemIds: [drop.result.itemId] });
      setMe(r.me);
      sfx.coin();
      toast(`Продано за ${formatCoins(r.result.coins)} B`, 'success');
      setSheet(false);
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setSelling(false);
    }
  }

  function again() {
    setSheet(false);
    if (drop) autoPick(drop.from);
  }

  const r = drop?.result ?? null;
  const prize = r ? catalog.byId.get(r.brainrotId) ?? null : null;
  const outcome = r ? fuseOutcome(r.stakeValue, r.value) : null;
  const profit = !!r && r.value >= r.stakeValue;
  const mine = state.data?.mine ?? [];
  const top = state.data?.top ?? [];
  const nothing = free.length < MIN_FUSE_ITEMS;
  const closed = soon > 0 && !me.user.isAdmin;
  // What stands in the jars: the set being eaten, or the one being picked.
  const jars = Array.from({ length: MAX_FUSE_ITEMS }, (_, k) => pickedItems[k] ?? null);
  const eaten = feeding?.images ?? [];
  const count = feeding ? eaten.length : pickedItems.length;
  const mood: KrashMood =
    phase === 'done' ? (profit ? 'win' : 'sad') : phase !== 'idle' ? MOOD[phase] : poked ? 'wow' : closed ? 'sleep' : !pickedItems.length ? 'idle' : problem ? 'sly' : 'win';
  const status =
    STATUS[phase] ??
    (phase === 'done' && prize ? `${prize.name} · ${formatCoins(r!.value)} B` : closed ? 'Крашик копит аппетит' : !pickedItems.length ? 'Крашик голодный' : problem && !frozen && table ? 'Мало! Ещё хочет' : problem ? 'Такое не съест' : 'Дёргай рычаг!');
  const openPick = () => {
    if (busy) return;
    sfx.tap();
    setPicking(true);
  };

  return (
    <section className={cx('g2-game fus', fuseEvent && 'is-event')} aria-labelledby="fuse-title">
      <GameHead
        id="fuse-title"
        title="Winter Fuse"
        how="Как фьюзить"
        steps={[
          { icon: 'bag', title: 'Заполни банки', text: 'Любые 3–4 брейнрота из инвентаря. Их суммарная цена и есть ставка.' },
          { icon: 'fuse', title: 'Дёрни рычаг', text: 'Крашик съест набор и выплюнет одного случайного брейнрота — от дешёвого до двух ставок.' },
          { icon: 'bonus', title: 'Забери или продай', text: 'Дроп сразу в инвентаре: оставь, продай или зафьюзь снова.' },
        ]}
        note={
          <>
            Чаще выпадает брейнрот <b>дешевле набора</b>, иногда — дороже, но не больше x2. Разброс «Может выпасть» считается по настоящему каталогу: чего там нет, то и не выпадет.
          </>
        }
      >
        <FastToggle on={fast} onChange={setFast} disabled={busy} />
      </GameHead>

      <div className="fus-main">
        <EventBanner id="fuse" />
        <div className={cx('fus-scene', `is-${phase}`, profit && phase !== 'idle' && 'is-profit', poked && 'is-poked', closed && 'is-closed', !closed && !problem && !busy && 'is-ready')} style={{ '--pace': pace, '--n': count } as CSSProperties} ref={scene}>
          <FuseMachine />
          <span className="fus-needle" aria-hidden="true" />
          <div className="fus-jars">
            {jars.map((p, k) => (
              <button
                key={k}
                type="button"
                className={cx('fus-jar', p && !feeding && 'is-full')}
                onClick={() => (p ? toggle(p.item) : openPick())}
                disabled={busy || closed || frozen}
                aria-label={p ? `Убрать ${p.b.name}` : `Банка ${k + 1}: положить брейнрота`}
              >
                <JarArt />
                {p && !feeding ? (
                  <span key={p.item.id} className="fus-jar__in" data-private="stakes">
                    <img src={p.b.image} alt="" decoding="async" draggable={false} />
                    <small>{formatCoins(p.b.price)}</small>
                    {p.item.demo && <DemoTag corner />}
                  </span>
                ) : busy ? null : (
                  <span className="fus-jar__plus">{k < MIN_FUSE_ITEMS ? <Glyph name="plus" size={24} /> : <small>можно и 4</small>}</span>
                )}
              </button>
            ))}
          </div>
          {eaten.map((src, i) => (
            <img key={`${feeding!.key}-${i}`} className={cx('fus-fly', (phase === 'feed' || phase === 'gulp') && 'is-going')} src={src} alt="" style={{ '--i': i, '--dx': 1.5 - i } as CSSProperties} />
          ))}

          <button type="button" className="fus-core" onPointerDown={poke} aria-label="Потыкать Крашика" disabled={busy}>
            <span className="fus-core__krash">
              <Krash pose="face" mood={mood} />
            </span>
            <ReactorGlass />
          </button>
          <span className="fus-steam" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="fus-door" aria-hidden="true">
            <i />
          </span>
          <button type="button" className="fus-lever" onClick={() => void go()} disabled={!!problem || busy || closed} aria-label="Дёрнуть рычаг — зафьюзить">
            <LeverArt />
          </button>
          {drop && prize && (phase === 'spit' || phase === 'done') && (
            <span key={drop.key} className={cx('fus-drop', `tier-${tierOf(prize.price)}`)} aria-hidden="true">
              <img src={prize.image} alt="" />
              <Burst count={profit ? 24 : 10} spread={profit ? 1.1 : 0.7} />
            </span>
          )}
          <p className="fus-status" role="status">
            <span key={status}>{status}</span>
          </p>
          {/* Closed until the day the setting names: a sign hangs on the reactor, the timer says when it opens. */}
          {soon > 0 && (
            <div className="fus-soon" role="status">
              <small>Откроется через</small>
              <b>
                <Countdown
                  to={soon}
                  format={(ms) => {
                    const d = Math.floor(ms / 86400000);
                    return (d > 0 ? d + 'д ' : '') + formatCountdown(ms % 86400000);
                  }}
                />
              </b>
              <small>
                {openDay(soon)}
                {me.user.isAdmin ? ' · админам уже можно' : ''}
              </small>
            </div>
          )}
        </div>
      </div>

      <div className="g2-side">
        <div className="fus-sum">
          <dl data-private="stakes">
            <div>
              <dt>Сумма набора</dt>
              <dd>
                <Coin size={17} /> {formatCoins(stakeValue)}
              </dd>
            </div>
            <div className="is-range">
              <dt>Может выпасть</dt>
              <dd>{table ? `${formatCoins(table.min)} – ${formatCoins(table.max)}` : '—'}</dd>
            </div>
          </dl>
          <div className="fus-sum__tools">
            <button type="button" className="btn btn--sm" data-tone="sky" onClick={() => autoPick()} disabled={busy || closed || frozen || nothing || pickedItems.length >= MAX_FUSE_ITEMS}>
              <Glyph name="bolt" size={20} /> Автоподбор
            </button>
            <button type="button" className="btn btn--sm" onClick={clear} disabled={busy || !pickedItems.length}>
              Очистить
            </button>
          </div>
        </div>
        <RunChips label="Мои фьюзы" runs={mine.map((m, i) => ({ key: `${m.at}-${i}`, up: m.value >= m.stakeValue, text: `x${fuseOutcome(m.stakeValue, m.value).multiplier.toFixed(2)}` }))} />
        <FairLine>
          {r && phase === 'done' ? (
            <>
              Ключ фьюза <code>{r.seed.slice(0, 10)}…</code> {verified === true && <span className="is-ok">совпал с хэшем</span>}
              {verified === false && <span className="is-bad">не совпадает</span>}
            </>
          ) : (
            <>
              Следующий фьюз уже решён, хэш <code>{(state.data?.nextHash ?? '').slice(0, 10)}…</code>
            </>
          )}
        </FairLine>
        <FameBoard
          id="fuse-top-title"
          title="Лучшие фьюзы"
          empty="Пока пусто. Первый удачный фьюз займёт эту доску."
          rows={top.map((t, i) => ({ key: `${t.at}-${i}`, name: t.name, sub: `набор ${formatCoins(t.stakeValue)} · x${t.multiplier.toFixed(2)}`, value: t.value, b: catalog.byId.get(t.brainrotId) }))}
        />
      </div>

      <Dock>
        {frozen ? (
          <button type="button" className="btn btn--lg" disabled>
            {problem}
          </button>
        ) : closed ? (
          <button type="button" className="btn btn--lg" disabled>
            <Glyph name="clock" size={26} /> Откроется {openDay(soon)}
          </button>
        ) : nothing && !busy ? (
          <a className="btn btn--primary btn--lg" href="#/">
            <Glyph name="cases" size={28} /> Нужно {MIN_FUSE_ITEMS} брейнрота — открыть кейс
          </a>
        ) : !busy && pickedItems.length < MIN_FUSE_ITEMS ? (
          <button type="button" className="btn btn--primary btn--lg" onClick={openPick}>
            <Glyph name="plus" size={24} />{' '}
            {pickedItems.length
              ? `Добавить ещё ${MIN_FUSE_ITEMS - pickedItems.length} ${plural(MIN_FUSE_ITEMS - pickedItems.length, 'брейнрота', 'брейнротов', 'брейнротов')}`
              : 'Выбрать набор'}
          </button>
        ) : (
          <button type="button" className="btn btn--primary btn--lg" disabled={!!problem || busy} onClick={() => void go()}>
            {pending ? 'Секунду…' : busy ? 'Фьюзим…' : problem ? problem : (
              <>
                <Glyph name="fuse" size={28} /> Зафьюзить
              </>
            )}
          </button>
        )}
      </Dock>

      <StakeSheet open={picking} onClose={() => setPicking(false)} picked={pickedItems.map((p) => p.item.id)} max={MAX_FUSE_ITEMS} onToggle={toggle} />

      <Sheet open={sheet && !!r && !!prize} onClose={() => setSheet(false)} title={profit ? 'Окуп!' : 'Дешевле набора'}>
        {r && prize && outcome && (
          <div className={cx('fus-card', `tier-${tierOf(prize.price)}`, profit && 'is-profit')}>
            <div className="fus-card__art">
              <span className="g-rays" aria-hidden="true" />
              <img src={prize.image} alt="" />
              <span className="fus-card__krash" aria-hidden="true">
                <Krash pose="face" mood={profit ? 'win' : 'sad'} />
              </span>
              <b className="fus-card__x">x{outcome.multiplier.toFixed(2)}</b>
            </div>
            <h3>{prize.name}</h3>
            <p className="fus-card__price">
              <Coin size={24} /> {formatCoins(r.value)}
            </p>
            <p className="fus-card__vs">
              Набор стоил {formatCoins(r.stakeValue)} · {outcome.percent >= 0 ? '+' : '−'}
              {Math.abs(Math.round(outcome.percent))}%
            </p>
            <div className="fus-card__actions">
              <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => setSheet(false)}>
                Забрать
              </button>
              <button type="button" className="btn btn--gold" onClick={() => void sell()} disabled={selling}>
                Продать за {formatCoins(r.value)}
              </button>
              <button type="button" className="btn" onClick={again}>
                Похожий набор
              </button>
            </div>
          </div>
        )}
      </Sheet>
      {profit && outcome && outcome.multiplier >= 1.5 && phase === 'done' && drop && <Confetti key={drop.key} count={56} />}
    </section>
  );
}
