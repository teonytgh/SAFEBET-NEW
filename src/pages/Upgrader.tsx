import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import '../styles/goo/upgrader.css';
import { takeUpgraderStake } from '../lib/upgradeStake';
import { MutIcon } from '../components/MutMark';
import { MutationPicker } from '../components/MutationPicker';
import { BrainrotCard } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { ConsolationSheet } from '../components/ConsolationSheet';
import { EmptyState } from '../components/EmptyState';
import { EventBanner, useEvents } from '../components/Events';
import { GameHistory } from '../components/GameHistory';
import { Glyph, type GooIcon } from '../components/Glyph';
import { Icon } from '../components/Icon';
import type { InventoryItem } from '../components/InventoryGrid';
import { ShareWinButton } from '../components/ShareWin';
import { UpgradeRing, type UpgradeRingHandle } from '../components/UpgradeRing';
import { Dock } from '../components/goo/Dock';
import type { KrashMood } from '../components/goo/Krash';
import { MyBrainrots, NothingFound, PickBar, nameMatches, usePortions, useQueryText, type PickSort } from '../components/goo/PickGrid';
import { errorMessage } from '../api/client';
import { act, setMe, useCatalog, useMe, type Me } from '../api/queries';
import type { Brainrot } from '../../shared/types';
import { MAX_UPGRADE_CHANCE, MIN_UPGRADE_STAKE, maxUpgradeMultiplier, pointerAngle, tooFar, targetForChance, targetForMultiplier, upgradeChance } from '../../shared/upgrader';
import { useNow } from '../lib/useNow';
import { cx, formatChance, formatCoins, plural } from '../lib/format';
import { routeHref } from '../lib/router';
import { SOUND_EVENT, isMuted, setMuted, sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';
import { useLayout } from '../store/layout';
import { MIXED_DEMO, mixesDemo } from '../lib/demo';

type Tab = 'mine' | 'targets' | 'wish';
const WISH_KEY = 'brainrotcrash:up-wish';

/**
 * Quick picks (back at the owner's word, 2026-11-06): x2 / x5 / x10 take the target closest to that multiplier, 75 / 50 /
 * 30 / 10 % the target whose REAL chance is closest — the ring then shows that target's own chance, the one rolled.
 */
const QUICK_X = [2, 4, 5, 10];
const QUICK = [0.75, 0.5, 0.3, 0.1];
const SUGGEST_X = [1.2, 1.5, 2, 2.5, 3, 4, 5, 8, 10, 15];
/** Same limit as the server. */
const MAX_ITEMS = 5;
const TARGET_ORDERS: readonly PickSort[] = ['cheap', 'expensive'];
const LISTS: { id: Tab; label: string; icon: GooIcon }[] = [
  { id: 'mine', label: 'Мои', icon: 'bag' },
  { id: 'targets', label: 'Все брейнроты', icon: 'target' },
  { id: 'wish', label: 'Желаемые', icon: 'star' },
];

/**
 * The owner's spin: done within 4 s of the tap (iteration 39: 3.5 s of turning + the server's answer), 5 turns, slowing
 * down all the way; «быстро» stays for those in a hurry.
 */
/** 2026-11-06 (the owner: «сначала очень быстро… медленно остановился, +2 сек», then «заметно каждой секундой»): 8.5 s. */
const SPIN = {
  // 2026-11-28 (the owner: «сделай легко крутящий»): 4.5 s, 6 turns — a light spin with a soft stop (UPGRADE_CURVE).
  // 2026-12-11 (the new owner's video): 9 s, 8 turns — a pull back, a fast spin, a long brake and a slow creep.
  normal: { ms: 9000, turns: 8 },
  fast: { ms: 1600, turns: 3 },
};

interface Result {
  win: boolean;
  target: Brainrot;
  chance: number;
  /** What was on the table (shown burnt in the slot after a loss). */
  stake: Stake;
  /** The won brainrot's inventory row (for «Апгрейдить» / «Продать»). */
  itemId: number | null;
  key: number;
}

/** Stake pictures sucked out of the crate, up the glass pipe and into the wheel. */
interface Fly {
  key: number;
  images: string[];
}

interface UpgradeResponse {
  roll: number;
  win: boolean;
  chance: number;
  stakeValue: number;
  targetId: string;
  itemId: number | null;
  /** Set when a big loss earned a consolation spin. */
  consolationId: number | null;
}

/** What is on the table: up to 5 brainrots (no coins). */
interface Stake {
  items: Brainrot[];
  value: number;
}

const cents = (x: number) => Math.floor(x * 100 + 1e-6) / 100;
const timesText = (m: number) => `×${(m < 10 ? m.toFixed(2) : m < 100 ? m.toFixed(1) : String(Math.round(m))).replace('.', ',')}`;
const countText = (n: number) => `${n} ${plural(n, 'брейнрот', 'брейнрота', 'брейнротов')}`;

export function Upgrader() {
  const me = useMe();
  const catalog = useCatalog();
  const upgradeEvent = useEvents(useNow(30_000)).some((e) => e.id === 'upgrade');
  const [picked, setPicked] = useState<number[]>(takeUpgraderStake);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [fast, setFast] = useState(false);
  const [tab, setTab] = useState<Tab>('mine');
  // «Желаемые»: targets the player starred, kept on this device only.
  const [wish, setWish] = useState<string[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem(WISH_KEY) ?? '[]');
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 60) : [];
    } catch {
      return [];
    }
  });
  const toggleWish = (id: string) => {
    sfx.tap();
    const next = wish.includes(id) ? wish.filter((x) => x !== id) : [id, ...wish].slice(0, 60);
    setWish(next);
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(next));
    } catch {
      // Stays for this visit only.
    }
  };
  const [locked, setLocked] = useState<Stake | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [selling, setSelling] = useState(false);
  const [consolation, setConsolation] = useState<number | null>(null);
  const [spinChance, setSpinChance] = useState<number | null>(null);
  const [fly, setFly] = useState<Fly | null>(null);
  const [muted, setMutedState] = useState(isMuted);
  const ring = useRef<UpgradeRingHandle>(null);
  const scene = useRef<HTMLDivElement>(null);
  const lists = useRef<HTMLDivElement>(null);
  const pc = useLayout().mode === 'pc';
  const unapplied = useRef<Me | null>(null);

  useEffect(
    () => () => {
      if (unapplied.current) setMe(unapplied.current);
    },
    [],
  );

  // The HUD's sound button and the settings sheet share one switch.
  useEffect(() => {
    const sync = () => setMutedState(isMuted());
    window.addEventListener(SOUND_EVENT, sync);
    return () => window.removeEventListener(SOUND_EVENT, sync);
  }, []);

  function toggleSound() {
    setMuted(!muted);
    if (muted) sfx.tap();
  }

  const spinning = locked !== null;
  const busy = spinning || pending;
  const frozen = !!me.user.frozen;
  const items = me.inventory;
  // Items that left the inventory (sold, put on a withdrawal…) drop out of the stake by themselves.
  const pickedItems = picked.flatMap((id) => {
    const item = items.find((i) => i.id === id && !i.withdrawalId);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const itemsValue = cents(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const target = targetId ? catalog.byId.get(targetId) ?? null : null;
  const stake: Stake | null = locked ?? (pickedItems.length ? { items: pickedItems.map((p) => p.b), value: itemsValue } : null);
  const stakeValue = stake?.value ?? 0;
  const tooEasy = !!stake && !!target && target.price > stakeValue && upgradeChance(stakeValue, target.price) > MAX_UPGRADE_CHANCE;
  const farCap = stake ? maxUpgradeMultiplier(stakeValue) : null;
  const isFar = !!stake && !!target && tooFar(stakeValue, target.price);
  const liveChance = stake && target && target.price > stakeValue && !locked && !tooEasy && !isFar ? upgradeChance(stakeValue, target.price) : null;
  // While the needle turns the arc keeps the chance that is being played.
  const ringChance = liveChance ?? spinChance ?? (result && !stake ? result.chance : null);
  const multiplier = stake && target && target.price > stakeValue ? target.price / stakeValue : null;
  // A stake can aim at a regular brainrot or at one of its mutated copies (shared/mutations.ts).
  const blockReason = (b: Brainrot): string | null =>
    !stake ? null : b.price <= stakeValue ? 'дешевле ставки' : upgradeChance(stakeValue, b.price) > MAX_UPGRADE_CHANCE ? `шанс > ${MAX_UPGRADE_CHANCE * 100}%` : tooFar(stakeValue, b.price) ? 'слишком далеко' : null;
  // The grid shows regular brainrots; one is listed while it or any of its mutations can be the target.
  // Memoised by the stake's value (2026-11-28, the owner: «апгрейдер лагает, будто каждую проверяет»): the catalog
  // used to be filtered and sorted again on every tap.
  const hasStake = !!stake;
  const targets = useMemo(
    () =>
      hasStake
        ? catalog.active.filter((b) => !blockReason(b) || (catalog.mutantsOf.get(b.id) ?? []).some((m) => !blockReason(m))).sort((a, b) => a.price - b.price)
        : catalog.active.slice(1),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hasStake, stakeValue, catalog],
  );
  const [order, setOrder] = useState<PickSort>('cheap');
  const { text, setText, q } = useQueryText();
  const shownTargets = useMemo(() => {
    const list = targets.filter((b) => (tab !== 'wish' || wish.includes(b.id)) && nameMatches(b, q));
    if (order === 'expensive') list.reverse();
    // Brainrots only reachable through a mutation go after the ones this stake can aim at directly.
    return hasStake ? [...list.filter((b) => !blockReason(b)), ...list.filter((b) => blockReason(b))] : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targets, tab, wish, q, order, hasStake, stakeValue]);
  const portion = usePortions(shownTargets.length, `${tab}|${order}|${q}`);
  const [mutBase, setMutBase] = useState<Brainrot | null>(null);
  const mutOptions = mutBase
    ? [mutBase, ...(catalog.mutantsOf.get(mutBase.id) ?? [])]
        .sort((a, b) => a.price - b.price)
        .map((b) => ({ b, blocked: blockReason(b), chance: stake && b.price > stakeValue ? upgradeChance(stakeValue, b.price) : null }))
        .sort((a, b) => Number(!!a.blocked) - Number(!!b.blocked))
    : [];

  /**
   * After the stake changes: keep a target that still makes sense, else drop it — the player picks the target
   * themselves (2026-11-03, the owner: «не выбирай цель автоматически»; it used to jump to the x2 one).
   */
  function retarget(value: number) {
    if (target && value > 0 && (target.price <= value || upgradeChance(value, target.price) > MAX_UPGRADE_CHANCE || tooFar(value, target.price))) setTargetId(null);
  }

  function togglePick(item: InventoryItem) {
    if (busy) return;
    const price = catalog.byId.get(item.brainrotId)?.price ?? 0;
    setResult(null);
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
    if (pickedItems.length >= MAX_ITEMS) {
      sfx.error();
      toast(`В апгрейд — до ${MAX_ITEMS} брейнротов. Убери один, чтобы добавить другой`);
      return;
    }
    sfx.tap();
    setPicked((list) => [...list.filter((id) => pickedItems.some((p) => p.item.id === id)), item.id]);
    retarget(itemsValue + price);
  }

  // One stable handler for every target card, so a tap re-renders only the cards whose look changed.
  const cardAct = useRef<(b: Brainrot, muts: number) => void>(() => {});
  cardAct.current = (b, muts) => {
    if (!muts) return pickTarget(b);
    if (busy) return;
    sfx.tap();
    setMutBase(b);
  };
  const onTargetCard = useCallback((b: Brainrot, muts: number) => cardAct.current(b, muts), []);

  function pickTarget(b: Brainrot) {
    if (busy) return;
    sfx.tap();
    setTargetId(b.id);
    setResult(null);
  }

  const [sliderPct, setSliderPct] = useState<number | null>(null);
  const slide = sliderPct ?? (liveChance !== null ? Math.max(1, Math.round(liveChance * 100)) : 50);
  function quickPick(chance: number, multiplier?: number) {
    if (busy) return;
    if (!stake) {
      toast('Сначала выбери брейнротов в ставку — внизу, в «Мои»');
      showList('mine');
      return;
    }
    // Mutated copies count too: more prices, so the real chance lands closer to the one asked for.
    const found = multiplier ? targetForMultiplier(stakeValue, multiplier, catalog.targets) : targetForChance(stakeValue, chance, catalog.targets);
    if (!found) {
      toast('Дороже брейнрота пока нет');
      return;
    }
    sfx.tap();
    setTargetId(found.id);
    setResult(null);
  }

  function clearStake() {
    sfx.tap();
    setPicked([]);
  }

  async function start() {
    if (busy || !stake || !target || liveChance === null) return;
    const snapshot = stake;
    setPending(true);
    let response;
    try {
      response = await act<UpgradeResponse>('/api/upgrade', { itemIds: pickedItems.map((p) => p.item.id), targetId: target.id });
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      setPending(false);
      return;
    }
    setPending(false);
    const { roll, win, chance } = response.result;
    unapplied.current = response.me;
    const cfg = fast ? SPIN.fast : SPIN.normal;
    haptic('tap');
    sfx.whoosh();
    launch(snapshot);
    setSpinChance(chance);
    setLocked(snapshot);
    setPicked([]);
    setResult(null);
    await ring.current?.spin(pointerAngle(roll, chance), cfg.ms, cfg.turns);
    unapplied.current = null;
    setMe(response.me);
    setLocked(null);
    setSpinChance(null);
    setResult({ win, target, chance, stake: snapshot, itemId: response.result.itemId, key: Date.now() });
    // A win clears the target by itself (2026-11-28, the owner: «пока не нажмёшь икс — не начнётся»): the brainrot is
    // in the inventory, the win card offers to upgrade it on or sell it.
    if (win) setTargetId(null);
    if (win) {
      if (tierOf(target.price) === 'secret' || tierOf(target.price) === 'legendary') sfx.bigWin();
      else sfx.win();
    } else {
      sfx.lose();
    }
    // Let the loss sink in for a moment, then offer the consolation spin.
    const consolationId = response.result.consolationId;
    if (!win && consolationId) setTimeout(() => setConsolation(consolationId), 900);
  }

  /** The win card's «Апгрейдить»: the won brainrot becomes the new stake. */
  function upgradeWon() {
    const id = result?.win ? result.itemId : null;
    if (id == null) return;
    setResult(null);
    setPicked([id]);
  }

  /** The win card's «Продать · N»: sells the won brainrot at its catalog price. */
  async function sellWon() {
    const id = result?.win ? result.itemId : null;
    if (id == null || selling) return;
    setSelling(true);
    try {
      const r = await act<{ coins: number }>('/api/inventory/sell', { itemIds: [id] });
      setMe(r.me);
      sfx.coin();
      toast(`+${formatCoins(r.result.coins)} B`, 'success');
      setResult(null);
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
    setSelling(false);
  }

  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Opens a list and, on a phone, brings it under the header (on a PC it is always in view on the right). */
  function showList(next: Tab) {
    setTab(next);
    if (pc) return;
    requestAnimationFrame(() => lists.current?.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }));
  }

  /** Sends the stake pictures up the pipe into the wheel; the wheel comes back into view first. */
  function launch(snapshot: Stake) {
    const top = scene.current?.getBoundingClientRect().top ?? 0;
    if (top < 40) window.scrollBy({ top: top - 76, behavior: calm() || top < -1400 ? 'auto' : 'smooth' });
    setFly({ key: Date.now(), images: snapshot.items.slice(0, 5).map((i) => i.image) });
    setTimeout(() => sfx.absorb(), 380);
    setTimeout(() => setFly(null), 1100);
  }

  const won = result?.win ? result : null;
  // Ready targets: the closest brainrot to stake × m for each m, deduped, only those the rules allow.
  const suggestions = useMemo(() => {
    if (!hasStake || stakeValue <= 0) return [] as { b: Brainrot; x: string }[];
    const seen = new Set<string>();
    const out: { b: Brainrot; x: string }[] = [];
    for (const m of SUGGEST_X) {
      const b = targetForMultiplier(stakeValue, m, catalog.targets);
      if (!b || seen.has(b.id) || blockReason(b)) continue;
      seen.add(b.id);
      const x = b.price / stakeValue;
      out.push({ b, x: x < 10 ? x.toFixed(1).replace(/\.0$/, '').replace('.', ',') : String(Math.round(x)) });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasStake, stakeValue, catalog]);
  /** Why this target can't be played with this stake. */
  const wrong =
    !stake || !target || locked
      ? null
      : target.price <= stakeValue
        ? 'Цель должна быть дороже ставки'
        : tooEasy
          ? `Шанс выше ${MAX_UPGRADE_CHANCE * 100}% — бери дороже`
          : isFar && farCap
            ? `С этой ставкой — до ${formatCoins(Math.round(stakeValue * farCap * 100) / 100)} B`
            : null;

  // The wheel's box is drawn in units of a 390-wide scene; a short window (Telegram's) gets a smaller scene, fixed when the page
  // opens so the keyboard of the search field doesn't resize it.
  const [unitCap] = useState(() => Math.max(0.8, Math.min(1.16, (window.innerHeight - (pc ? 388 : 236)) / (pc ? 476 : 490))).toFixed(3));
  const burnt = !stake && !!result && !result.win;
  const shownTarget = result && !stake ? result.target : target;
  const shownStake = stake ?? (burnt ? result.stake : null);
  const shownTimes = multiplier ?? (result && !stake ? result.target.price / result.stake.value : null);
  const mood: KrashMood = result && !stake ? (result.win ? 'win' : 'sad') : !stake ? 'sleep' : liveChance !== null && liveChance < 0.1 ? 'sly' : 'idle';
  const look = !target && stake ? LOOK_PODIUM : LOOK_DOWN;
  const wishId = target ? target.base ?? target.id : null;
  const starred = !!wishId && wish.includes(wishId);

  const action = (
    <Action
      pc={pc}
      fast={fast}
      onFast={() => setFast(!fast)}
      state={
        frozen
          ? { kind: 'off', text: 'Аккаунт заморожен', note: 'играть нельзя' }
          : spinning
            ? { kind: 'off', text: 'Крутим…', note: `шанс ${formatChance(spinChance ?? 0)}` }
            : pending
              ? { kind: 'off', text: 'Секунду…' }
              : won && !stake
                ? { kind: 'won', price: won.target.price, busy: won.itemId == null || selling, onMore: upgradeWon, onSell: () => void sellWon() }
                : !items.length
                  ? { kind: 'cases' }
                  : !stake
                    ? { kind: 'ask', text: result ? 'Новая ставка' : 'Выбрать ставку', note: `до ${MAX_ITEMS} брейнротов`, onClick: () => showList('mine') }
                    : stakeValue < MIN_UPGRADE_STAKE
                      ? { kind: 'ask', text: 'Добавь в ставку', note: `апгрейд — от ${MIN_UPGRADE_STAKE} B`, onClick: () => showList('mine') }
                      : !target || wrong
                        ? { kind: 'ask', text: wrong ? 'Сменить цель' : 'Выбрать цель', note: wrong ?? undefined, stake: wrong ? undefined : stakeValue, onClick: () => showList('targets') }
                        : { kind: 'go', chance: liveChance ?? 0, from: stakeValue, to: target.price, onClick: () => void start() }
      }
    />
  );

  return (
    <section className="upg" aria-labelledby="upgrader-title">
      <div className="upg__side">
        <EventBanner id="upgrade" />
        <div className={cx('upg-scene', result && (result.win ? 'is-win' : 'is-lose'), spinning && 'is-spinning', stake && 'is-loaded', upgradeEvent && 'is-event')} ref={scene}>
          <div className="upg-scene__in" style={{ '--cap': `${unitCap}px` } as CSSProperties}>
            <h1 id="upgrader-title" className="page-title upg-title">
              Апгрейдер
            </h1>
            <div className="upg-tools">
              <button type="button" className="icon-btn" onClick={() => openSheet('fair')} aria-label="Честная игра">
                <Glyph name="shield" size={27} />
              </button>
              <button type="button" className={cx('icon-btn upg-sound', muted && 'is-muted')} onClick={toggleSound} aria-pressed={!muted} aria-label={muted ? 'Включить звук' : 'Выключить звук'}>
                <Glyph name="sound" size={27} />
              </button>
            </div>

            <img className="upg-art" src="/goo/upg/stage.svg" width="390" height="476" alt="" aria-hidden="true" draggable={false} />
            <img className="upg-art upg-art--in" src="/goo/upg/pipe-in.svg" width="390" height="476" alt="" aria-hidden="true" draggable={false} />
            <img className="upg-art upg-art--out" src="/goo/upg/pipe-out.svg" width="390" height="476" alt="" aria-hidden="true" draggable={false} />
            <img className="upg-art" src="/goo/upg/pipes.svg" width="390" height="476" alt="" aria-hidden="true" draggable={false} />

            <div className="upg-wheel">
              <UpgradeRing
                ref={ring}
                chance={ringChance}
                multiplier={multiplier}
                result={result ? (result.win ? 'win' : 'lose') : null}
                idle={!stake ? 'Кинь брейнрота в ящик' : wrong ? 'Смени цель' : 'Выбери цель'}
                art={shownTarget?.image ?? null}
                tone={shownTarget ? `tier-${tierOf(shownTarget.price)}` : undefined}
                mood={mood}
                look={look}
                spinning={spinning}
                onCore={busy ? undefined : () => showList(stake ? 'targets' : 'mine')}
              />
            </div>

            <span className={cx('upg-sign', shownTimes !== null && 'is-set')} aria-hidden="true">
              <img src="/goo/upg/arrow.svg" width="104" height="62" alt="" />
              <b>{shownTimes !== null ? timesText(shownTimes) : 'апгрейд'}</b>
            </span>

            <Crate stake={shownStake} burnt={burnt} hidden={!!fly} onClick={busy ? undefined : () => showList('mine')} onClear={!busy && stake ? clearStake : undefined} />
            <Podium brainrot={shownTarget} won={!!won && !stake} lost={burnt} ready={!!stake} onClick={busy ? undefined : () => showList('targets')} onClear={!busy && target ? () => setTargetId(null) : undefined} />

            {fly && (
              <span key={fly.key} className="upg-fly" aria-hidden="true">
                {fly.images.map((src, i) => (
                  <img key={i} src={src} alt="" style={{ '--i': i } as CSSProperties} />
                ))}
              </span>
            )}
          </div>
        </div>

        <div className="upg-desk">
          {/* After a win the ticket takes this place: it must fit above the Dock. */}
          {!(won && !stake) && (
            <div className="upg-names">
              <p>
                <small>{burnt ? 'Сгорело' : 'Ставка'}</small>
                <b>{shownStake ? (shownStake.items.length > 1 ? countText(shownStake.items.length) : shownStake.items[0]?.name) : 'до 5 брейнротов'}</b>
              </p>
              <p>
                <small>Цель</small>
                <b>{shownTarget ? shownTarget.name : stake ? 'выбери приз' : 'после ставки'}</b>
              </p>
              {wishId && (
                <button type="button" className={cx('upg-wish', starred && 'is-on')} disabled={busy} aria-pressed={starred} aria-label={starred ? 'Убрать из желаемых' : 'В желаемые'} title={starred ? 'Убрать из желаемых' : 'В желаемые'} onClick={() => toggleWish(wishId)}>
                  <Glyph name="star" size={28} />
                </button>
              )}
            </div>
          )}

          {won && !stake ? (
            <div className="upg-won" key={won.key} role="status">
              <p>
                {won.target.name} твой! <b>{timesText(won.target.price / won.stake.value)}</b>
              </p>
              <ShareWinButton className="upg-won__share" />
            </div>
          ) : (
            <>
              <div className="upg-quick" role="group" aria-label="Быстрый выбор цели">
                {QUICK_X.map((x) => {
                  const on = multiplier !== null && Math.abs(Math.log(multiplier / x)) < 0.08;
                  return (
                    <button key={`x${x}`} type="button" className={cx('chip upg-x', on && 'is-active')} onClick={() => quickPick(0, x)} disabled={busy}>
                      ×{x}
                    </button>
                  );
                })}
                <i aria-hidden="true" />
                {QUICK.map((c) => {
                  const on = liveChance !== null && Math.abs(Math.log(liveChance / c)) < 0.15;
                  return (
                    <button key={c} type="button" className={cx('chip upg-p', on && 'is-active')} onClick={() => quickPick(c)} disabled={busy}>
                      {Math.round(c * 100)}%
                    </button>
                  );
                })}
              </div>

              {/* Ready targets for this stake: the closest brainrot at ×1.2…×15, with its real chance. */}
              <div className="upg-ready" role="group" aria-label="Готовые цели">
                {stake && suggestions.length ? (
                  suggestions.map((s) => (
                    <button
                      key={s.b.id}
                      type="button"
                      className={cx('upg-sug', targetId === s.b.id && 'is-on', `tier-${tierOf(s.b.price)}`)}
                      onClick={() => pickTarget(s.b)}
                      disabled={busy}
                      aria-label={`${s.b.name}, ×${s.x}, шанс ${formatChance(upgradeChance(stakeValue, s.b.price))}`}
                    >
                      <span className="upg-sug__art">
                        <img src={s.b.image} alt="" width="54" height="54" loading="lazy" decoding="async" />
                      </span>
                      <b>×{s.x}</b>
                      <small>{formatChance(upgradeChance(stakeValue, s.b.price))}</small>
                    </button>
                  ))
                ) : (
                  <p className="upg-ready__none">{stake ? 'Готовых целей под эту ставку нет — поищи в списке.' : 'Тут появятся готовые цели под твою ставку'}</p>
                )}
              </div>

              {/* Pick the chance itself (2026-11-05, the owner: «в апгрейде можно было выбрать»): the target whose REAL
                  chance is closest is taken — the shown chance stays the rolled one. */}
              <label className={cx('upg-slide', !stake && 'is-off')}>
                <span>Шанс</span>
                <input
                  type="range"
                  min={1}
                  max={MAX_PCT}
                  step={1}
                  value={slide}
                  disabled={busy || !stake}
                  style={{ '--f': (slide - 1) / (MAX_PCT - 1) } as CSSProperties}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setSliderPct(v);
                    if (stake) quickPick(v / 100);
                  }}
                  onPointerUp={() => setSliderPct(null)}
                  onBlur={() => setSliderPct(null)}
                  aria-label="Выбрать шанс апгрейда"
                />
                <b>{sliderPct !== null || liveChance !== null ? `${sliderPct ?? Math.round((liveChance ?? 0) * 100)}%` : '—'}</b>
              </label>
            </>
          )}
          {pc && action}
        </div>
      </div>

      <div className="upg__lists" ref={lists}>
        <div className="upg-tabs" role="tablist" aria-label="Предметы">
          {LISTS.map((l) => (
            <button key={l.id} type="button" role="tab" aria-selected={tab === l.id} className={cx('upg-tab', tab === l.id && 'is-active')} onClick={() => setTab(l.id)}>
              <Glyph name={l.icon} size={28} />
              <span>{l.label}</span>
              {l.id === 'mine' && pickedItems.length > 0 && (
                <em>
                  {pickedItems.length}/{MAX_ITEMS}
                </em>
              )}
              {l.id === 'wish' && wish.length > 0 && <em>{wish.length}</em>}
            </button>
          ))}
        </div>

        {tab === 'mine' ? (
          <MyBrainrots
            items={items}
            selected={pickedItems.map((p) => p.item.id)}
            disabled={busy}
            onPick={togglePick}
            emptyTitle="Пока нечего апгрейдить"
            emptyText="Открой кейс — брейнроты из него сразу появятся здесь, и их можно будет прокачать."
          />
        ) : (
          <div className="pk">
            <PickBar text={text} onText={setText} sort={order} sorts={TARGET_ORDERS} onSort={setOrder} />
            {shownTargets.length ? (
              <div className="pk-grid">
                {shownTargets.slice(0, portion.n).map((b) => {
                  // The chosen target stands in for its regular brainrot's card when it is one of its mutations.
                  const shown = target && target.base === b.id ? target : b;
                  return (
                    <TargetCard
                      key={b.id}
                      base={b}
                      shown={shown}
                      selected={targetId === shown.id}
                      disabled={busy}
                      meta={stake && !blockReason(shown) ? formatChance(upgradeChance(stakeValue, shown.price)) : undefined}
                      muts={catalog.mutantsOf.get(b.id)?.length ?? 0}
                      onPick={onTargetCard}
                    />
                  );
                })}
              </div>
            ) : q ? (
              <NothingFound onClear={() => setText('')} />
            ) : tab === 'wish' ? (
              <EmptyState
                title={wish.length ? 'Желаемые не подходят' : 'Список желаний пуст'}
                text={wish.length ? 'Под эту ставку их не взять — положи в ящик больше или меньше.' : 'Выбери цель и нажми на звезду рядом с её именем — брейнрот появится здесь.'}
              />
            ) : (
              <EmptyState title="Дороже никого нет" text="Дороже твоей ставки брейнротов в каталоге нет — апгрейдить некуда." />
            )}
            {portion.end}
          </div>
        )}
        <GameHistory game="upgrade" />
      </div>

      {!pc && <Dock className="upg-dock">{action}</Dock>}
      <ConsolationSheet id={consolation} onClose={() => setConsolation(null)} />
      <MutationPicker
        base={mutBase}
        options={mutOptions}
        selectedId={targetId}
        onPick={(b) => {
          pickTarget(b);
          setMutBase(null);
        }}
        onClose={() => setMutBase(null)}
      />
    </section>
  );
}

