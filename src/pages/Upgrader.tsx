import { useEffect, useRef, useState } from 'react';
import { BrainrotCard } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Icon } from '../components/Icon';
import { InventoryGrid } from '../components/InventoryGrid';
import { Shop } from '../components/Shop';
import { Tabs } from '../components/Tabs';
import { FastToggle } from '../components/Toggle';
import { UpgradeRing } from '../components/UpgradeRing';
import { BRAINROTS, brainrotImage, getBrainrot, tierOf, type Brainrot } from '../data/brainrots';
import { cx, formatChance, formatCoins } from '../lib/format';
import { haptic } from '../lib/telegram';
import { pointerAngle, rollUpgrade, targetForChance, targetForMultiplier, upgradeChance, upgradeTargets } from '../lib/upgrader';
import { ownsVisible, reveal, settleRound, useGame, visibleInventory, type InventoryItem } from '../store/game';
import { toast } from '../store/toast';

type Tab = 'mine' | 'targets' | 'shop';

const QUICK = [
  { label: 'x2', kind: 'mult', value: 2 },
  { label: 'x5', kind: 'mult', value: 5 },
  { label: 'x10', kind: 'mult', value: 10 },
  { label: '30%', kind: 'chance', value: 0.3 },
  { label: '50%', kind: 'chance', value: 0.5 },
  { label: '75%', kind: 'chance', value: 0.75 },
] as const;

const SPIN = {
  normal: { ms: 5000, turns: 6 },
  fast: { ms: 2000, turns: 3 },
};

interface Result {
  win: boolean;
  target: Brainrot;
  chance: number;
}

