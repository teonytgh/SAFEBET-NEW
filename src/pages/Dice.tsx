import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Icon } from '../components/Icon';
import { InventoryPicker } from '../components/InventoryPicker';
import { FastToggle } from '../components/Toggle';
import { getBrainrot, type Brainrot } from '../data/brainrots';
import { DICE_COLORS, DICE_COUNT, DICE_RULES, countMatches, diceMultiplier, rollDice, type DiceColorId } from '../lib/dice';
import { cx, formatCoins, sleep } from '../lib/format';
import { payoutFor, type Payout } from '../lib/payout';
import { haptic } from '../lib/telegram';
import { ownsVisible, reveal, settleRound, useGame } from '../store/game';

const EMPTY_FACES: (DiceColorId | null)[] = Array(DICE_COUNT).fill(null);
const COLOR_LABEL = Object.fromEntries(DICE_COLORS.map((c) => [c.id, c.label])) as Record<DiceColorId, string>;

interface Outcome {
  matches: number;
  multiplier: number;
  payout: Payout | null;
}

export function Dice() {
  const state = useGame();
  const [stakeUid, setStakeUid] = useState<string | null>(null);
  const [color, setColor] = useState<DiceColorId | null>(null);
  const [fast, setFast] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [faces, setFaces] = useState(EMPTY_FACES);
  const [rollingIndex, setRollingIndex] = useState(-1);
  const [locked, setLocked] = useState<{ brainrot: Brainrot; color: DiceColorId } | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const run = useRef(0);

  useEffect(
    () => () => {
      run.current++;
      reveal();
    },
    [],
  );

  const rolling = locked !== null;
  const stakeItem = ownsVisible(state, stakeUid) ? (state.inventory.find((i) => i.uid === stakeUid) ?? null) : null;
  const stake = locked?.brainrot ?? (stakeItem ? getBrainrot(stakeItem.brainrotId) : null);
  const betColor = locked?.color ?? color;

  async function roll() {
    if (rolling || !stakeItem || !color) return;
    const brainrot = getBrainrot(stakeItem.brainrotId);
    const result = rollDice();
    const matches = countMatches(result, color);
    const multiplier = diceMultiplier(matches);
    const payout = multiplier ? payoutFor(brainrot.price * multiplier) : null;
    if (!settleRound(stakeItem.uid, 'dice', payout)) return;

    const id = ++run.current;
    const perDie = fast ? 380 : 900;
    haptic('tap');
    setLocked({ brainrot, color });
    setStakeUid(null);
    setOutcome(null);
    setFaces(EMPTY_FACES);

    for (let i = 0; i < result.length; i++) {
      setRollingIndex(i);
      await sleep(perDie);
      if (run.current !== id) return;
      const face = result[i]!;
      setFaces((f) => f.map((v, j) => (j === i ? face : v)));
      haptic('tap');
    }
    setRollingIndex(-1);
    await sleep(fast ? 150 : 400);
    if (run.current !== id) return;
    reveal();
    setLocked(null);
    setOutcome({ matches, multiplier, payout });
    haptic(multiplier ? 'success' : 'error');
  }

  const hint = !stake && !color ? 'Выбери цвет и брейнрота для ставки' : !stake ? 'Выбери брейнрота для ставки' : !color ? 'Выбери цвет' : null;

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
          <button type="button" className="select" onClick={() => setPickerOpen(true)} disabled={rolling}>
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
          <FastToggle on={fast} onChange={setFast} disabled={rolling} />
        </div>

        <div className="dice__row" aria-label="Кубики">
          {faces.map((face, i) => (
            <DiceTile key={i} index={i} face={face} rolling={rollingIndex === i} match={!!face && face === betColor} />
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
              disabled={rolling}
              onClick={() => setColor(c.id)}
            >
              {color === c.id && <Icon name="check" size={20} />}
            </button>
          ))}
        </div>

        <button type="button" className="btn btn--primary btn--lg btn--block" disabled={!!hint || rolling} onClick={roll}>
          {rolling ? 'Крутим…' : outcome ? 'Бросить ещё раз' : 'Бросить'}
        </button>
        <p className="hint">{hint ?? (fast ? 'Быстрый режим' : `Ставка на ${COLOR_LABEL[color!].toLowerCase()}`)}</p>

        {stake && !rolling && !outcome && <PayoutPreview price={stake.price} />}

        <p className={cx('result-line', outcome && (outcome.multiplier ? 'is-win' : 'is-lose'))} role="status">
          {outcome ? describe(outcome) : ' '}
        </p>
      </div>

      <div className="dice__rules">
        <h2 className="section-title">Правила игры</h2>
        <ol className="rules">
          {DICE_RULES.map((r) => (
            <li
              key={r.matches}
              className={cx('rules__row', r.multiplier ? 'is-win' : 'is-lose', outcome?.matches === r.matches && 'is-current')}
            >
              <span className="rules__count">
                {r.matches}/{DICE_COUNT}
              </span>
              <span className="rules__text">{r.multiplier ? `выигрыш x${r.multiplier}` : 'проигрыш'}</span>
            </li>
          ))}
        </ol>
        <p className="hint hint--left">
          Кубики крутятся по очереди. Выигрыш выдаётся брейнротом ближайшей цены, остаток — монетами.
        </p>
      </div>

      <InventoryPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={(i) => setStakeUid(i.uid)} selectedUid={stakeUid} />
    </section>
  );
}

function describe(o: Outcome): string {
  if (!o.payout) return `Совпадений: ${o.matches} — проигрыш`;
  const parts = [o.payout.brainrot?.name, o.payout.coins ? `${formatCoins(o.payout.coins)} B` : null].filter(Boolean);
  return `x${o.multiplier}! Получено: ${parts.join(' + ')}`;
}

function PayoutPreview({ price }: { price: number }) {
  return (
    <ul className="preview">
      {[2, 3].map((m) => {
        const p = payoutFor(price * m);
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

function DiceTile({ face, rolling, match, index }: { face: DiceColorId | null; rolling: boolean; match: boolean; index: number }) {
  const [spinFace, setSpinFace] = useState<DiceColorId>('red');

  useEffect(() => {
    if (!rolling) return;
    const id = setInterval(() => {
      setSpinFace(DICE_COLORS[Math.floor(Math.random() * DICE_COLORS.length)]!.id);
    }, 70);
    return () => clearInterval(id);
  }, [rolling]);

  const shown = rolling ? spinFace : face;
  const label = `Кубик ${index + 1}: ${face ? COLOR_LABEL[face] : rolling ? 'крутится' : 'пусто'}`;

  return (
    <div
      className={cx('die', rolling && 'is-rolling', face && !rolling && 'is-landed', match && 'is-match')}
      style={shown ? ({ '--die': `var(--dice-${shown})` } as CSSProperties) : undefined}
      role="img"
      aria-label={label}
    >
      <span className="die__face">
        <span className="die__dot" />
      </span>
    </div>
  );
}
