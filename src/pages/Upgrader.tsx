import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BrainrotCard } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { ConsolationSheet } from '../components/ConsolationSheet';
import { Confetti, Crack } from '../components/Fx';
import { Icon } from '../components/Icon';
import { InventoryGrid, type InventoryItem } from '../components/InventoryGrid';
import { Shop } from '../components/Shop';
import { Tabs } from '../components/Tabs';
import { FastToggle } from '../components/Toggle';
import { UpgradeRing, type UpgradeRingHandle } from '../components/UpgradeRing';
import { errorMessage } from '../api/client';
import { act, setMe, useCatalog, useMe, type Me } from '../api/queries';
import type { Brainrot } from '../../shared/types';
import { pointerAngle, targetForMultiplier, upgradeChance, upgradeTargets } from '../../shared/upgrader';
import { cx, formatChance, formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { TIER_LABEL, tierOf } from '../lib/tier';
import { toast } from '../store/toast';

type Tab = 'mine' | 'targets' | 'shop';

const QUICK = [1.5, 2, 3, 5, 10];
/** Same limit as the server. */
const MAX_ITEMS = 5;

const SPIN = {
  normal: { ms: 4500, turns: 5 },
  fast: { ms: 1600, turns: 3 },
};

interface Result {
  win: boolean;
  target: Brainrot;
  chance: number;
  /** What was on the table (shown burnt in the slot after a loss). */
  stake: Stake;
  key: number;
}

/** Stake pictures flying from the «Ставишь» slot into the middle of the ring. */
interface Fly {
  key: number;
  images: string[];
  coins: boolean;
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

/** What is on the table: brainrots plus coins from the balance. */
interface Stake {
  items: Brainrot[];
  coins: number;
  value: number;
}

const cents = (x: number) => Math.floor(x * 100 + 1e-6) / 100;

export function Upgrader() {
  const me = useMe();
  const catalog = useCatalog();
  const [picked, setPicked] = useState<number[]>([]);
  const [coins, setCoins] = useState(0);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [fast, setFast] = useState(false);
  const [tab, setTab] = useState<Tab>('mine');
  const [locked, setLocked] = useState<Stake | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [consolation, setConsolation] = useState<number | null>(null);
  const [spinChance, setSpinChance] = useState<number | null>(null);
  const [fly, setFly] = useState<Fly | null>(null);
  const ring = useRef<UpgradeRingHandle>(null);
  const stage = useRef<HTMLDivElement>(null);
  const unapplied = useRef<Me | null>(null);

  useEffect(
    () => () => {
      if (unapplied.current) setMe(unapplied.current);
    },
    [],
  );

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
  const balance = me.user.balance;
  // Coins can top the stake up to just under the target (a sure win isn't an upgrade).
  const maxCoins = Math.max(0, cents(Math.min(balance, target ? target.price - itemsValue - 0.01 : balance)));
  const coinsUsed = Math.min(coins, maxCoins);
  const stake: Stake | null = locked ?? (pickedItems.length || coinsUsed > 0 ? { items: pickedItems.map((p) => p.b), coins: coinsUsed, value: cents(itemsValue + coinsUsed) } : null);
  const stakeValue = stake?.value ?? 0;
  const liveChance = stake && target && target.price > stakeValue && !locked ? upgradeChance(stakeValue, target.price) : null;
  // While the needle turns the arc keeps the chance that is being played.
  const ringChance = liveChance ?? spinChance ?? (result && !stake ? result.chance : null);
  const multiplier = stake && target && target.price > stakeValue ? target.price / stakeValue : null;
  const targets = stake ? upgradeTargets(stakeValue, catalog.active) : catalog.active.slice(1);

  /** After the stake changes: keep a target that still makes sense, else take the x2 one. */
  function retarget(value: number) {
    if (value > 0 && (!target || target.price <= value)) setTargetId(targetForMultiplier(value, 2, catalog.active)?.id ?? null);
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
    if (pickedItems.length >= MAX_ITEMS) {
      sfx.error();
      toast(`В апгрейд — до ${MAX_ITEMS} брейнротов. Убери один, чтобы добавить другой`);
      return;
    }
    sfx.tap();
    setPicked((list) => [...list.filter((id) => pickedItems.some((p) => p.item.id === id)), item.id]);
    retarget(itemsValue + price + coinsUsed);
  }

  function pickTarget(b: Brainrot) {
    if (busy) return;
    sfx.tap();
    setTargetId(b.id);
    setResult(null);
  }

  function quickPick(mult: number) {
    if (busy) return;
    if (!stake) {
      toast('Сначала выбери предметы или добавь монеты');
      setTab('mine');
      return;
    }
    const found = targetForMultiplier(stakeValue, mult, catalog.active);
    if (!found) {
      toast('Дороже брейнрота пока нет');
      return;
    }
    sfx.tap();
    setTargetId(found.id);
    setResult(null);
  }

  function setCoinsTo(value: number) {
    const next = Math.max(0, cents(Math.min(value, maxCoins)));
    if (next !== coinsUsed) sfx.tick();
    setCoins(next);
    setResult(null);
    if (!target) retarget(itemsValue + next);
  }

  function clearStake() {
    sfx.tap();
    setPicked([]);
    setCoins(0);
  }

  async function start() {
    if (busy || !stake || !target || liveChance === null) return;
    const snapshot = stake;
    setPending(true);
    let response;
    try {
      response = await act<UpgradeResponse>('/api/upgrade', { itemIds: pickedItems.map((p) => p.item.id), coins: snapshot.coins, targetId: target.id });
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
    setCoins(0);
    setResult(null);
    await ring.current?.spin(pointerAngle(roll, chance), cfg.ms, cfg.turns);
    unapplied.current = null;
    setMe(response.me);
    setLocked(null);
    setSpinChance(null);
    setResult({ win, target, chance, stake: snapshot, key: Date.now() });
    if (win) {
      if (tierOf(target.price) === 'secret' || tierOf(target.price) === 'legendary') sfx.bigWin();
      else sfx.win();
    } else {
      sfx.lose();
      sfx.crack();
    }
    haptic(win ? 'success' : 'error');
    // Let the loss sink in for a moment, then offer the consolation spin.
    const consolationId = response.result.consolationId;
    if (!win && consolationId) setTimeout(() => setConsolation(consolationId), 900);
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
      coins: snapshot.coins > 0,
      from: { x: s.left + s.width / 2 - b.left, y: s.top + s.height / 2 - b.top },
      to: { x: c.left + c.width / 2 - b.left, y: c.top + c.height / 2 - b.top },
    });
    setTimeout(() => sfx.absorb(), 380);
    setTimeout(() => setFly(null), 1100);
  }

  const won = result?.win ? result : null;
  const big = !!won && (tierOf(won.target.price) === 'secret' || tierOf(won.target.price) === 'legendary' || won.target.price / won.stake.value >= 5);
  const hint = frozen
    ? 'Аккаунт заморожен — играть нельзя'
    : !stake
      ? 'Выбери до 5 брейнротов и/или добавь монеты'
      : !target
        ? 'Выбери, во что прокачать'
        : target.price <= stakeValue
          ? 'Цель должна быть дороже ставки'
          : null;
  const fill = maxCoins > 0 ? (coinsUsed / maxCoins) * 100 : 0;

  return (
    <section className="game upgrader" aria-labelledby="upgrader-title">
      <div className="up-head">
        <h1 id="upgrader-title" className="page-title">
          Апгрейдер
        </h1>
        <FastToggle on={fast} onChange={setFast} disabled={busy} />
      </div>

      <div className={cx('up-stage', result && (result.win ? 'is-win' : 'is-lose'), spinning && 'is-spinning')} ref={stage}>
        <UpgradeRing ref={ring} chance={ringChance} multiplier={multiplier} result={result ? (result.win ? 'win' : 'lose') : null} />
        {won && (
          <span key={won.key} className="up-float" aria-hidden="true">
            +{formatCoins(cents(won.target.price - won.stake.value))} <Coin size={18} />
          </span>
        )}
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
            {fly.coins && (
              <span className="up-fly__coin" style={{ '--i': fly.images.length } as CSSProperties}>
                <Coin size={34} />
              </span>
            )}
          </span>
        )}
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
            <i />
            <i />
            <i />
          </span>
          <Slot
            label="Получишь"
            brainrot={result?.win && !stake ? result.target : target}
            won={!!won && !stake}
            empty="Цель"
            emptyIcon="plus"
            active={tab === 'targets'}
            onClick={() => setTab('targets')}
            onClear={!busy && target ? () => setTargetId(null) : undefined}
          />
        </div>
        {stake && target && multiplier !== null && !result && (
          <dl className="up-summary">
            <div>
              <dt>Шанс</dt>
              <dd className="is-green">{formatChance(liveChance ?? spinChance ?? 0)}</dd>
            </div>
            <div>
              <dt>Множитель</dt>
              <dd className="is-gold">x{multiplier.toFixed(multiplier < 10 ? 2 : 1)}</dd>
            </div>
            <div>
              <dt>Профит</dt>
              <dd>
                +{formatCoins(cents(target.price - stakeValue))} <Coin size={12} />
              </dd>
            </div>
          </dl>
        )}
        <p className={cx('result-line', result && (result.win ? 'is-win' : 'is-lose'))} role="status">
          {result
            ? result.win
              ? `Выигрыш! ${result.target.name} в инвентаре`
              : 'Проигрыш — ставка сгорела'
            : spinning
              ? `Крутим… шанс ${formatChance(spinChance ?? 0)}`
              : hint ?? `Шанс ${formatChance(liveChance ?? 0)} · ${fast ? 'быстро, 1.6 с' : 'обычно, 4.5 с'}`}
        </p>
      </div>

      <div className="up-coins">
        <div className="up-coins__head">
          <span className="up-coins__label">
            <Coin size={16} /> Монеты с баланса
          </span>
          <span className="up-coins__value">
            +{formatCoins(coinsUsed)} <small>из {formatCoins(maxCoins)}</small>
          </span>
        </div>
        <input
          className="up-coins__range"
          type="range"
          min={0}
          max={Math.max(maxCoins, 0.01)}
          step={maxCoins >= 100 ? 1 : 0.01}
          value={coinsUsed}
          disabled={busy || maxCoins <= 0}
          aria-label="Сколько монет добавить к ставке"
          style={{ '--fill': `${fill}%` } as CSSProperties}
          onChange={(e) => setCoinsTo(Number(e.target.value))}
        />
        <div className="up-coins__quick" role="group" aria-label="Быстрый выбор монет">
          {[0, 0.25, 0.5, 1].map((f) => (
            <button key={f} type="button" className={cx('chip chip--sm', maxCoins > 0 && Math.abs(coinsUsed - cents(maxCoins * f)) < 0.01 && 'is-active')} disabled={busy || maxCoins <= 0} onClick={() => setCoinsTo(maxCoins * f)}>
              {f === 0 ? '0' : f === 1 ? 'Макс' : `${f * 100}%`}
            </button>
          ))}
        </div>
      </div>

      <div className="up-quick" role="group" aria-label="Во сколько раз дороже цель">
        {QUICK.map((m) => {
          const on = !!(stake && target && Math.abs(Math.log(target.price / stakeValue / m)) < 0.2);
          return (
            <button key={m} type="button" className={cx('chip', on && 'is-active')} onClick={() => quickPick(m)} disabled={busy}>
              x{m}
            </button>
          );
        })}
      </div>

      <button type="button" className="btn btn--primary btn--lg btn--block up-go" disabled={!!hint || busy} onClick={start}>
        {spinning ? 'Крутим…' : pending ? 'Секунду…' : (
          <>
            <Icon name="gauge" size={20} /> Апгрейд {liveChance !== null && <span className="up-go__chance">{formatChance(liveChance)}</span>}
          </>
        )}
      </button>

      <Tabs
        label="Предметы"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'mine', label: `Мои предметы${pickedItems.length ? ` · ${pickedItems.length}/${MAX_ITEMS}` : ''}` },
          { value: 'targets', label: 'Цели' },
          { value: 'shop', label: 'Магазин' },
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
          <InventoryGrid items={items} selected={pickedItems.map((p) => p.item.id)} disabled={busy} onPick={togglePick} onOpenShop={() => setTab('shop')} sortable />
        </>
      )}
      {tab === 'targets' &&
        (targets.length ? (
          <div className="grid">
            {targets.map((b) => (
              <BrainrotCard
                key={b.id}
                brainrot={b}
                selected={targetId === b.id}
                disabled={busy}
                meta={stake ? formatChance(upgradeChance(stakeValue, b.price)) : undefined}
                onClick={() => pickTarget(b)}
              />
            ))}
          </div>
        ) : (
          <p className="hint">Дороже твоей ставки брейнротов нет — апгрейдить некуда.</p>
        ))}
      {tab === 'shop' && <Shop onBought={() => setTab('mine')} />}
      <ConsolationSheet id={consolation} onClose={() => setConsolation(null)} />
      {big && won && <Confetti key={won.key} count={56} />}
    </section>
  );
}

