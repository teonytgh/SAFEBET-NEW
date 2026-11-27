import { openSheet } from '../store/ui';
import { GameHistory } from '../components/GameHistory';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { CrashStage, type CrashPhase } from '../components/CrashStage';
import { Icon } from '../components/Icon';
import { InventoryPicker } from '../components/InventoryPicker';
import { Switch } from '../components/Toggle';
import { ApiError, api, errorMessage } from '../api/client';
import { act, setMe, useCatalog, useMe, type Me } from '../api/queries';
import type { CrashResult } from '../../server/crash';
import type { crashRoundView } from '../../server/crashRound';
import { AUTO_MIN, CRASH_MAX, floor2, multiplierAt, parseAutoCashout } from '../../shared/crash';
import { payoutFor } from '../../shared/payout';
import { cx, formatCoins, formatMultiplier, sleep } from '../lib/format';
import { sfx, startEngine } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';

type View = Awaited<ReturnType<typeof crashRoundView>>;
type Bet = View['bets'][number];

interface Outcome {
  status: 'crashed' | 'cashed';
  crashPoint: number;
  cashedAt?: number;
  payout?: CrashResult['payout'];
}

/**
 * Crash as one shared round (2026-11-05): a 10-second countdown for bets, the flight everyone watches together, the
 * blast, and the next countdown. Bets of others are listed with their brainrot and cash-out; a bet placed while the
 * rocket flies goes to the next round. Rounds keep flying with nobody betting — the list then says so (no bots: every
 * bet shown is a real player's).
 */
