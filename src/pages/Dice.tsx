import { useEffect, useRef, useState } from 'react';
import { DemoTag } from '../components/DemoTag';
import { Glyph } from '../components/Glyph';
import { BetSlot } from '../components/goo/BetSlot';
import { Dock } from '../components/goo/Dock';
import { Krash } from '../components/goo/Krash';
import { SectionHead } from '../components/goo/SectionHead';
import { InventoryGrid } from '../components/InventoryGrid';
import { InventoryPicker } from '../components/InventoryPicker';
import { FastToggle } from '../components/Toggle';
import { errorMessage } from '../api/client';
import { act, holdMe, setMe, useCatalog, useMe, type Me } from '../api/queries';
import type { Brainrot } from '../../shared/types';
import { DICE_COLORS, DICE_COUNT, DICE_RULES, type DiceColorId } from '../../shared/dice';
import { cx, formatCoins, sleep } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import '../styles/goo/gm.css';
import '../styles/goo/dice.css';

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
  const [locked, setLocked] = useState<{ brainrot: Brainrot; color: DiceColorId; demo: boolean } | null>(null);
  const [outcome, setOutcome] = useState<DiceResponse | null>(null);
  const [pending, setPending] = useState(false);
  /** Was the last thrown stake a demo one (for the result's mark). */
  const [lastDemo, setLastDemo] = useState(false);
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
    setLocked({ brainrot, color, demo: stakeItem.demo });
    setLastDemo(stakeItem.demo);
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

  const usable = me.inventory.some((i) => !i.withdrawalId && catalog.byId.has(i.brainrotId));
  const landed = faces.filter((f) => f !== null && f === betColor).length;
  const prize = outcome?.payout?.brainrotId ? catalog.byId.get(outcome.payout.brainrotId) ?? null : null;
  const hint = !color ? 'Выбери цвет' : rolling ? `Ждём: ${COLOR_LABEL[betColor!].toLowerCase()}` : stake ? `Ставка на ${COLOR_LABEL[color].toLowerCase()}` : 'Теперь выбери ставку';
  const mood = outcome ? (outcome.multiplier ? 'win' : 'sad') : rolling ? 'wow' : 'sly';

  function pickStake(id: number) {
    if (busy) return;
    setStakeUid(id);
    clearResult();
  }

  function describe(o: DiceResponse): string {
    if (!o.payout) return `Совпало ${o.matches} из ${DICE_COUNT} — ставка сгорела`;
    // The same brainrot ×2 / ×3 (older answers paid another brainrot + coins).
    const count = o.payout.count ?? 1;
    return [prize ? `${prize.name}${count > 1 ? ` ×${count}` : ''}` : null, o.payout.coins ? `${formatCoins(o.payout.coins)} B` : null].filter(Boolean).join(' + ');
  }

  return (
    <section className="bd" aria-labelledby="dice-title">
      <div className="bd-main">
        <div className="bd-booth">
          <div className="bd-roof">
            <img src="/goo/games1/awning.svg" alt="" />
            <h1 id="dice-title">Дайсы</h1>
          </div>
          <div className="bd-room">
            <span className="bd-post" /><span className="bd-post bd-post--r" />
            <Krash pose="peek" mood={mood} className="bd-krash" />
            <ol className="bd-table" aria-label="Что даёт сколько кубиков твоего цвета">
              {DICE_RULES.map((r) => (
                <li key={r.matches} className={cx(r.multiplier > 0 && 'is-win', outcome?.matches === r.matches && 'is-now')}>
                  <span>{r.matches}</span>
                  <b>{r.multiplier ? `x${r.multiplier}` : 'мимо'}</b>
                </li>
              ))}
            </ol>
          </div>
          <div className="bd-cloth" aria-label="Кубики">
            {faces.map((face, i) => (
              <Cube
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
          <div className="bd-front">
            <div className="bd-colors" role="radiogroup" aria-label="Цвет ставки">
              {DICE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={color === c.id}
                  aria-label={c.label}
                  className="bd-color"
                  data-tone={TONE[c.id]}
                  disabled={busy}
                  onClick={() => {
                    sfx.tap();
                    setColor(c.id);
                    clearResult();
                  }}
                >
                  <Sym id={c.id} />
                </button>
              ))}
            </div>
            <div className="bd-sign" role="status">
              {outcome ? (
                <div className="gm-slip__card bd-slip" data-tone={outcome.multiplier ? 'lime' : 'red'}>
                  <Krash pose="face" mood={mood === 'win' ? 'win' : 'sad'} className="gm-slip__krash" />
                  <span className="gm-slip__text">
                    <b>{outcome.multiplier ? `Выигрыш x${outcome.multiplier}!` : 'Мимо'}</b>
                    <small>{describe(outcome)}</small>
                  </span>
                  {prize && <img src={prize.image} alt="" />}
                  {lastDemo && <DemoTag />}
                </div>
              ) : (
                <p className="bd-hint">
                  <b>{hint}</b>
                  {rolling ? (
                    <span>Совпало: {landed}</span>
                  ) : stake ? (
                    <span data-private="stakes">x2 = {formatCoins(stake.price * 2)} B · x3 = {formatCoins(stake.price * 3)} B</span>
                  ) : (
                    <span>Приз — твой же брейнрот ×2 или ×3</span>
                  )}
                </p>
              )}
            </div>
          </div>
        </div>
        <p className="bd-fair"><Glyph name="shield" size={22} /> Кубик: любой цвет с шансом 1 из 6</p>
      </div>

      {/* The owner's sketch (2026-11-27): the inventory right under the dice — tap a brainrot to stake it. */}
      <div className="bd-inv">
        <SectionHead icon="bag" title="Твои брейнроты" />
        <InventoryGrid items={me.inventory} selectedUid={stakeUid} onPick={(i) => pickStake(i.id)} />
      </div>

      <Dock className="bd-dock">
        {usable || stake || frozen ? (
          <>
            <BetSlot className="bd-slot" items={stake ? [stake] : []} value={stake?.price ?? 0} demo={locked?.demo ?? stakeItem?.demo} note={rolling ? 'На кону' : undefined} onClick={() => setPickerOpen(true)} disabled={busy || frozen} />
            <FastToggle on={fast} onChange={setFast} disabled={busy} />
            {stake || frozen ? (
              <button type="button" className="btn btn--primary btn--lg gm-go bd-go" disabled={!ready || busy} onClick={roll}>
                {frozen ? 'Заморожен' : rolling ? 'Катятся…' : pending ? 'Секунду…' : !color ? 'Цвет?' : 'Бросить'}
              </button>
            ) : (
              <button type="button" className="btn btn--primary btn--lg gm-go bd-go" onClick={() => setPickerOpen(true)}>Выбрать</button>
            )}
          </>
        ) : (
          <a className="btn btn--primary btn--lg gm-go bd-wide" href="#/">Ставить нечего — к кейсам</a>
        )}
      </Dock>

      <InventoryPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={(i) => pickStake(i.id)} selectedUid={stakeUid} />
    </section>
  );
}

