import { GameHistory } from '../components/GameHistory';
import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { MutIcon } from '../components/MutMark';
import { MutationPicker } from '../components/MutationPicker';
import { BrainrotCard } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { ConsolationSheet } from '../components/ConsolationSheet';
import { Icon } from '../components/Icon';
import { EventBanner, useEvents } from '../components/Events';
import { InventoryGrid, type InventoryItem } from '../components/InventoryGrid';
import { Tabs } from '../components/Tabs';
import { UpgradeRing, type UpgradeRingHandle } from '../components/UpgradeRing';
import { errorMessage } from '../api/client';
import { act, setMe, useCatalog, useMe, type Me } from '../api/queries';
import type { Brainrot } from '../../shared/types';
import { MAX_UPGRADE_CHANCE, MIN_UPGRADE_STAKE, maxUpgradeMultiplier, pointerAngle, tooFar, targetForChance, targetForMultiplier, upgradeChance } from '../../shared/upgrader';
import { useNow } from '../lib/useNow';
import { cx, formatChance, formatCoins } from '../lib/format';
import { SOUND_EVENT, isMuted, setMuted, sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { TIER_LABEL, tierOf } from '../lib/tier';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';
import { ShareWinButton } from '../components/ShareWin';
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

/** Stake pictures flying from the «Ставишь» slot into the middle of the ring. */
interface Fly {
  key: number;
  images: string[];
  from: { x: number; y: number };
  to: { x: number; y: number };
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

export function Upgrader() {
  const me = useMe();
  const catalog = useCatalog();
  const upgradeEvent = useEvents(useNow(30_000)).some((e) => e.id === 'upgrade');
  const [picked, setPicked] = useState<number[]>([]);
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
  const stage = useRef<HTMLDivElement>(null);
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
  const shownTargets = tab === 'wish' ? targets.filter((b) => wish.includes(b.id)) : targets;
  const [mutBase, setMutBase] = useState<Brainrot | null>(null);
  const mutOptions = mutBase
    ? [mutBase, ...(catalog.mutantsOf.get(mutBase.id) ?? [])]
        .sort((a, b) => a.price - b.price)
        .map((b) => ({ b, blocked: blockReason(b), chance: stake && b.price > stakeValue ? upgradeChance(stakeValue, b.price) : null }))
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
  function quickPick(chance: number, multiplier?: number) {
    if (busy) return;
    if (!stake) {
      toast('Сначала выбери брейнротов в ставку — внизу, в «Мои брейнроты»');
      setTab('mine');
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

  /** Sends the stake pictures flying into the ring. */
  function launch(snapshot: Stake) {
    const box = stage.current;
    const slot = box?.querySelector('.up-pair .slot');
    const core = box?.querySelector('.uring');
    if (!box || !slot || !core) return;
    // The button sits below the ring on a phone: bring the ring back into view for the spin.
    const top = box.getBoundingClientRect().top;
    if (top < 56) window.scrollBy({ top: top - 72, behavior: 'smooth' });
    const b = box.getBoundingClientRect();
    const s = slot.getBoundingClientRect();
    const c = core.getBoundingClientRect();
    setFly({
      key: Date.now(),
      images: snapshot.items.slice(0, 5).map((i) => i.image),
      from: { x: s.left + s.width / 2 - b.left, y: s.top + s.height / 2 - b.top },
      to: { x: c.left + c.width / 2 - b.left, y: c.top + c.height / 2 - b.top },
    });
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
      out.push({ b, x: x < 10 ? x.toFixed(1).replace(/\.0$/, '') : String(Math.round(x)) });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasStake, stakeValue, catalog]);
  const hint = frozen
    ? 'Аккаунт заморожен — играть нельзя'
    : !stake
      ? 'Выбери до 5 брейнротов в ставку'
      : !locked && stakeValue < MIN_UPGRADE_STAKE
        ? `Апгрейд — от ${MIN_UPGRADE_STAKE} B: добавь брейнротов в ставку`
      : !target
        ? 'Выбери, во что прокачать'
        : target.price <= stakeValue
          ? 'Цель должна быть дороже ставки'
          : tooEasy
            ? `Шанс больше ${MAX_UPGRADE_CHANCE * 100}% — выбери цель дороже`
            : isFar && farCap
              ? `Со ставкой ${formatCoins(stakeValue)} B — цель не дороже ${formatCoins(Math.round(stakeValue * farCap * 100) / 100)} B`
              : null;

  return (
    <section className={cx('game upgrader', upgradeEvent && 'is-event')} aria-labelledby="upgrader-title">
      <EventBanner id="upgrade" />
      {/* The title is back (2026-11-27, the owner's sketch: «Апгрейдер» on top, stake and target inside the ring). */}
      <h1 id="upgrader-title" className="page-title up-title">
        Апгрейдер
      </h1>

      <div className={cx('up-stage', result && (result.win ? 'is-win' : 'is-lose'), spinning && 'is-spinning')} ref={stage}>
        {/* 2026-11-27, the owner's RubUP videos — our own version in our colours: the target sits INSIDE the ring, the
            chance zone hugs the pointer at the bottom, the chance is said under the ring, the stake → target pair and
            the picks below it. Shown chance = rolled chance, as always. */}
        <UpgradeRing
          ref={ring}
          chance={ringChance}
          multiplier={multiplier}
          result={result ? (result.win ? 'win' : 'lose') : null}
          idle={!stake ? 'выбери брейнрота' : 'выбери цель'}
          art={(result?.win && !stake ? result.target : result && !stake ? result.target : target)?.image ?? null}
          onCore={busy ? undefined : () => setTab(stake ? 'targets' : 'mine')}
        />
        {fly && (
          <span
            key={fly.key}
            className="up-fly"
            aria-hidden="true"
            style={{ '--fx': `${fly.from.x}px`, '--fy': `${fly.from.y}px`, '--tx': `${fly.to.x}px`, '--ty': `${fly.to.y}px` } as CSSProperties}
          >
            {fly.images.map((src, i) => (
              <img key={i} src={src} alt="" style={{ '--i': i } as CSSProperties} />
            ))}
          </span>
        )}
        <p className={cx('up-chance', result && (result.win ? 'is-win' : 'is-lose'))} role="status">
          {result && !spinning ? (
            result.win ? (
              <b>Апгрейд удался!</b>
            ) : (
              <b>Не повезло</b>
            )
          ) : (
            <>
              <span>Шанс улучшения</span>
              <b>
                <Rolling value={liveChance ?? spinChance ?? 0} format={formatChance} />
              </b>
            </>
          )}
        </p>

        <div className="up-pair">
          <StakeSlot
            stake={stake ?? (result && !result.win ? result.stake : null)}
            burnt={!stake && !!result && !result.win}
            hidden={!!fly}
            active={tab === 'mine'}
            onClick={() => setTab('mine')}
            onClear={!busy && stake ? clearStake : undefined}
          />
          <span className="up-pair__arrow" aria-hidden="true">
            <Icon name="arrowRight" size={16} />
          </span>
          <Slot
            brainrot={result?.win && !stake ? result.target : target}
            won={!!won && !stake}
            emptyText={stake ? 'Выбрать' : 'После ставки'}
            active={tab !== 'mine'}
            onClick={() => setTab('targets')}
            onClear={!busy && target ? () => setTargetId(null) : undefined}
          />
        </div>

        <div className="up-quick" role="group" aria-label="Быстрый выбор цели">
          {QUICK_X.map((x) => {
            const on = multiplier !== null && Math.abs(Math.log(multiplier / x)) < 0.08;
            return (
              <button key={`x${x}`} type="button" className={cx('chip', 'chip--x', on && 'is-active')} onClick={() => quickPick(0, x)} disabled={busy}>
                ×{x}
              </button>
            );
          })}
          {QUICK.map((c) => {
            const on = liveChance !== null && Math.abs(Math.log(liveChance / c)) < 0.15;
            return (
              <button key={c} type="button" className={cx('chip', on && 'is-active')} onClick={() => quickPick(c)} disabled={busy}>
                {Math.round(c * 100)}%
              </button>
            );
          })}
        </div>

        {/* Ready targets for this stake: the closest brainrot at ×1.5…×10 (the reference's strip, our catalog). */}
        {stake && suggestions.length > 0 && (
          <div className="up-suggest" role="group" aria-label="Готовые цели">
            {suggestions.map((s) => (
              <button
                key={s.b.id}
                type="button"
                className={cx('up-sug', targetId === s.b.id && 'is-on', `tier-${tierOf(s.b.price)}`)}
                onClick={() => pickTarget(s.b)}
                disabled={busy}
                aria-label={`${s.b.name}, ×${s.x}`}
              >
                <img src={s.b.image} alt="" loading="lazy" decoding="async" />
                <small>×{s.x}</small>
              </button>
            ))}
          </div>
        )}

        <button type="button" className={cx('btn btn--primary btn--lg btn--block up-go', busy && 'is-busy')} disabled={!!hint || busy} onClick={start}>
          {spinning ? (
            <>
              <span className="up-go__spin" aria-hidden="true" /> Улучшаем…
            </>
          ) : pending ? (
            'Секунду…'
          ) : (
            <>
              <Icon name="chevronUp" size={20} /> Улучшить {liveChance !== null && <span className="up-go__chance">{formatChance(liveChance)}</span>}
            </>
          )}
        </button>
        {hint && !spinning && <p className="up-hint">{hint}</p>}
        {result?.win && <ShareWinButton className="up-share" />}

        <div className="up-tools">
          <button
            type="button"
            className={cx('up-tool', fast && 'is-on')}
            onClick={() => {
              sfx.tap();
              setFast(!fast);
            }}
            disabled={busy}
            aria-pressed={fast}
          >
            <Icon name="bolt" size={16} /> Быстро
          </button>
          {/* Pick the chance itself (2026-11-05, the owner: «в апгрейде можно было выбрать»): the target whose REAL
              chance is closest is taken — the shown chance stays the rolled one. */}
          <label className={cx('up-slider', !stake && 'is-off')}>
            <input
              type="range"
              min={1}
              max={Math.round(MAX_UPGRADE_CHANCE * 100)}
              step={1}
              value={sliderPct ?? (liveChance !== null ? Math.round(liveChance * 100) : 50)}
              disabled={busy}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSliderPct(v);
                if (stake) quickPick(v / 100);
              }}
              onPointerUp={() => setSliderPct(null)}
              onBlur={() => setSliderPct(null)}
              aria-label="Выбрать шанс апгрейда"
            />
            <b>{sliderPct ?? (liveChance !== null ? Math.round(liveChance * 100) : '—')}%</b>
          </label>
          <button type="button" className="up-tool up-tool--icon" onClick={() => openSheet('fair')} aria-label="Честная игра">
            <Icon name="shield" size={18} />
          </button>
          <button type="button" className={cx('up-tool', 'up-tool--icon', !muted && 'is-on')} onClick={toggleSound} aria-pressed={!muted} aria-label={muted ? 'Включить звук' : 'Выключить звук'}>
            <Icon name={muted ? 'volumeOff' : 'volume'} size={18} />
          </button>
        </div>

        {won && !stake && (
          <div className="up-win" key={won.key} role="dialog" aria-label="Вы выиграли">
            <small>×{(won.target.price / won.stake.value).toFixed(won.target.price / won.stake.value < 10 ? 2 : 1)}</small>
            <b>Вы выиграли</b>
            <img src={won.target.image} alt="" />
            <span className="up-win__name">{won.target.name}</span>
            <span className="up-win__price">
              <Coin size={16} /> {formatCoins(won.target.price)}
            </span>
            <div className="up-win__acts">
              <button type="button" className="btn btn--primary" disabled={won.itemId == null || selling} onClick={upgradeWon}>
                <Icon name="arrowUp" size={18} /> Апгрейдить
              </button>
              <button type="button" className="btn btn--ghost" disabled={won.itemId == null || selling} onClick={() => void sellWon()}>
                Продать · <Coin size={14} /> {formatCoins(won.target.price)}
              </button>
            </div>
          </div>
        )}
      </div>

      <Tabs
        label="Предметы"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'mine', label: `Мои${pickedItems.length ? ` · ${pickedItems.length}/${MAX_ITEMS}` : ''}` },
          { value: 'targets', label: 'Брейнроты' },
          { value: 'wish', label: `Желаемые${wish.length ? ` · ${wish.length}` : ''}` },
        ]}
      />

      {tab === 'mine' && (
        <>
          <p className="up-pick-hint">
            Нажми на брейнротов — до {MAX_ITEMS} в одну ставку. Цифра на карточке — порядок.
            {pickedItems.length > 0 && (
              <button type="button" className="link-btn" onClick={clearStake} disabled={busy}>
                Сбросить
              </button>
            )}
          </p>
          <InventoryGrid
            items={items}
            selected={pickedItems.map((p) => p.item.id)}
            disabled={busy}
            onPick={togglePick}
            sortable
            emptyTitle="Пока нечего апгрейдить"
            emptyText="Открой кейс — брейнроты из него сразу появятся здесь, и их можно будет прокачать."
          />
        </>
      )}
      {tab !== 'mine' && target && (
        <p className="up-pick-hint">
          {target.name}
          <button type="button" className="link-btn" onClick={() => toggleWish(target.base ?? target.id)}>
            <Icon name="star" size={14} /> {wish.includes(target.base ?? target.id) ? 'Убрать из желаемых' : 'В желаемые'}
          </button>
        </p>
      )}
      {tab !== 'mine' &&
        (shownTargets.length ? (
          <div className="grid">
            {shownTargets.map((b) => {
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
        ) : (
          <p className="hint">
            {tab === 'wish'
              ? wish.length
                ? 'Желаемые сейчас не подходят под ставку — выбери вклад побольше или поменьше.'
                : 'Тут будут брейнроты, которых ты хочешь выбить: выбери цель во вкладке «Брейнроты» и нажми «В желаемые».'
              : 'Дороже твоей ставки брейнротов нет — апгрейдить некуда.'}
          </p>
        ))}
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
      <GameHistory game="upgrade" />
    </section>
  );
}

/** «Твоя ставка»: one brainrot as a card; several as a fan with their total. */
interface StakeSlotProps {
  stake: Stake | null;
  /** The stake that was just lost: greyed out. */
  burnt: boolean;
  /** Its pictures are flying into the ring right now. */
  hidden: boolean;
  active: boolean;
  onClick: () => void;
  onClear?: () => void;
}

function StakeSlot({ stake, burnt, hidden, active, onClick, onClear }: StakeSlotProps) {
  const top = stake?.items.reduce<Brainrot | null>((best, b) => (!best || b.price > best.price ? b : best), null) ?? null;
  const many = (stake?.items.length ?? 0) > 1;
  return (
    <div className="slot-wrap">
      <button
        type="button"
        className={cx('slot slot--rocket slot--stage', stake && 'slot--filled', top && `tier-${tierOf(top.price)}`, active && 'is-active', burnt && 'is-burnt', hidden && 'is-launched')}
        onClick={onClick}
        aria-label={stake ? `Ставка: ${formatCoins(stake.value)} B` : 'Твоя ставка: выбери до 5 своих брейнротов'}
      >
        <Ship kind="pad" image={top?.image ?? null} icon="plus" count={many ? stake!.items.length : 0} />
        <small className="slot__kicker">Ваша ставка</small>
        {stake && top ? (
          <>
            <span className="slot__tier">{burnt ? 'Сгорело' : many ? `${stake.items.length} шт.` : TIER_LABEL[tierOf(top.price)]}</span>
            <span className="slot__name">{many ? `${stake.items.length} ${stake.items.length < 5 ? 'брейнрота' : 'брейнротов'}` : top.name}</span>
            <span className="slot__price" data-private="stakes">
              <Coin size={14} /> {formatCoins(stake.value)}
            </span>
          </>
        ) : (
          <>
            <b className="slot__title">Твой вклад</b>
            <small className="slot__sub">Выбрать</small>
          </>
        )}
      </button>
      {onClear && (
        <button type="button" className="slot__clear" aria-label="Убрать ставку" onClick={onClear}>
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}

/**
 * The slot's stage (2026-11-15, «v3», the owner: «как у brainrotfarm, детализация»): the brainrot big on a lit stage —
 * a light pool in its rarity colour behind it and a soft floor shadow; an empty stake shows a ghost with chevrons
 * («put something here»), an empty target a dashed aim. Replaced the rocket capsules (rocket.css stays for history).
 */
function Ship({ kind, image, icon, count }: { kind: 'pad' | 'fly'; image: string | null; icon: 'plus' | 'gauge'; count: number }) {
  return (
    <span className={cx('ustage', kind === 'pad' ? 'ustage--stake' : 'ustage--target', !image && 'is-empty')} aria-hidden="true">
      <span className="ustage__light" />
      <span className="ustage__floor" />
      {image ? (
        <img className="ustage__art" src={image} alt="" decoding="async" />
      ) : (
        <span className="ustage__ghost">
          {/* Our mascot's silhouette waits on the stage (v3, 2026-11-16) with chevrons: down = put yours in, up = aim. */}
          <img className="ustage__sil" src="/brainrots/sammyni-fatini.webp" alt="" decoding="async" />
          <svg className="ustage__chev" viewBox="0 0 48 48" width="58" height="58">
            <path d={icon === 'plus' ? 'M12 9l12 9 12-9M12 20l12 9 12-9M12 31l12 9 12-9' : 'M12 39l12-9 12 9M12 28l12-9 12 9M12 17l12-9 12 9'} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )}
      {count > 1 && <span className="ustage__count">×{count}</span>}
    </span>
  );
}

interface SlotProps {
  brainrot: Brainrot | null;
  /** Just won: the card pops and shines. */
  won?: boolean;
  emptyText: string;
  active: boolean;
  onClick: () => void;
  onClear?: () => void;
}

function Slot({ brainrot, won, emptyText, active, onClick, onClear }: SlotProps) {
  return (
    <div className="slot-wrap">
      <button
        type="button"
        className={cx('slot slot--rocket slot--stage', brainrot && `slot--filled tier-${tierOf(brainrot.price)}`, active && 'is-active', won && 'is-won')}
        onClick={onClick}
        aria-label={brainrot ? `Цель: ${brainrot.name}` : `Цель: ${emptyText}`}
      >
        <Ship kind="fly" image={brainrot?.image ?? null} icon="gauge" count={0} />
        <small className="slot__kicker">Хочу получить</small>
        {brainrot ? (
          <>
            <span className="slot__tier">{won ? 'Твоё!' : TIER_LABEL[tierOf(brainrot.price)]}</span>
            <span className="slot__name">{brainrot.name}</span>
            <span className="slot__price">
              <Coin size={14} /> {formatCoins(brainrot.price)}
            </span>
          </>
        ) : (
          <>
            <b className="slot__title">Цель</b>
            <small className="slot__sub">{emptyText}</small>
          </>
        )}
      </button>
      {onClear && (
        <button type="button" className="slot__clear" aria-label={`Убрать: ${brainrot?.name ?? ''}`} onClick={onClear}>
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}

/** A number that counts up or down to its new value (the chance as the target changes). rAF on one text node only. */
function Rolling({ value, format }: { value: number; format: (n: number) => string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const a = from.current;
    if (a === value) return;
    const t0 = performance.now();
    let id = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 420);
      const v = a + (value - a) * (1 - (1 - k) ** 3);
      from.current = v;
      setShown(v);
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <span className="rolling">{format(shown)}</span>;
}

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
          <span className="mut-count" title="Есть мутации">
            <MutIcon id="rainbow" size={12} />
            {muts}
          </span>
        ) : undefined
      }
      onClick={() => onPick(base, muts)}
    />
  );
});
