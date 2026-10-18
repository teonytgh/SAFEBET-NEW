import { useEffect, useRef, useState } from 'react';
import { BrainrotCard } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { ConsolationSheet } from '../components/ConsolationSheet';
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

const SPIN = {
  normal: { ms: 4500, turns: 5 },
  fast: { ms: 1600, turns: 3 },
};

interface Result {
  win: boolean;
  target: Brainrot;
  chance: number;
}

interface UpgradeResponse {
  roll: number;
  win: boolean;
  chance: number;
  targetId: string;
  itemId: number | null;
  /** Set when a big loss earned a consolation spin. */
  consolationId: number | null;
}

export function Upgrader() {
  const me = useMe();
  const catalog = useCatalog();
  const [inputUid, setInputUid] = useState<number | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [fast, setFast] = useState(false);
  const [tab, setTab] = useState<Tab>('mine');
  const [locked, setLocked] = useState<Brainrot | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [consolation, setConsolation] = useState<number | null>(null);
  const ring = useRef<UpgradeRingHandle>(null);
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
  const inputItem = items.find((i) => i.id === inputUid) ?? null;
  const input = locked ?? (inputItem ? catalog.byId.get(inputItem.brainrotId) ?? null : null);
  const target = targetId ? catalog.byId.get(targetId) ?? null : null;
  const liveChance = input && target && target.price > input.price ? upgradeChance(input.price, target.price) : null;
  const ringChance = liveChance ?? (result && !input ? result.chance : null);
  const multiplier = input && target && target.price > input.price ? target.price / input.price : null;
  const targets = input ? upgradeTargets(input.price, catalog.active) : catalog.active.slice(1);

  function pickInput(item: InventoryItem) {
    if (busy) return;
    const price = catalog.byId.get(item.brainrotId)?.price ?? 0;
    sfx.tap();
    setInputUid(item.id);
    setResult(null);
    // Easier start: a x2 target is picked right away (change it with the chips or the list).
    if (!target || target.price <= price) setTargetId(targetForMultiplier(price, 2, catalog.active)?.id ?? null);
  }

  function pickTarget(b: Brainrot) {
    if (busy) return;
    sfx.tap();
    setTargetId(b.id);
    setResult(null);
  }

  function quickPick(mult: number) {
    if (busy) return;
    if (!input) {
      toast('Сначала выбери предмет из инвентаря');
      setTab('mine');
      return;
    }
    const found = targetForMultiplier(input.price, mult, catalog.active);
    if (!found) {
      toast('Дороже брейнрота пока нет');
      return;
    }
    sfx.tap();
    setTargetId(found.id);
    setResult(null);
  }

  async function start() {
    if (busy || !inputItem || !target || liveChance === null) return;
    const stake = catalog.byId.get(inputItem.brainrotId)!;
    setPending(true);
    let response;
    try {
      response = await act<UpgradeResponse>('/api/upgrade', { itemId: inputItem.id, targetId: target.id });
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
    setLocked(stake);
    setInputUid(null);
    setResult(null);
    await ring.current?.spin(pointerAngle(roll, chance), cfg.ms, cfg.turns);
    unapplied.current = null;
    setMe(response.me);
    setLocked(null);
    setResult({ win, target, chance });
    if (win) {
      if (tierOf(target.price) === 'secret' || tierOf(target.price) === 'legendary') sfx.bigWin();
      else sfx.win();
    } else sfx.lose();
    haptic(win ? 'success' : 'error');
    // Let the loss sink in for a moment, then offer the consolation spin.
    const consolationId = response.result.consolationId;
    if (!win && consolationId) setTimeout(() => setConsolation(consolationId), 900);
  }

  const hint = frozen ? 'Аккаунт заморожен — играть нельзя' : !input ? 'Выбери предмет из инвентаря' : !target ? 'Выбери, во что прокачать' : null;

  return (
    <section className="game upgrader" aria-labelledby="upgrader-title">
      <div className="up-head">
        <h1 id="upgrader-title" className="page-title">
          Апгрейдер
        </h1>
        <FastToggle on={fast} onChange={setFast} disabled={busy} />
      </div>

      <div className={cx('up-stage', result && (result.win ? 'is-win' : 'is-lose'), spinning && 'is-spinning')}>
        <UpgradeRing ref={ring} chance={ringChance} multiplier={multiplier} result={result ? (result.win ? 'win' : 'lose') : null} />
        <div className="up-pair">
          <Slot label="Ставишь" brainrot={input} empty="Твой предмет" emptyIcon="arrowDown" active={tab === 'mine'} onClick={() => setTab('mine')} onClear={!busy && input ? () => setInputUid(null) : undefined} />
          <span className="up-pair__arrow" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <Slot label="Получишь" brainrot={result?.win && !input ? result.target : target} empty="Цель" emptyIcon="plus" active={tab === 'targets'} onClick={() => setTab('targets')} onClear={!busy && target ? () => setTargetId(null) : undefined} />
        </div>
        {input && target && multiplier !== null && !result && (
          <dl className="up-summary">
            <div>
              <dt>Шанс</dt>
              <dd className="is-green">{formatChance(liveChance ?? 0)}</dd>
            </div>
            <div>
              <dt>Множитель</dt>
              <dd className="is-gold">x{multiplier.toFixed(multiplier < 10 ? 2 : 1)}</dd>
            </div>
            <div>
              <dt>Профит</dt>
              <dd>
                +{formatCoins(Math.round((target.price - input.price) * 100) / 100)} <Coin size={12} />
              </dd>
            </div>
          </dl>
        )}
        <p className={cx('result-line', result && (result.win ? 'is-win' : 'is-lose'))} role="status">
          {result ? (result.win ? `Выигрыш! ${result.target.name} в инвентаре` : 'Проигрыш — предмет сгорел') : hint ?? `Шанс ${formatChance(liveChance ?? 0)} · ${fast ? 'быстро, 1.6 с' : 'обычно, 4.5 с'}`}
        </p>
      </div>

      <div className="up-quick" role="group" aria-label="Во сколько раз дороже цель">
        {QUICK.map((m) => {
          const on = !!(input && target && Math.abs(Math.log(target.price / input.price / m)) < 0.2);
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
          { value: 'mine', label: 'Мои предметы' },
          { value: 'targets', label: 'Цели' },
          { value: 'shop', label: 'Магазин' },
        ]}
      />

      {tab === 'mine' && <InventoryGrid items={items} selectedUid={inputUid} disabled={busy} onPick={pickInput} onOpenShop={() => setTab('shop')} />}
      {tab === 'targets' &&
        (targets.length ? (
          <div className="grid">
            {targets.map((b) => (
              <BrainrotCard
                key={b.id}
                brainrot={b}
                selected={targetId === b.id}
                disabled={busy}
                meta={input ? formatChance(upgradeChance(input.price, b.price)) : undefined}
                onClick={() => pickTarget(b)}
              />
            ))}
          </div>
        ) : (
          <p className="hint">У тебя самый дорогой брейнрот — апгрейдить некуда.</p>
        ))}
      {tab === 'shop' && <Shop onBought={() => setTab('mine')} />}
      <ConsolationSheet id={consolation} onClose={() => setConsolation(null)} />
    </section>
  );
}

interface SlotProps {
  label: string;
  brainrot: Brainrot | null;
  empty: string;
  emptyIcon: 'arrowDown' | 'plus';
  active: boolean;
  onClick: () => void;
  onClear?: () => void;
}

function Slot({ label, brainrot, empty, emptyIcon, active, onClick, onClear }: SlotProps) {
  return (
    <div className="slot-wrap">
      <span className="slot-wrap__label">{label}</span>
      <button type="button" className={cx('slot', brainrot && `slot--filled tier-${tierOf(brainrot.price)}`, active && 'is-active')} onClick={onClick}>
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