export function Upgrader() {
  const state = useGame();
  const [inputUid, setInputUid] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [fast, setFast] = useState(false);
  const [tab, setTab] = useState<Tab>('mine');
  const [rotation, setRotation] = useState(0);
  const [spinMs, setSpinMs] = useState(0);
  const [locked, setLocked] = useState<Brainrot | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      reveal();
    },
    [],
  );

  const spinning = locked !== null;
  const items = visibleInventory(state);
  const inputItem = ownsVisible(state, inputUid) ? (items.find((i) => i.uid === inputUid) ?? null) : null;
  const input = locked ?? (inputItem ? getBrainrot(inputItem.brainrotId) : null);
  const target = targetId ? getBrainrot(targetId) : null;
  const liveChance = input && target && target.price > input.price ? upgradeChance(input.price, target.price) : null;
  const ringChance = liveChance ?? (result && !input ? result.chance : null);
  const targets = input ? upgradeTargets(input.price) : BRAINROTS.slice(1);

  function pickInput(item: InventoryItem) {
    if (spinning) return;
    const price = getBrainrot(item.brainrotId).price;
    setInputUid(item.uid);
    setResult(null);
    if (target && target.price <= price) setTargetId(null);
    if (!target || target.price <= price) setTab('targets');
  }

  function pickTarget(b: Brainrot) {
    if (spinning) return;
    setTargetId(b.id);
    setResult(null);
  }

  function quickPick(q: (typeof QUICK)[number]) {
    if (spinning) return;
    if (!input) {
      toast('Сначала выбери предмет из инвентаря');
      setTab('mine');
      return;
    }
    const found = q.kind === 'mult' ? targetForMultiplier(input.price, q.value) : targetForChance(input.price, q.value);
    if (!found) {
      toast('Дороже брейнрота пока нет');
      return;
    }
    setTargetId(found.id);
    setResult(null);
  }

  function start() {
    if (spinning || !inputItem || !target || liveChance === null) return;
    const chance = liveChance;
    const stake = getBrainrot(inputItem.brainrotId);
    const { roll, win } = rollUpgrade(chance);
    if (!settleRound(inputItem.uid, 'upgrader', win ? { brainrot: target, coins: 0, value: target.price } : null)) return;
    const cfg = fast ? SPIN.fast : SPIN.normal;
    haptic('tap');
    setLocked(stake);
    setInputUid(null);
    setResult(null);
    setSpinMs(cfg.ms);
    setRotation((r) => r - (r % 360) + cfg.turns * 360 + pointerAngle(roll, chance));
    timer.current = setTimeout(() => {
      reveal();
      setLocked(null);
      setResult({ win, target, chance });
      haptic(win ? 'success' : 'error');
    }, cfg.ms + 120);
  }

  const hint = !input ? 'Выбери предмет из инвентаря' : !target ? 'Выбери желаемый предмет' : null;

  return (
    <section className="game upgrader" aria-labelledby="upgrader-title">
      <h1 id="upgrader-title" className="page-title">
        Апгрейдер
      </h1>

      <UpgradeRing
        chance={ringChance}
        rotation={rotation}
        spinMs={spinMs}
        spinning={spinning}
        result={result ? (result.win ? 'win' : 'lose') : null}
      />

      <p className={cx('result-line', result && (result.win ? 'is-win' : 'is-lose'))} role="status">
        {result ? (result.win ? `Выигрыш! ${result.target.name} в инвентаре` : 'Проигрыш — предмет сгорел') : ' '}
      </p>

      <div className="slots">
        <Slot
          label="Твой вклад"
          brainrot={input}
          empty="Выбрать из инвентаря"
          emptyIcon="arrowDown"
          active={tab === 'mine'}
          onClick={() => setTab('mine')}
          onClear={!spinning && input ? () => setInputUid(null) : undefined}
        />
        <span className="slots__arrow" aria-hidden="true">
          <Icon name="arrowRight" />
        </span>
        <Slot
          label="Желаемый предмет"
          brainrot={target}
          empty="Выбрать цель"
          emptyIcon="plus"
          active={tab === 'targets'}
          onClick={() => setTab('targets')}
          onClear={!spinning && target ? () => setTargetId(null) : undefined}
        />
      </div>

      <div className="upgrader__actions">
        <button type="button" className="btn btn--primary btn--lg upgrader__go" disabled={!!hint || spinning} onClick={start}>
          {spinning ? 'Крутим…' : 'Прокачать'}
          {!spinning && <Icon name="chevronRight" size={20} />}
        </button>
        <FastToggle on={fast} onChange={setFast} disabled={spinning} />
      </div>
      <p className="hint">{hint ?? (fast ? 'Быстрый режим: 2 секунды' : 'Обычный режим: 5 секунд')}</p>

      <div className="quick" role="group" aria-label="Быстрый подбор цели">
        {QUICK.map((q) => (
          <button
            key={q.label}
            type="button"
            className={cx('chip', q.kind === 'chance' && 'chip--chance')}
            onClick={() => quickPick(q)}
            disabled={spinning}
          >
            {q.label}
          </button>
        ))}
      </div>

      <Tabs
        label="Предметы"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'mine', label: 'Мои предметы' },
          { value: 'targets', label: 'Желаемые' },
          { value: 'shop', label: 'Магазин' },
        ]}
      />

      {tab === 'mine' && (
        <InventoryGrid
          items={items}
          selectedUid={inputUid}
          disabled={spinning}
          onPick={pickInput}
          onOpenShop={() => setTab('shop')}
        />
      )}
      {tab === 'targets' &&
        (targets.length ? (
          <div className="grid">
            {targets.map((b) => (
              <BrainrotCard
                key={b.id}
                brainrot={b}
                selected={targetId === b.id}
                disabled={spinning}
                meta={input ? formatChance(upgradeChance(input.price, b.price)) : undefined}
                onClick={() => pickTarget(b)}
              />
            ))}
          </div>
        ) : (
          <p className="hint">У тебя самый дорогой брейнрот — апгрейдить некуда.</p>
        ))}
      {tab === 'shop' && <Shop onBought={() => setTab('mine')} />}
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
      <button
        type="button"
        className={cx('slot', brainrot && `slot--filled tier-${tierOf(brainrot.price)}`, active && 'is-active')}
        onClick={onClick}
      >
        {brainrot ? (
          <>
            <img src={brainrotImage(brainrot.id)} alt="" />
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