const MAX_PCT = Math.round(MAX_UPGRADE_CHANCE * 100);
const LOOK_DOWN = [0, 1] as const;
const LOOK_PODIUM = [0.7, 0.75] as const;

/* ------------------------------------------------------------------------------------------------ the main button */
type ActionState =
  | { kind: 'off'; text: string; note?: string }
  | { kind: 'cases' }
  | { kind: 'ask'; text: string; note?: string; stake?: number; onClick: () => void }
  | { kind: 'go'; chance: number; from: number; to: number; onClick: () => void }
  | { kind: 'won'; price: number; busy: boolean; onMore: () => void; onSell: () => void };

/** What to press now: it leads through the steps (stake → target → spin) and after a win offers what to do with the prize. */
function Action({ state: s, fast, onFast, pc }: { state: ActionState; fast: boolean; onFast: () => void; pc: boolean }) {
  return (
    <div className={cx('upg-act', pc && 'upg-act--pc')}>
      {s.kind === 'won' ? (
        <>
          <button type="button" className="btn btn--primary btn--lg upg-act__main" disabled={s.busy} onClick={s.onMore}>
            <span className="upg-act__t">Апгрейдить ещё</span>
          </button>
          <button type="button" className="btn btn--gold btn--lg upg-act__sell" disabled={s.busy} onClick={s.onSell}>
            <span className="upg-act__t">Продать</span>
            <small>
              <Coin size={14} /> {formatCoins(s.price)}
            </small>
          </button>
        </>
      ) : (
        <>
          <button type="button" className={cx('upg-fast', fast && 'is-on')} onClick={onFast} disabled={s.kind === 'off'} aria-pressed={fast}>
            <Glyph name="bolt" size={26} />
            <span>Быстро</span>
          </button>
          {s.kind === 'cases' ? (
            <a className="btn btn--primary btn--lg upg-act__main" href={routeHref('home')}>
              <span className="upg-act__t">К кейсам</span>
              <small>там живут брейнроты</small>
            </a>
          ) : s.kind === 'go' ? (
            <button type="button" className="btn btn--primary btn--lg upg-act__main upg-go" onClick={s.onClick}>
              <span className="upg-act__t">
                Улучшить <i>·</i> {formatChance(s.chance)}
              </span>
              <small>
                <span data-private="stakes">{formatCoins(s.from)}</span> <Icon name="arrowRight" size={13} /> {formatCoins(s.to)} <Coin size={14} />
              </small>
            </button>
          ) : (
            <button type="button" className={cx('btn btn--lg upg-act__main', s.kind === 'ask' && 'btn--gold')} onClick={s.kind === 'ask' ? s.onClick : undefined} disabled={s.kind === 'off'}>
              <span className="upg-act__t">{s.text}</span>
              {s.kind === 'ask' && s.stake !== undefined ? (
                <small>
                  в ящике <span data-private="stakes">{formatCoins(s.stake)}</span> <Coin size={14} />
                </small>
              ) : (
                s.note && <small>{s.note}</small>
              )}
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------ the two stands */
/** Where up to five pictures stand in the crate: [x from its middle, lift, size, tilt] in scene units. */
const HEAP: Record<number, [number, number, number, number][]> = {
  1: [[0, -2, 98, 0]],
  2: [[-25, 0, 82, -7], [25, 0, 82, 7]],
  3: [[0, 30, 72, 0], [-28, -4, 76, -9], [28, -4, 76, 9]],
  4: [[-22, 34, 66, -7], [22, 34, 66, 7], [-29, -3, 70, -6], [29, -3, 70, 6]],
  5: [[-27, 36, 62, -9], [27, 36, 62, 9], [0, 22, 64, 0], [-32, -4, 66, -7], [32, -4, 66, 7]],
};

/** The stake: a wooden crate the brainrots stick out of (the dearest stands in front). */
const Crate = memo(function Crate({ stake, burnt, hidden, onClick, onClear }: { stake: Stake | null; burnt: boolean; hidden: boolean; onClick?: () => void; onClear?: () => void }) {
  const heap = stake ? [...stake.items].sort((a, b) => a.price - b.price) : [];
  const spots = HEAP[Math.min(5, heap.length)] ?? [];
  return (
    <div className={cx('upg-crate', burnt && 'is-burnt', hidden && 'is-launched', !stake && 'is-empty')}>
      <button type="button" className="upg-stand" onClick={onClick} disabled={!onClick} aria-label={stake ? `Ставка: ${formatCoins(stake.value)} B` : 'Твоя ставка: выбери до 5 своих брейнротов'}>
        <img className="upg-crate__box" src="/goo/upg/crate-back.svg" width="124" height="96" alt="" />
        <span className="upg-crate__heap">
          {heap.slice(0, 5).map((b, i) => {
            const [x, y, size, tilt] = spots[i]!;
            return <img key={`${b.id}-${i}`} src={b.image} alt="" decoding="async" style={{ '--x': x, '--y': y, '--s': size, '--r': `${tilt}deg` } as CSSProperties} />;
          })}
        </span>
        {!stake && <Glyph name="plus" size={52} className="upg-crate__plus" />}
        <img className="upg-crate__box" src="/goo/upg/crate.svg" width="124" height="96" alt="" />
        <span className="upg-plate" data-private={stake ? 'stakes' : undefined} data-len={stake ? formatCoins(stake.value).length : undefined}>
          {stake ? (
            <>
              <Coin size={15} /> {formatCoins(stake.value)}
            </>
          ) : (
            'Кинь сюда'
          )}
        </span>
      </button>
      {onClear && (
        <button type="button" className="upg-x-btn" aria-label="Убрать ставку" onClick={onClear}>
          <Icon name="close" size={15} />
        </button>
      )}
    </div>
  );
});

/** The target: the prize on a podium under the pipe. After a win it drops out of the pipe and stays there. */
const Podium = memo(function Podium({ brainrot, won, lost, ready, onClick, onClear }: { brainrot: Brainrot | null; won: boolean; lost: boolean; ready: boolean; onClick?: () => void; onClear?: () => void }) {
  return (
    <div className={cx('upg-podium', won && 'is-won', lost && 'is-lost', !brainrot && 'is-empty', brainrot && `tier-${tierOf(brainrot.price)}`)}>
      <button type="button" className="upg-stand" onClick={onClick} disabled={!onClick} aria-label={brainrot ? `Цель: ${brainrot.name}` : ready ? 'Цель: выбрать' : 'Цель: после ставки'}>
        {brainrot && <i className="upg-podium__rays" />}
        <img className="upg-podium__box" src="/goo/upg/podium.svg" width="128" height="98" alt="" />
        {brainrot ? <img key={`${brainrot.id}${won ? '-won' : ''}`} className="upg-podium__art" src={brainrot.image} alt="" decoding="async" /> : <b className="upg-podium__ask">?</b>}
        <span className="upg-plate" data-len={brainrot ? formatCoins(brainrot.price).length : undefined}>
          {brainrot ? (
            <>
              <Coin size={15} /> {formatCoins(brainrot.price)}
            </>
          ) : (
            'Приз'
          )}
        </span>
      </button>
      {onClear && (
        <button type="button" className="upg-x-btn" aria-label={`Убрать: ${brainrot?.name ?? ''}`} onClick={onClear}>
          <Icon name="close" size={15} />
        </button>
      )}
    </div>
  );
});

/** A target card that re-renders only when its own look changes (React.memo + one stable handler). */
const TargetCard = memo(function TargetCard({
  base,
  shown,
  selected,
  disabled,
  meta,
  muts,
  onPick,
}: {
  base: Brainrot;
  shown: Brainrot;
  selected: boolean;
  disabled: boolean;
  meta: string | undefined;
  muts: number;
  onPick: (b: Brainrot, muts: number) => void;
}) {
  return (
    <BrainrotCard
      brainrot={shown}
      selected={selected}
      disabled={disabled}
      meta={meta}
      badge={
        muts ? (
          <span className="pk-muts" title="Есть мутации">
            <MutIcon id="rainbow" size={13} />
            {muts}
          </span>
        ) : undefined
      }
      onClick={() => onPick(base, muts)}
    />
  );
});
