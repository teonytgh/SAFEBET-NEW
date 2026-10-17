import { useCallback, useEffect, useRef, useState } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { CrashStage, type CrashPhase } from '../components/CrashStage';
import { Icon } from '../components/Icon';
import { InventoryPicker } from '../components/InventoryPicker';
import { Switch } from '../components/Toggle';
import { getBrainrot, type Brainrot } from '../data/brainrots';
import { AUTO_MIN, CRASH_MAX, floor2, generateCrashPoint, multiplierAt, parseAutoCashout } from '../lib/crash';
import { cx, formatCoins, formatMultiplier } from '../lib/format';
import { payoutFor, type Payout } from '../lib/payout';
import { haptic } from '../lib/telegram';
import { abandonCrash, finishCrash, getGame, ownsVisible, startCrash, useGame } from '../store/game';

interface Round {
  crashPoint: number;
  auto: number | null;
  startedAt: number;
  brainrot: Brainrot;
}

interface Outcome {
  payout: Payout | null;
  at: number | null;
  crashPoint: number;
}

export function Crash() {
  const state = useGame();
  const [stakeUid, setStakeUid] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [autoOn, setAutoOn] = useState(true);
  const [autoText, setAutoText] = useState('2.00');
  const [autoError, setAutoError] = useState<string | null>(null);
  const [phase, setPhase] = useState<CrashPhase>('idle');
  const [multiplier, setMultiplier] = useState(1);
  const [round, setRound] = useState<Round | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const roundRef = useRef<Round | null>(null);

  useEffect(
    () => () => {
      if (getGame().activeCrash) abandonCrash();
    },
    [],
  );

  const flying = phase === 'flying';
  const stakeItem = ownsVisible(state, stakeUid) ? (state.inventory.find((i) => i.uid === stakeUid) ?? null) : null;
  const stake = flying && round ? round.brainrot : stakeItem ? getBrainrot(stakeItem.brainrotId) : null;
  const auto = autoOn ? parseAutoCashout(autoText) : null;

  const end = useCallback((cashoutAt: number | null) => {
    const r = roundRef.current;
    if (!r) return;
    roundRef.current = null;
    const payout = finishCrash(cashoutAt);
    setMultiplier(cashoutAt ?? r.crashPoint);
    setPhase(cashoutAt !== null ? 'cashed' : 'crashed');
    setOutcome({ payout, at: cashoutAt, crashPoint: r.crashPoint });
    haptic(cashoutAt !== null ? 'success' : 'error');
  }, []);

  useEffect(() => {
    if (phase !== 'flying' || !round) return;
    let frame = 0;
    const tick = () => {
      const m = multiplierAt(performance.now() - round.startedAt);
      if (round.auto !== null && round.auto <= round.crashPoint && m >= round.auto) {
        end(round.auto);
        return;
      }
      if (m >= round.crashPoint) {
        end(null);
        return;
      }
      setMultiplier(m);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, round, end]);

  function launch() {
    if (flying || !stakeItem) return;
    if (autoOn && auto === null) {
      setAutoError(`Множитель от ${AUTO_MIN} до ${CRASH_MAX}`);
      return;
    }
    const crashPoint = generateCrashPoint();
    if (!startCrash(stakeItem.uid, crashPoint, auto)) return;
    const r: Round = { crashPoint, auto, startedAt: performance.now(), brainrot: getBrainrot(stakeItem.brainrotId) };
    roundRef.current = r;
    haptic('tap');
    setRound(r);
    setStakeUid(null);
    setOutcome(null);
    setMultiplier(1);
    setPhase('flying');
  }

  function cashOut() {
    const r = roundRef.current;
    if (!r) return;
    const m = floor2(multiplierAt(performance.now() - r.startedAt));
    end(m < r.crashPoint ? m : null);
  }

  const preview = stake && auto ? payoutFor(stake.price * auto) : null;

  return (
    <section className="game crash" aria-labelledby="crash-title">
      <div className="crash__head">
        <h1 id="crash-title" className="page-title">
          Краш
        </h1>
        <span className="badge badge--outline">Шанс x2 ≈ 48%</span>
      </div>

      <CrashStage phase={phase} multiplier={multiplier} />

      <div className="history" aria-label="Последние раунды">
        {state.crashHistory.length === 0 ? (
          <span className="history__empty">Здесь появятся множители прошлых раундов</span>
        ) : (
          state.crashHistory.map((m, i) => (
            <span key={i} className={cx('history__chip', m >= 2 ? 'is-high' : 'is-low')}>
              {formatMultiplier(m)}
            </span>
          ))
        )}
      </div>

      <p className={cx('result-line', outcome && (outcome.at !== null ? 'is-win' : 'is-lose'))} role="status">
        {outcome ? describe(outcome) : ' '}
      </p>

      <div className="bet-panel">
        <button type="button" className="select select--wide" onClick={() => setPickerOpen(true)} disabled={flying}>
          {stake ? (
            <>
              <BrainrotThumb brainrot={stake} size={34} />
              <span className="select__text">{stake.name}</span>
              <span className="select__price">
                <Coin size={13} /> {formatCoins(stake.price)}
              </span>
            </>
          ) : (
            <span className="select__text">Выбери брейнрота</span>
          )}
          <Icon name="chevronDown" size={18} />
        </button>

        <div className={cx('auto', !autoOn && 'is-off')}>
          <Switch on={autoOn} onChange={setAutoOn} label="Авто-вывод" disabled={flying} />
          <label className="auto__label" htmlFor="auto-cashout">
            Авто-вывод на
          </label>
          <span className={cx('auto__control', autoError && 'has-error')}>
            <input
              id="auto-cashout"
              inputMode="decimal"
              autoComplete="off"
              value={autoText}
              disabled={!autoOn || flying}
              aria-invalid={!!autoError}
              aria-describedby={autoError ? 'auto-error' : undefined}
              onChange={(e) => {
                setAutoText(e.target.value.replace(/[^\d.,]/g, '').slice(0, 7));
                setAutoError(null);
              }}
              onBlur={() => {
                const v = parseAutoCashout(autoText);
                if (v === null) setAutoError(`Множитель от ${AUTO_MIN} до ${CRASH_MAX}`);
                else setAutoText(v.toFixed(2));
              }}
            />
            <span aria-hidden="true">x</span>
          </span>
        </div>
        {autoError && (
          <p id="auto-error" className="field__error">
            {autoError}
          </p>
        )}

        {preview && !flying && (
          <p className="hint hint--left">
            При {formatMultiplier(auto!)} получишь: <b>{preview.brainrot?.name ?? 'монеты'}</b>
            {preview.coins > 0 && (
              <>
                {' '}+ <Coin size={12} /> {formatCoins(preview.coins)}
              </>
            )}
          </p>
        )}

        {flying ? (
          <button type="button" className="btn btn--green btn--lg btn--block" onClick={cashOut}>
            Забрать {formatMultiplier(floor2(multiplier))}
          </button>
        ) : (
          <button type="button" className="btn btn--primary btn--lg btn--block" disabled={!stakeItem} onClick={launch}>
            <Icon name="rocket" size={20} /> Запуск
          </button>
        )}
        {!flying && !stakeItem && <p className="hint">Выбери брейнрота для ставки</p>}
      </div>

      <InventoryPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={(i) => setStakeUid(i.uid)} selectedUid={stakeUid} />
    </section>
  );
}

function describe(o: Outcome): string {
  if (o.at === null || !o.payout) return `Ракета взорвалась на ${formatMultiplier(o.crashPoint)} — ставка сгорела`;
  const parts = [o.payout.brainrot?.name, o.payout.coins ? `${formatCoins(o.payout.coins)} B` : null].filter(Boolean);
  return `Забрал на ${formatMultiplier(o.at)}: ${parts.join(' + ')}`;
}
