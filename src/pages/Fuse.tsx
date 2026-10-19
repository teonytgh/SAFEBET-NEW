import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Burst, Confetti } from '../components/Fx';
import { NightSky } from '../components/HalloweenArt';
import { Icon } from '../components/Icon';
import { InventoryGrid, type InventoryItem } from '../components/InventoryGrid';
import { Sheet } from '../components/Sheet';
import { FastToggle } from '../components/Toggle';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe, type Me } from '../api/queries';
import { MAX_FUSE_ITEMS, MIN_FUSE_ITEMS, fuseMessage, fuseOutcome, fuseTable, pickFuse, type FuseResult, type FuseState } from '../../shared/fuse';
import { round2 } from '../../shared/money';
import type { Brainrot } from '../../shared/types';
import layout from '../lib/fuse-layout.json';
import { cx, formatCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { sha256Hex, sleep } from '../lib/halloween';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';

const STATE_KEY = ['fuse'] as const;
const pt = (p: number[]) => ({ x: `${p[0]}%`, y: `${p[1]}%` });
const MOUTH_CLIP = `polygon(${layout.mouth.map((p) => `${p[0]}% ${p[1]}%`).join(', ')})`;
/** How far the door slides up to open the mouth fully, in % of the picture. */
const DOOR_LIFT = Math.max(...layout.mouth.map((p) => p[1]!)) - Math.min(...layout.mouth.map((p) => p[1]!));

type Phase = 'idle' | 'open' | 'feed' | 'chew' | 'spit' | 'done';

const STATUS: Partial<Record<Phase, string>> = {
  open: 'Запускаю фьюз…',
  feed: 'Дом глотает набор…',
  chew: 'Считаю дроп…',
  spit: 'Дроп!',
};

export function Fuse() {
  const me = useMe();
  const catalog = useCatalog();
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<FuseState>('/api/fuse'), staleTime: 30_000 });
  const [picked, setPicked] = useState<number[]>([]);
  const [fast, setFast] = useState(false);
  const [pending, setPending] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [feeding, setFeeding] = useState<{ key: number; images: string[] } | null>(null);
  const [drop, setDrop] = useState<{ result: FuseResult; key: number; from: Brainrot[] } | null>(null);
  const [sheet, setSheet] = useState(false);
  const [selling, setSelling] = useState(false);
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
        const table = fuseTable(r.stakeValue, catalog.active);
        if (alive) setVerified(h === r.hash && !!table && pickFuse(table, k).id === r.brainrotId);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [drop, catalog.active]);

  const busy = pending || (phase !== 'idle' && phase !== 'done');
  const frozen = !!me.user.frozen;
  const free = me.inventory.filter((i) => !i.withdrawalId);
  const pickedItems = picked.flatMap((id) => {
    const item = free.find((i) => i.id === id);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const stakeValue = round2(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const table = useMemo(() => (stakeValue > 0 ? fuseTable(stakeValue, catalog.active) : null), [stakeValue, catalog.active]);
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
    if (pickedItems.length >= MAX_FUSE_ITEMS) {
      sfx.error();
      toast(`В фьюз — до ${MAX_FUSE_ITEMS} брейнротов. Нажми на слот, чтобы убрать`);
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
      toast(`Нужно хотя бы ${MIN_FUSE_ITEMS} брейнрота — купи в магазине или открой кейс`);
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
    setPending(false);
    setPicked([]);
    setVerified(null);
    setDrop(null);
    queryClient.setQueryData<FuseState>(STATE_KEY, (old) => (old ? { ...old, nextHash: res.nextHash } : old));
    const top = scene.current?.getBoundingClientRect().top ?? 0;
    if (top < 56 || top > window.innerHeight * 0.4) window.scrollBy({ top: top - 72, behavior: 'smooth' });

    const pace = fast ? 0.45 : 1;
    haptic('tap');
    setPhase('open');
    sfx.creak();
    await sleep(520 * pace);
    setPhase('feed');
    setFeeding({ key: Date.now(), images: from.map((b) => b.image) });
    sfx.whoosh();
    for (let k = 0; k < from.length; k++) setTimeout(() => sfx.absorb(), (380 + k * 140) * pace);
    await sleep((640 + from.length * 140) * pace);
    setPhase('chew');
    setFeeding(null);
    sfx.knock();
    haptic('error');
    setTimeout(() => sfx.ghost(), 260 * pace);
    await sleep(1300 * pace);
    setPhase('spit');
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
  const slots = Array.from({ length: MAX_FUSE_ITEMS }, (_, k) => pickedItems[k] ?? null);

  return (
    <section className="game fuse" aria-labelledby="fuse-title">
      <div className="pk-head">
        <div className="fuse-title">
          <span className="fuse-title__new">Новый режим</span>
          <h1 id="fuse-title" className="page-title">
            Haunted Fuse
          </h1>
        </div>
        <FastToggle on={fast} onChange={setFast} disabled={busy} />
      </div>
      <p className="fuse-lead">Положи 2–4 брейнрота — дом проглотит их и выплюнет одного случайного. Чем дороже набор, тем дороже может выпасть.</p>

      <div className={cx('pk-scene', 'fuse-scene', `is-${phase}`, profit && phase !== 'idle' && 'is-profit')} ref={scene}>
        <NightSky />
        <div
          className="fuse-house"
          style={
            {
              '--mx': pt(layout.mouthCenter).x,
              '--my': pt(layout.mouthCenter).y,
              '--px': pt(layout.pad).x,
              '--py': pt(layout.pad).y,
              '--cx': pt(layout.chimney).x,
              '--cy': pt(layout.chimney).y,
              '--lift': `${-DOOR_LIFT}%`,
            } as CSSProperties
          }
        >
          <img className="fuse-house__body" src="/fuse/house.webp" alt="Дом-фьюз с глазами-окнами и пастью-воротами" />
          <span className="fuse-house__lava" aria-hidden="true" />
          <span className="fuse-house__door" style={{ clipPath: MOUTH_CLIP }} aria-hidden="true">
            <img src="/fuse/door.webp" alt="" />
          </span>
          <img className="fuse-house__mouth" src="/fuse/mouth.webp" alt="" aria-hidden="true" />
          <img className="fuse-house__eyes" src="/fuse/eyes.webp" alt="" aria-hidden="true" />
          <span className="fuse-smoke" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {feeding && (
            <span key={feeding.key} className="fuse-feed" aria-hidden="true">
              {feeding.images.map((src, i) => (
                <img key={i} src={src} alt="" style={{ '--i': i, '--n': feeding.images.length } as CSSProperties} />
              ))}
            </span>
          )}
          {drop && prize && (phase === 'spit' || phase === 'done') && (
            <span key={drop.key} className={cx('fuse-drop', profit && 'is-profit')} aria-hidden="true">
              <span className="fuse-drop__rays" />
              <img src={prize.image} alt="" />
              <Burst count={profit ? 30 : 14} spread={profit ? 1.2 : 0.8} />
            </span>
          )}
        </div>
        <p className="fuse-status" role="status">
          <span key={phase}>{STATUS[phase] ?? (phase === 'done' && prize ? `${prize.name} · ${formatCoins(r!.value)} B` : 'Haunted Fuse ждёт набор')}</span>
        </p>
        <span className="pk-fog pk-fog--front" />
      </div>

      <div className="panel fuse-stake">
        <div className="fuse-stake__head">
          <span>Ставка</span>
          <b className={cx(pickedItems.length >= MIN_FUSE_ITEMS && 'is-ready')}>
            {pickedItems.length}/{MAX_FUSE_ITEMS}
          </b>
        </div>
        <div className="fuse-slots">
          {slots.map((p, k) =>
            p ? (
              <button key={p.item.id} type="button" className={cx('fuse-slot', 'is-filled', `tier-${tierOf(p.b.price)}`)} onClick={() => toggle(p.item)} disabled={busy} aria-label={`Убрать ${p.b.name}`}>
                <BrainrotThumb brainrot={p.b} size={46} />
                <small>{formatCoins(p.b.price)}</small>
              </button>
            ) : (
              <span key={`empty-${k}`} className="fuse-slot">
                {k + 1}
              </span>
            ),
          )}
        </div>
        <p className="hint">{pickedItems.length ? 'Нажми на слот, чтобы убрать.' : 'Выбери набор ниже или нажми «Автоподбор».'}</p>
        <div className="fuse-tools">
          <button type="button" className="btn btn--ghost fuse-auto" onClick={() => autoPick()} disabled={busy}>
            <Icon name="bolt" size={18} /> Автоподбор
          </button>
          <button type="button" className="btn btn--ghost fuse-clear" onClick={clear} disabled={busy || !pickedItems.length} aria-label="Очистить набор">
            <Icon name="close" size={18} />
          </button>
        </div>
        <dl className="fuse-sum">
          <div>
            <dt>Сумма набора</dt>
            <dd>
              {formatCoins(stakeValue)} <Coin size={14} />
            </dd>
          </div>
          <div>
            <dt>Может выпасть</dt>
            <dd className="is-green">
              {table ? (
                <>
                  {formatCoins(table.min)} – {formatCoins(table.max)} <Coin size={14} />
                </>
              ) : (
                '—'
              )}
            </dd>
          </div>
        </dl>
        <button type="button" className="btn btn--primary btn--lg btn--block fuse-go" disabled={!!problem || busy} onClick={go}>
          {pending ? 'Секунду…' : busy ? 'Фьюзим…' : problem ?? (
            <>
              <Icon name="fuse" size={20} /> Зафьюзить
            </>
          )}
        </button>
      </div>

      <h2 className="section-title">Твои брейнроты</h2>
      <InventoryGrid items={free} selected={pickedItems.map((p) => p.item.id)} disabled={busy} onPick={toggle} onOpenShop={() => (window.location.hash = routeHref('upgrader'))} sortable />

      <ol className="fuse-steps">
        <li>
          <b>1</b>
          <span>
            <strong>Выбери набор</strong> Любые 2–4 брейнрота из инвентаря. Их суммарная цена и есть ставка.
          </span>
        </li>
        <li>
          <b>2</b>
          <span>
            <strong>Зафьюзь</strong> Дом проглотит набор и выплюнет одного случайного брейнрота — от дешёвого до двух ставок.
          </span>
        </li>
        <li>
          <b>3</b>
          <span>
            <strong>Забери или продай</strong> Дроп сразу в инвентаре: оставь, продай или зафьюзь снова.
          </span>
        </li>
      </ol>

      <p className="pk-fair hw-fair">
        <Icon name="shield" size={14} /> Честная игра · следующий фьюз: хэш <code>{(state.data?.nextHash ?? '').slice(0, 12)}…</code>
        {r && phase === 'done' && (
          <>
            {' '}
            · ключ прошлого <code>{r.seed.slice(0, 8)}…</code> {verified === true && <span className="pk-fair__ok">совпадает ✓</span>}
            {verified === false && <span className="pk-fair__bad">не совпадает</span>}
          </>
        )}
      </p>

      {mine.length > 0 && (
        <div className="history" aria-label="Мои фьюзы">
          {mine.map((m, i) => (
            <span key={`${m.at}-${i}`} className={cx('history__chip', m.value >= m.stakeValue ? 'is-high' : 'is-low')}>
              x{fuseOutcome(m.stakeValue, m.value).multiplier.toFixed(2)}
            </span>
          ))}
        </div>
      )}

      {top.length > 0 && (
        <section className="panel hw-top" aria-labelledby="fuse-top-title">
          <h2 id="fuse-top-title" className="panel__title">
            Лучшие фьюзы
          </h2>
          <ol className="hw-top__list">
            {top.map((t, i) => {
              const b = catalog.byId.get(t.brainrotId);
              return (
                <li key={`${t.at}-${i}`} className={cx('hw-top__row', i < 3 && 'is-podium')}>
                  <span className="hw-top__rank">{i + 1}</span>
                  <span className="hw-top__who">
                    <b>{t.name}</b>
                    <small>
                      {formatCoins(t.stakeValue)} B → x{t.multiplier.toFixed(2)}
                    </small>
                  </span>
                  {b && <BrainrotThumb brainrot={b} size={30} />}
                  <span className="hw-top__value">
                    <Coin size={13} /> {formatCoins(t.value)}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <Sheet open={sheet && !!r && !!prize} onClose={() => setSheet(false)} title="Твой дроп" className="fuse-result">
        {r && prize && outcome && (
          <div className={cx('fuse-card', `tier-${tierOf(prize.price)}`, profit && 'is-profit')}>
            <span className="fuse-card__rays" aria-hidden="true" />
            <img className="fuse-card__img" src={prize.image} alt="" />
            <p className="fuse-card__name">{prize.name}</p>
            <p className="fuse-card__price">
              {formatCoins(r.value)} <Coin size={22} />
            </p>
            <p className="fuse-card__chips">
              <span className={cx('chip chip--sm', 'fuse-card__x', profit ? 'is-up' : 'is-down')}>x{outcome.multiplier.toFixed(2)}</span>
              <span className="chip chip--sm">
                {outcome.percent >= 0 ? '+' : '−'}
                {Math.abs(Math.round(outcome.percent))}% к ставке
              </span>
              <span className="chip chip--sm">Ставка {formatCoins(r.stakeValue)} B</span>
            </p>
            <div className="fuse-card__actions">
              <button type="button" className="btn btn--primary" onClick={() => setSheet(false)}>
                Забрать
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => void sell()} disabled={selling}>
                Продать за {formatCoins(r.value)} B
              </button>
            </div>
            <button type="button" className="btn btn--ghost btn--block" onClick={again}>
              Повторить похожий набор
            </button>
          </div>
        )}
      </Sheet>
      {profit && outcome && outcome.multiplier >= 1.5 && phase === 'done' && drop && <Confetti key={drop.key} count={56} />}
    </section>
  );
}
