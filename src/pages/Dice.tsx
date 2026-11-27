import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Icon } from '../components/Icon';
import { InventoryPicker } from '../components/InventoryPicker';
import { InventoryGrid } from '../components/InventoryGrid';
import { FastToggle } from '../components/Toggle';
import { errorMessage } from '../api/client';
import { act, holdMe, setMe, useCatalog, useMe, type Me } from '../api/queries';
import type { Brainrot } from '../../shared/types';
import { DICE_COLORS, DICE_COUNT, DICE_RULES, type DiceColorId } from '../../shared/dice';
import { cx, formatCoins, sleep } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';

const EMPTY_FACES: (DiceColorId | null)[] = Array(DICE_COUNT).fill(null);
/** One cube's roll (they go one after another). */
const DIE_MS = 1100;
const DIE_FAST_MS = 480;
const COLOR_LABEL = Object.fromEntries(DICE_COLORS.map((c) => [c.id, c.label])) as Record<DiceColorId, string>;

interface DiceResponse {
  faces: DiceColorId[];
  matches: number;
  multiplier: number;
  payout: { brainrotId: string | null; coins: number; count?: number; itemId: number | null } | null;
}

export function Dice() {
  const me = useMe();
  const catalog = useCatalog();
  const [stakeUid, setStakeUid] = useState<number | null>(null);
  const [color, setColor] = useState<DiceColorId | null>(null);
  const [fast, setFast] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [faces, setFaces] = useState(EMPTY_FACES);
  // The server's faces are known before the animation: each cube spins straight onto its colour.
  const [targets, setTargets] = useState(EMPTY_FACES);
  const [rollingIndex, setRollingIndex] = useState(-1);
  const [locked, setLocked] = useState<{ brainrot: Brainrot; color: DiceColorId } | null>(null);
  const [outcome, setOutcome] = useState<DiceResponse | null>(null);
  const [pending, setPending] = useState(false);
  const run = useRef(0);
  const unapplied = useRef<Me | null>(null);

  useEffect(
    () => () => {
      run.current++;
      // Leaving mid-roll: stop holding `me` and reveal the committed result.
      if (unapplied.current) setMe(unapplied.current);
      holdMe(false);
    },
    [],
  );

  const rolling = locked !== null;
  const busy = rolling || pending;
  const frozen = !!me.user.frozen;
  // A brainrot that got locked onto a withdrawal since it was picked is no longer a valid stake.
  const stakeItem = me.inventory.find((i) => i.id === stakeUid && !i.withdrawalId) ?? null;
  const stake = locked?.brainrot ?? (stakeItem ? catalog.byId.get(stakeItem.brainrotId) ?? null : null);
  const betColor = locked?.color ?? color;
  const ready = !frozen && !!stakeItem && !!color;

  /** Picking a new colour or stake drops the finished roll so nothing on screen contradicts the new choice. */
  function clearResult() {
    setOutcome(null);
    setFaces(EMPTY_FACES);
    setTargets(EMPTY_FACES);
  }

  async function roll() {
    if (busy || !stakeItem || !color) return;
    const brainrot = catalog.byId.get(stakeItem.brainrotId)!;
    // Claim the run before the await: if the player leaves while «Секунду…», the response is ignored.
    const id = ++run.current;
    setPending(true);
    let r;
    try {
      r = await act<DiceResponse>('/api/dice', { itemId: stakeItem.id, color });
    } catch (e) {
      if (run.current === id) {
        sfx.error();
        toast(errorMessage(e), 'error');
        setPending(false);
      }
      return;
    }
    if (run.current !== id) return;
    setPending(false);
    unapplied.current = r.me;
    // Hold `me` so the balance in the top bar can't jump to the post-roll value before the dice land.
    holdMe(true);
    const perDie = fast ? DIE_FAST_MS : DIE_MS;
    haptic('tap');
    setLocked({ brainrot, color });
    setStakeUid(null);
    clearResult();
    setTargets(r.result.faces);

    for (let i = 0; i < r.result.faces.length; i++) {
      setRollingIndex(i);
      await sleep(perDie);
      if (run.current !== id) return;
      const face = r.result.faces[i]!;
      setFaces((f) => f.map((v, j) => (j === i ? face : v)));
      sfx.land();
      haptic('tap');
    }
    setRollingIndex(-1);
    await sleep(fast ? 150 : 400);
    if (run.current !== id) return;
    unapplied.current = null;
    setMe(r.me);
    holdMe(false);
    setLocked(null);
    setOutcome(r.result);
    if (r.result.multiplier === 3) sfx.bigWin();
    else if (r.result.multiplier) sfx.win();
    else sfx.lose();
    haptic(r.result.multiplier ? 'success' : 'error');
  }

  const hint = frozen
    ? 'Аккаунт заморожен — играть нельзя'
    : !stake && !color
      ? 'Выбери цвет и брейнрота для ставки'
      : !stake
        ? 'Выбери брейнрота для ставки'
        : !color
          ? 'Выбери цвет'
          : null;

  function describe(o: DiceResponse): string {
    if (!o.payout) return `Совпадений: ${o.matches} — проигрыш`;
    const name = o.payout.brainrotId ? catalog.byId.get(o.payout.brainrotId)?.name : null;
    // The same brainrot ×2 / ×3 (older answers paid another brainrot + coins).
    const count = o.payout.count ?? 1;
    const parts = [name ? `${name}${count > 1 ? ` ×${count}` : ''}` : null, o.payout.coins ? `${formatCoins(o.payout.coins)} B` : null].filter(Boolean);
    return `x${o.multiplier}! Получено: ${parts.join(' + ')}`;
  }

  return (
    <section className="game dice" aria-labelledby="dice-title">
      <div className="dice__board">
        <h1 id="dice-title" className="page-title page-title--center dice__title">
          Колор дайс
        </h1>
        <p className="dice__sub">
          <span className="badge badge--outline">{DICE_COUNT} дайса</span>
        </p>

        <div className="dice__controls">
          <button type="button" className="select" onClick={() => setPickerOpen(true)} disabled={busy}>
            {stake ? (
              <>
                <BrainrotThumb brainrot={stake} size={30} />
                <span className="select__text">{stake.name}</span>
                <span className="select__price">
                  <Coin size={13} /> {formatCoins(stake.price)}
                </span>
              </>
            ) : (
              <span className="select__text">Выбрать ставку</span>
            )}
            <Icon name="chevronDown" size={18} />
          </button>
          <FastToggle on={fast} onChange={setFast} disabled={busy} />
        </div>

        <div className="dice__row" aria-label="Кубики">
          {faces.map((face, i) => (
            <DiceTile
              key={i}
              index={i}
              face={face}
              target={targets[i] ?? null}
              rolling={rollingIndex === i}
              duration={fast ? DIE_FAST_MS : DIE_MS}
              match={!!face && face === betColor}
            />
          ))}
        </div>

        <div className="dice__colors" role="radiogroup" aria-label="Цвет ставки">
          {DICE_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={color === c.id}
              aria-label={c.label}
              className={cx('swatch', color === c.id && 'is-selected')}
              style={{ '--swatch': `var(--dice-${c.id})` } as CSSProperties}
              disabled={busy}
              onClick={() => {
                sfx.tap();
                setColor(c.id);
                clearResult();
              }}
            >
              {color === c.id && <Icon name="check" size={20} />}
            </button>
          ))}
        </div>

        <button type="button" className="btn btn--primary btn--lg btn--block" disabled={!!hint || busy} onClick={roll}>
          {rolling ? 'Крутим…' : pending ? 'Секунду…' : outcome && ready ? 'Бросить ещё раз' : 'Бросить'}
        </button>
        <p className="hint">{hint ?? (fast ? 'Быстрый режим' : `Ставка на ${COLOR_LABEL[color!].toLowerCase()}`)}</p>

        {stake && !rolling && !outcome && <PayoutPreview stake={stake} />}

        <p className={cx('result-line', outcome && (outcome.multiplier ? 'is-win' : 'is-lose'))} role="status">
          {outcome ? describe(outcome) : ' '}
        </p>
      </div>

      {/* The owner's sketch (2026-11-27): the inventory right under the dice — tap a brainrot to stake it. */}
      <div className="dice__inv">
        <h2 className="section-title">Твои брейнроты</h2>
        <InventoryGrid
          items={me.inventory}
          selectedUid={stakeUid}
          onPick={(i) => {
            if (busy) return;
            setStakeUid(i.id);
            clearResult();
          }}
        />
      </div>

      <div className="dice__rules">
        <h2 className="section-title">Правила игры</h2>
        <ol className="rules">
          {DICE_RULES.map((r) => (
            <li key={r.matches} className={cx('rules__row', r.multiplier ? 'is-win' : 'is-lose', outcome?.matches === r.matches && 'is-current')}>
              <span className="rules__count">
                {r.matches}/{DICE_COUNT}
              </span>
              <span className="rules__text">{r.multiplier ? `выигрыш x${r.multiplier}` : 'проигрыш'}</span>
            </li>
          ))}
        </ol>
        <p className="hint hint--left">Кубики крутятся по очереди. Выигрыш выдаётся брейнротом ближайшей цены, остаток — монетами.</p>
      </div>

      <InventoryPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(i) => {
          setStakeUid(i.id);
          clearResult();
        }}
        selectedUid={stakeUid}
      />
    </section>
  );
}

