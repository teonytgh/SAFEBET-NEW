import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Icon } from '../components/Icon';
import { InventoryPicker } from '../components/InventoryPicker';
import { FastToggle } from '../components/Toggle';
import { errorMessage } from '../api/client';
import { act, holdMe, setMe, useCatalog, useMe, type Me } from '../api/queries';
import type { Brainrot } from '../../shared/types';
import { DICE_COLORS, DICE_COUNT, DICE_RULES, type DiceColorId } from '../../shared/dice';
import { payoutFor } from '../../shared/payout';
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
  payout: { brainrotId: string | null; coins: number; itemId: number | null } | null;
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
    const parts = [name, o.payout.coins ? `${formatCoins(o.payout.coins)} B` : null].filter(Boolean);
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

        {stake && !rolling && !outcome && <PayoutPreview price={stake.price} catalog={catalog.active} />}

        <p className={cx('result-line', outcome && (outcome.multiplier ? 'is-win' : 'is-lose'))} role="status">
          {outcome ? describe(outcome) : ' '}
        </p>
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

function PayoutPreview({ price, catalog }: { price: number; catalog: Brainrot[] }) {
  return (
    <ul className="preview">
      {[2, 3].map((m) => {
        const p = payoutFor(price * m, catalog);
        return (
          <li key={m}>
            <span className="preview__mult">x{m}</span>
            <span className="preview__value">
              {p.brainrot?.name ?? 'монеты'}
              {p.coins > 0 && (
                <>
                  {' '}+ <Coin size={12} /> {formatCoins(p.coins)}
                </>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * A flat colour tile (the 3D cubes are gone — 2026-11-03, the owner: «дайсы без 3D»). While it rolls it flicks through
 * the colours, slowing down, and stops on the server's colour; an empty slot shows «?».
 */
function DiceTile({ face, target, rolling, match, index, duration }: { face: DiceColorId | null; target: DiceColorId | null; rolling: boolean; match: boolean; index: number; duration: number }) {
  const [shown, setShown] = useState<DiceColorId | null>(face);

  useEffect(() => {
    if (!rolling || !target) {
      setShown(face);
      return;
    }
    // Ever slower flicks through the colours, the last one on the drawn colour.
    const order = DICE_COLORS.map((c) => c.id);
    let i = index;
    let t = 0;
    let gap = 55;
    const timers: ReturnType<typeof setTimeout>[] = [];
    while (t + gap < duration * 0.92) {
      const pick = order[i++ % order.length]!;
      timers.push(
        setTimeout(() => {
          setShown(pick);
          sfx.tick();
        }, t),
      );
      t += gap;
      gap *= 1.12;
    }
    timers.push(setTimeout(() => setShown(target), duration * 0.92));
    return () => timers.forEach(clearTimeout);
  }, [rolling, target, index, duration, face]);

  const label = `Кубик ${index + 1}: ${face ? COLOR_LABEL[face] : rolling ? 'крутится' : 'пусто'}`;
  const style = { '--die-ms': `${duration}ms`, '--c': shown ? `var(--dice-${shown})` : 'transparent' } as CSSProperties;
  return (
    <div className={cx('fdie', rolling && 'is-rolling', !shown && 'is-idle', face && !rolling && 'is-landed', match && 'is-match')} style={style} role="img" aria-label={label}>
      <span className="fdie__face" key={rolling ? shown ?? 'x' : 'still'}>
        <Pumpkin />
        {!shown && <b className="fdie__q">?</b>}
      </span>
    </div>
  );
}


/** A die is a pumpkin in the drawn colour (2026-11-04, the owner: «кубики — разноцветные тыквы»). Our own SVG. */
function Pumpkin() {
  return (
    <svg className="pumpkin" viewBox="0 0 64 64" aria-hidden="true">
      <ellipse className="pumpkin__lobe pumpkin__lobe--side" cx="19" cy="39" rx="16" ry="15" />
      <ellipse className="pumpkin__lobe pumpkin__lobe--side" cx="45" cy="39" rx="16" ry="15" />
      <ellipse className="pumpkin__lobe" cx="32" cy="39" rx="13" ry="16.5" />
      <path className="pumpkin__rib" d="M25 25c-3 6-3 22 0 28M39 25c3 6 3 22 0 28" />
      <ellipse className="pumpkin__shine" cx="26" cy="32" rx="3" ry="5" />
      <path className="pumpkin__stem" d="M29.5 24c0-6 1.5-10 5.5-12l3 2.5c-3 2-4 5-4 9.5z" />
      <path className="pumpkin__leaf" d="M35 17c4-5 11-6 15-3-4 4-10 5-15 3z" />
    </svg>
  );
}