/** «Ставишь»: one brainrot as a card; several as a fan with their total; coins as a chip on top. */
interface StakeSlotProps {
  stake: Stake | null;
  /** The stake that was just lost: greyed out under cracked glass. */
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
      <span className="slot-wrap__label">{burnt ? 'Сгорело' : 'Ставишь'}</span>
      <button
        type="button"
        className={cx('slot', stake && 'slot--filled', top && `tier-${tierOf(top.price)}`, !top && stake && 'slot--coins', active && 'is-active', burnt && 'is-burnt', hidden && 'is-launched')}
        onClick={onClick}
      >
        {burnt && <Crack className="slot__crack" seed={Math.round((stake?.value ?? 1) * 7)} />}
        {stake ? (
          <>
            {top && !many && <span className="slot__tier">{TIER_LABEL[tierOf(top.price)]}</span>}
            {many && <span className="slot__tier">{stake.items.length} предм.</span>}
            {top ? (
              many ? (
                <span className="slot__fan" aria-hidden="true">
                  {stake.items.slice(0, 5).map((b, i) => (
                    <img key={i} src={b.image} alt="" style={{ '--i': i, '--n': Math.min(stake.items.length, 5) } as CSSProperties} />
                  ))}
                </span>
              ) : (
                <img src={top.image} alt="" />
              )
            ) : (
              <span className="slot__coin" aria-hidden="true">
                <Coin size={46} />
              </span>
            )}
            <span className="slot__name">{many ? `${stake.items.length} ${stake.items.length < 5 ? 'брейнрота' : 'брейнротов'}${stake.coins ? ' + монеты' : ''}` : top ? top.name : 'Монеты'}</span>
            <span className="slot__price">
              <Coin size={14} /> {formatCoins(stake.value)}
            </span>
            {top && stake.coins > 0 && <span className="slot__plus">+{formatCoins(stake.coins)} B</span>}
          </>
        ) : (
          <>
            <Icon name="arrowDown" size={28} />
            <span className="slot__empty">До 5 предметов</span>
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

interface SlotProps {
  label: string;
  brainrot: Brainrot | null;
  /** Just won: the card pops and shines. */
  won?: boolean;
  empty: string;
  emptyIcon: 'arrowDown' | 'plus';
  active: boolean;
  onClick: () => void;
  onClear?: () => void;
}

function Slot({ label, brainrot, won, empty, emptyIcon, active, onClick, onClear }: SlotProps) {
  return (
    <div className="slot-wrap">
      <span className="slot-wrap__label">{won ? 'Твоё!' : label}</span>
      <button type="button" className={cx('slot', brainrot && `slot--filled tier-${tierOf(brainrot.price)}`, active && 'is-active', won && 'is-won')} onClick={onClick}>
        {brainrot ? (
          <>
            <span className="slot__tier">{TIER_LABEL[tierOf(brainrot.price)]}</span>
            <img src={brainrot.image} alt="" />
            <span className="slot__name">{brainrot.name}</span>
            <span className="slot__price">
              <Coin size={14} /> {formatCoins(brainrot.price)}
            </span>
          </>
        ) : (
          <>
            <Icon name={emptyIcon} size={28} />
            <span className="slot__empty">{empty}</span>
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