/** A win gives the staked brainrot back ×2 or ×3 — the same one, never another. */
function PayoutPreview({ stake }: { stake: Brainrot }) {
  return (
    <ul className="preview">
      {[2, 3].map((m) => (
        <li key={m}>
          <span className="preview__mult">x{m}</span>
          <span className="preview__value">
            {stake.name} ×{m} · <Coin size={12} /> {formatCoins(stake.price * m)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * A flat colour tile (the 3D cubes are gone — 2026-11-03, the owner: «дайсы без 3D»). While it rolls it flicks through
 * the colours, slowing down, and stops on the server's colour; an empty slot shows «?».
 */
function DiceTile({ face, target, rolling, match, index, duration }: { face: DiceColorId | null; target: DiceColorId | null; rolling: boolean; match: boolean; index: number; duration: number }) {
  const cube = useRef<HTMLSpanElement>(null);
  const shown = rolling ? null : face;

  // 2026-11-17 (the owner: «3D кубики»): a real CSS 3D cube with one colour per side. A roll tumbles it several turns
  // on the compositor and lands it with the server's colour facing the player — the end pose IS the result.
  useEffect(() => {
    const el = cube.current;
    if (!el) return;
    if (!rolling || !target) {
      el.getAnimations().forEach((a) => a.cancel());
      el.style.transform = face ? FACE_POSE[face] : IDLE_POSE;
      return;
    }
    const spins = 2 + (index % 2);
    const [tx, ty] = POSE[target];
    const end = FACE_POSE[target];
    const anim = el.animate(
      [{ transform: IDLE_POSE }, { transform: pose(tx + 360 * spins, ty + 360 * (spins + 1)) }],
      { duration: duration * 0.95, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'forwards' },
    );
    // Clicks that space out as the cube slows.
    const timers: ReturnType<typeof setTimeout>[] = [];
    let t = 60;
    let gap = 60;
    while (t < duration * 0.85) {
      timers.push(setTimeout(() => sfx.tick(), t));
      gap *= 1.16;
      t += gap;
    }
    void anim.finished.then(
      () => {
        el.style.transform = end;
        anim.cancel();
      },
      () => {},
    );
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [rolling, target, index, duration, face]);

  const label = `Кубик ${index + 1}: ${face && !rolling ? COLOR_LABEL[face] : rolling ? 'крутится' : 'пусто'}`;
  return (
    <div className={cx('cdie', rolling && 'is-rolling', !shown && !rolling && 'is-idle', shown && 'is-landed', match && 'is-match')} role="img" aria-label={label}>
      <span className="cdie__shadow" aria-hidden="true" />
      <span className="cdie__tilt" aria-hidden="true">
      <span className="cdie__cube" ref={cube} style={{ transform: face ? FACE_POSE[face] : IDLE_POSE }} aria-hidden="true">
        {DICE_COLORS.map((c) => (
          <span key={c.id} className={`cdie__side cdie__side--${SIDE[c.id]}`} style={{ '--c': `var(--dice-${c.id})` } as CSSProperties}>
            <i className="cdie__gem" />
          </span>
        ))}
      </span>
      </span>
    </div>
  );
}

/** Which side of the cube each colour sits on, and the pose that turns that side to the player. */
const SIDE: Record<DiceColorId, string> = { red: 'front', orange: 'back', yellow: 'right', green: 'left', blue: 'top', purple: 'bottom' };
const POSE: Record<DiceColorId, [number, number]> = {
  red: [0, 0],
  orange: [0, 180],
  yellow: [0, -90],
  green: [0, 90],
  blue: [-90, 0],
  purple: [90, 0],
};
// Same function list everywhere, so the browser interpolates the angles (and the full turns) instead of a matrix.
const pose = (x: number, y: number) => `rotateX(${x}deg) rotateY(${y}deg)`;
const FACE_POSE = Object.fromEntries(Object.entries(POSE).map(([k, [x, y]]) => [k, pose(x, y)])) as Record<DiceColorId, string>;
const IDLE_POSE = pose(-20, 30);