export function Crash() {
  const me = useMe();
  const catalog = useCatalog();
  const [view, setView] = useState<View | null>(null);
  const [offset, setOffset] = useState(0);
  const [stakeUid, setStakeUid] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [autoOn, setAutoOn] = useState(true);
  const [autoText, setAutoText] = useState('2.00');
  const [autoError, setAutoError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [busy, setBusy] = useState(false);
  const engine = useRef<ReturnType<typeof startEngine> | null>(null);
  const watching = useRef<number | null>(null);

  // The shared round: long-poll — the server answers at the next phase change or every 3 s.
  useEffect(() => {
    let alive = true;
    void (async () => {
      let wait = false;
      let fails = 0;
      while (alive) {
        if (document.hidden) {
          await sleep(1000);
          continue;
        }
        try {
          const t0 = Date.now();
          const v = await api<View>(`/api/crash/round${wait ? '?wait=1' : ''}`);
          if (!alive) return;
          setOffset(v.serverNow - (t0 + Date.now()) / 2);
          setView(v);
          wait = true;
          fails = 0;
        } catch {
          await sleep(Math.min(8000, 1000 * ++fails));
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Phase sounds: the engine while flying, the blast at the crash.
  const phase: CrashPhase = view?.phase ?? 'betting';
  const lastPhase = useRef<CrashPhase | null>(null);
  useEffect(() => {
    if (lastPhase.current === phase) return;
    const was = lastPhase.current;
    lastPhase.current = phase;
    if (phase === 'flying') {
      engine.current?.stop();
      engine.current = startEngine();
    } else {
      engine.current?.stop();
      engine.current = null;
      if (phase === 'crashed' && was === 'flying') sfx.boom();
    }
  }, [phase]);
  useEffect(() => () => engine.current?.stop(), []);

  const finish = useCallback((r: { result: CrashResult; me: Me }) => {
    if (r.result.status === 'flying') return;
    watching.current = null;
    const res = r.result as CrashResult & { status: 'crashed' | 'cashed' };
    setOutcome({ status: res.status, crashPoint: res.crashPoint!, cashedAt: res.cashedAt, payout: res.payout });
    setMe(r.me);
    if (res.status === 'cashed') {
      sfx.cashout();
      haptic('success');
    } else haptic('error');
  }, []);

  // My bet (if any) is settled by its own long-poll, as before.
  const mine = me.crash;
  useEffect(() => {
    if (!mine || watching.current === mine.roundId) return;
    const id = mine.roundId;
    watching.current = id;
    setOutcome(null);
    void (async () => {
      let fails = 0;
      while (watching.current === id) {
        try {
          const r = await act<CrashResult>('/api/crash/wait', { roundId: id });
          fails = 0;
          if (r.result.status !== 'flying') {
            finish(r);
            return;
          }
        } catch (e) {
          if (e instanceof ApiError && e.status >= 400 && e.status < 500) {
            watching.current = null;
            return;
          }
          if (++fails > 5) return;
          await sleep(1000);
        }
      }
    })();
  }, [mine, finish]);
  useEffect(() => () => void (watching.current = null), []);

  const frozen = !!me.user.frozen;
  const stakeItem = me.inventory.find((i) => i.id === stakeUid) ?? null;
  const stake = stakeItem ? catalog.byId.get(stakeItem.brainrotId) ?? null : null;
  const auto = autoOn ? parseAutoCashout(autoText) : null;
  const now = Date.now() + offset;
  const myStart = mine ? mine.startedAt : null;
  const myWaiting = myStart !== null && now < myStart;
  const myFlying = myStart !== null && now >= myStart;
  const nextRound = view ? phase !== 'betting' : false;

  async function place() {
    if (busy || !stakeItem) return;
    if (autoOn && auto === null) {
      setAutoError(`Множитель от ${AUTO_MIN} до ${CRASH_MAX}`);
      return;
    }
    setBusy(true);
    try {
      const r = await act<{ roundId: number; round: number }>('/api/crash/start', { itemId: stakeItem.id, auto });
      setMe(r.me);
      setStakeUid(null);
      haptic('tap');
      sfx.whoosh();
      toast(nextRound ? 'Ставка на следующий раунд принята' : 'Ставка принята — ждём старта', 'success');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    if (!mine || busy) return;
    setBusy(true);
    try {
      const r = await act<{ ok: boolean }>('/api/crash/cancel', { roundId: mine.roundId });
      watching.current = null;
      setMe(r.me);
      toast('Ставка отменена — брейнрот вернулся', 'success');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function cashOut() {
    if (!mine || busy) return;
    setBusy(true);
    try {
      finish(await act<CrashResult>('/api/crash/cashout', { roundId: mine.roundId }));
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  function describe(o: Outcome): string {
    if (o.status === 'crashed') return `Ракета взорвалась на ${formatMultiplier(o.crashPoint)} — ставка сгорела`;
    const name = o.payout?.brainrotId ? catalog.byId.get(o.payout.brainrotId)?.name : null;
    const parts = [name, o.payout?.coins ? `${formatCoins(o.payout.coins)} B` : null].filter(Boolean);
    return `Забрал на ${formatMultiplier(o.cashedAt!)}${parts.length ? `: ${parts.join(' + ')}` : ''}`;
  }

  const preview = stake && auto ? payoutFor(stake.price * auto, catalog.targets) : null;
  const flightStart = (view?.flightStart ?? Date.now() + 10_000) - offset;

  return (
    <section className="game crash" aria-labelledby="crash-title">
      <div className="crash__head">
        <h1 id="crash-title" className="page-title">
          Краш
        </h1>
        <span className="badge badge--outline">Раунд #{view?.k ?? '…'} · шанс x2 ≈ 48%</span>
      </div>

      <CrashStage phase={phase} flightStart={flightStart} crashPoint={view?.crashPoint ?? null} onFrame={(m) => engine.current?.set(m)} />

      <div className="history" aria-label="Последние раунды">
        {(view?.history ?? []).length === 0 ? (
          <span className="history__empty">Здесь появятся множители прошлых раундов</span>
        ) : (
          view!.history.map((m, i) => (
            <span key={i} className={cx('history__chip', m >= 2 ? 'is-high' : 'is-low')}>
              {formatMultiplier(m)}
            </span>
          ))
        )}
      </div>

      <p className={cx('result-line', outcome && (outcome.status === 'cashed' ? 'is-win' : 'is-lose'))} role="status">
        {outcome ? describe(outcome) : ' '}
      </p>

      <div className="bet-panel">
        {mine ? (
          <div className="crash-mybet">
            <BrainrotThumb brainrot={catalog.byId.get(mine.brainrotId)!} size={40} />
            <span>
              <b>Твоя ставка</b>
              <small>
                {myWaiting ? 'ждёт старта' : 'в полёте'}
                {mine.auto ? ` · авто ${formatMultiplier(mine.auto)}` : ''}
              </small>
            </span>
            {myWaiting ? (
              <button type="button" className="btn btn--ghost" onClick={cancel} disabled={busy}>
                Отменить
              </button>
            ) : (
              <CashButton start={myStart!} offset={offset} auto={mine.auto} onClick={cashOut} disabled={busy || !myFlying} />
            )}
          </div>
        ) : (
          <>
            <button type="button" className="select select--wide" onClick={() => setPickerOpen(true)}>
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
              <Switch on={autoOn} onChange={setAutoOn} label="Авто-вывод" />
              <label className="auto__label" htmlFor="auto-cashout">
                Авто-вывод на
              </label>
              <span className={cx('auto__control', autoError && 'has-error')}>
                <input
                  id="auto-cashout"
                  inputMode="decimal"
                  autoComplete="off"
                  value={autoText}
                  disabled={!autoOn}
                  aria-invalid={!!autoError}
                  onChange={(e) => {
                    setAutoText(e.target.value.replace(/[^\d.,]/g, '').slice(0, 6));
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
            {autoError && <p className="field__error">{autoError}</p>}
            {preview && (
              <p className="hint hint--left">
                При {formatMultiplier(auto!)} получишь: <b>{preview.brainrot?.name ?? 'монеты'}</b>
                {preview.coins > 0 && (
                  <>
                    {' '}+ <Coin size={12} /> {formatCoins(preview.coins)}
                  </>
                )}
              </p>
            )}
            <button type="button" className="btn btn--primary btn--lg btn--block" disabled={!stakeItem || busy || frozen || !view} onClick={place}>
              <Icon name="rocket" size={20} /> {nextRound ? 'На следующий раунд' : 'Поставить'}
            </button>
            {(frozen || !stakeItem) && <p className="hint">{frozen ? 'Аккаунт заморожен — играть нельзя' : 'Выбери брейнрота для ставки'}</p>}
          </>
        )}
      </div>

      <BetList title={`Ставки раунда #${view?.k ?? ''}`} bets={view?.bets ?? []} empty="В этом раунде никто не поставил — ракета летит вхолостую" />
      {(view?.next.length ?? 0) > 0 && <BetList title="На следующий раунд" bets={view!.next} empty="" />}

      <div className="game-foot">
        <button type="button" className="menu__chip" onClick={() => openSheet('fair')}>
          <Icon name="shield" size={16} /> Честная игра
        </button>
      </div>
      <GameHistory game="crash" title="История игр" />

      <InventoryPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={(i) => setStakeUid(i.id)} selectedUid={stakeUid} />
    </section>
  );
}

/** «Забрать xN» with the live multiplier — its own little loop, so the page doesn't re-render per frame. */
function CashButton({ start, offset, auto, onClick, disabled }: { start: number; offset: number; auto: number | null; onClick: () => void; disabled: boolean }) {
  const text = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    let last = '';
    const loop = () => {
      let m = multiplierAt(Date.now() + offset - start);
      if (auto !== null) m = Math.min(m, auto);
      const s = formatMultiplier(floor2(Math.min(m, CRASH_MAX)));
      if (s !== last && text.current) text.current.textContent = last = s;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [start, offset, auto]);
  return (
    <button type="button" className="btn btn--green" onClick={onClick} disabled={disabled}>
      Забрать <span ref={text}>x1.00</span>
    </button>
  );
}

function BetList({ title, bets, empty }: { title: string; bets: Bet[]; empty: string }) {
  const catalog = useCatalog();
  return (
    <section className="crash-bets" aria-label={title}>
      <h2 className="section-title">
        {title} <small>· {bets.length}</small>
      </h2>
      {bets.length === 0 ? (
        <p className="hint">{empty}</p>
      ) : (
        <ul>
          {bets.map((b) => {
            const br = catalog.byId.get(b.brainrotId);
            return (
              <li key={b.id} className={cx('crash-bet', b.me && 'is-me', b.cashedAt !== null && 'is-cashed', b.lost && 'is-lost')}>
                <Avatar user={{ name: b.name, photoUrl: b.photo }} size={28} />
                <span className="crash-bet__name">{b.me ? 'Ты' : b.name}</span>
                {br && (
                  <img src={br.image} alt="" className="crash-bet__img" />
                )}
                <span className="crash-bet__stake">
                  <Coin size={12} /> {formatCoins(b.stake)}
                </span>
                <b className="crash-bet__res">{b.cashedAt !== null ? formatMultiplier(b.cashedAt) : b.lost ? '💥' : '…'}</b>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