const TONE: Record<DiceColorId, string> = { red: 'red', orange: 'orange', yellow: 'sun', green: 'lime', blue: 'sky', purple: 'grape' };

/** Every colour has its own figure too: the dice read without telling the colours apart. */
const FIGURE: Record<DiceColorId, string> = {
  red: 'M20 33 C6 23 4 12 12 8 C16 6 19 9 20 12 C21 9 24 6 28 8 C36 12 34 23 20 33 Z',
  orange: 'M20 7 L34 32 H6 Z',
  yellow: 'M20 5 L24.500 14.500 L35 16 L27.500 23 L29.500 33.500 L20 28.500 L10.500 33.500 L12.500 23 L5 16 L15.500 14.500 Z',
  green: 'M20 18 C14 4 4 10 8 17 C2 20 8 30 15 24 C16 29 14 33 12 35 H24 C23 32 22 28 23 24 C31 30 38 21 32 17 C36 9 26 4 20 18 Z',
  blue: 'M20 5 C26 14 32 19 32 25 A12 11 0 0 1 8 25 C8 19 14 14 20 5 Z',
  purple: 'M20 5 L33 20 L20 35 L7 20 Z',
};
function Sym({ id }: { id: DiceColorId }) {
  return <svg className="bd-sym" viewBox="0 0 40 40" aria-hidden="true"><path d={FIGURE[id]} /></svg>;
}

/**
 * A cartoon cube: six colours, a figure on each side. A roll tumbles it several turns on the compositor and lands it with
 * the server's colour facing the player — the end pose IS the result. Before a throw it stands on its corner with «?».
 */
function Cube({ face, target, rolling, match, index, duration }: { face: DiceColorId | null; target: DiceColorId | null; rolling: boolean; match: boolean; index: number; duration: number }) {
  const cube = useRef<HTMLSpanElement>(null);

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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.transform = end;
      return;
    }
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

  const shown = rolling ? null : face;
  const label = `Кубик ${index + 1}: ${shown ? COLOR_LABEL[shown] : rolling ? 'крутится' : 'ждёт броска'}`;
  return (
    <div className={cx('bd-cube', rolling && 'is-rolling', !shown && !rolling && 'is-idle', shown && 'is-landed', match && 'is-match')} role="img" aria-label={label}>
      <span className="bd-cube__shade" />
      <span className="bd-cube__toss">
        <span className="bd-cube__tilt">
          <span className="bd-cube__body" ref={cube} style={{ transform: face ? FACE_POSE[face] : IDLE_POSE }}>
            {DICE_COLORS.map((c) => (
              <span key={c.id} className={`bd-side bd-side--${SIDE[c.id]}`} data-tone={TONE[c.id]}><i><Sym id={c.id} /></i></span>
            ))}
          </span>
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
