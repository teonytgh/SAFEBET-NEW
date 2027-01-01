import { openSheet } from '../store/ui';
import { GameHistory } from '../components/GameHistory';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { DemoTag } from '../components/DemoTag';
import { Glyph } from '../components/Glyph';
import { BetSlot } from '../components/goo/BetSlot';
import { Dock } from '../components/goo/Dock';
import { Krash } from '../components/goo/Krash';
import { SectionHead } from '../components/goo/SectionHead';
import { Coin } from '../components/Coin';
import { CrashStage, type CrashPhase } from '../components/CrashStage';
import { InventoryPicker } from '../components/InventoryPicker';
import { Switch } from '../components/Toggle';
import { ApiError, api, errorMessage } from '../api/client';
import { act, setMe, useCatalog, useMe, type Me } from '../api/queries';
import type { CrashResult } from '../../server/crash';
import type { crashRoundView } from '../../server/crashRound';
import { AUTO_MIN, CRASH_MAX, floor2, multiplierAt, parseAutoCashout } from '../../shared/crash';
import { payoutFor } from '../../shared/payout';
import { cx, formatCoins, sleep } from '../lib/format';
import { sfx, startEngine } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import '../styles/goo/gm.css';
import '../styles/goo/crash.css';

const mult = (v: number) => `x${v.toFixed(2)}`;
/** How loud a multiplier is coloured: the same steps as the stage's digits. */
const heat = (v: number) => (v >= 10 ? 'sun' : v >= 2 ? 'lime' : v >= 1.5 ? 'sky' : 'stone');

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
  /** Was my last bet a demo one (the running round doesn't say). */
  const [demoBet, setDemoBet] = useState(false);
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
      // The last round's slip leaves with the next lift-off.
      if (was === 'betting') setOutcome(null);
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
      setDemoBet(stakeItem.demo);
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

  // The server settles my bet at the start of the next poll; the button must wake up at the lift-off itself.
  const [, wake] = useState(0);
  useEffect(() => {
    if (myStart === null) return;
    const wait = myStart - (Date.now() + offset);
    if (wait <= 0) return;
    const t = setTimeout(() => wake((n) => n + 1), wait + 30);
    return () => clearTimeout(t);
  }, [myStart, offset]);

  const usable = me.inventory.some((i) => !i.withdrawalId && catalog.byId.has(i.brainrotId));
  const won = outcome?.status === 'cashed' ? outcome : null;
  const wonItem = won?.payout?.brainrotId ? catalog.byId.get(won.payout.brainrotId) ?? null : null;
  const mineItem = mine ? catalog.byId.get(mine.brainrotId) ?? null : null;
  const preview = stake && auto ? payoutFor(stake.price * auto, catalog.targets) : null;
  const flightStart = (view?.flightStart ?? Date.now() + 10_000) - offset;

  return (
    <section className="cr" aria-labelledby="crash-title">
      <div className="cr-main">
        <CrashStage
          phase={phase}
          flightStart={flightStart}
          crashPoint={view?.crashPoint ?? null}
          onFrame={(m) => engine.current?.set(m)}
          auto={mine ? mine.auto : null}
          cheer={!!won}
        >
          <h1 id="crash-title" className="cr-title">Краш</h1>
          <span className="cr-round">Раунд #{view?.k ?? '…'}<small>шанс x2 ≈ 48%</small></span>
        </CrashStage>
        <div className="gm-slip" role="status">
          {outcome && (
            <div className="gm-slip__card" data-tone={won ? 'lime' : 'red'} key={`${outcome.status}${outcome.cashedAt ?? outcome.crashPoint}`}>
              <Krash pose="face" mood={won ? 'win' : 'sad'} className="gm-slip__krash" />
              {won ? (
                <>
                  <span className="gm-slip__text">
                    <b>Забрал {mult(won.cashedAt!)}</b>
                    <small>{[wonItem?.name, won.payout?.coins ? `${formatCoins(won.payout.coins)} B` : null].filter(Boolean).join(' + ')}</small>
                  </span>
                  {wonItem && <img src={wonItem.image} alt="" />}
                </>
              ) : (
                <span className="gm-slip__text">
                  <b>Бабах на {mult(outcome.crashPoint)}</b>
                  <small>Ставка сгорела</small>
                </span>
              )}
              {demoBet && <DemoTag />}
            </div>
          )}
        </div>

        <div className="gm-hist" aria-label="Последние раунды">
          {(view?.history ?? []).length === 0 ? (
            <span className="gm-hist__empty">Здесь появятся множители прошлых раундов</span>
          ) : (
            view!.history.map((m, i) => <span key={`${view!.k}-${i}`} className="gm-flag" data-tone={heat(m)}>{mult(m)}</span>)
          )}
        </div>

        {preview && !mine && (
          <p className="cr-prev">
            {preview.brainrot && <img src={preview.brainrot.image} alt="" />}
            <span>
              При {mult(auto!)} получишь <b>{preview.brainrot?.name ?? 'монеты'}</b>
              {preview.coins > 0 && <> + <Coin size={13} /> {formatCoins(preview.coins)}</>}
            </span>
          </p>
        )}
      </div>

      <div className="cr-side">
        <BetList title="Пассажиры" bets={view?.bets ?? []} empty="В этом раунде никто не поставил — Крашик летит один" />
        {(view?.next.length ?? 0) > 0 && <BetList title="Следующий рейс" bets={view!.next} empty="" />}
        <button type="button" className="gm-fair" onClick={() => openSheet('fair')}>
          <Glyph name="shield" size={30} />
          <span><b>Честная игра</b><small>Точка взрыва выбрана до старта</small></span>
          <Glyph name="chevron" size={15} />
        </button>
        <GameHistory game="crash" title="История игр" />
      </div>

      <Dock className="cr-dock">
        {mine ? (
          <>
            <BetSlot className="cr-dock__slot" items={mineItem ? [mineItem] : []} value={mine.stakeValue} demo={demoBet} note={myWaiting ? 'Ждёт старта' : 'В полёте'} />
            <span className="cr-auto cr-auto--set">
              <small>Авто-вывод</small>
              <b>{mine.auto ? mult(mine.auto) : 'нет'}</b>
            </span>
            {myWaiting ? (
              <button type="button" className="btn btn--lg btn--ghost cr-go" onClick={cancel} disabled={busy}>Отменить ставку</button>
            ) : (
              <CashButton start={myStart!} offset={offset} auto={mine.auto} stake={mine.stakeValue} onClick={cashOut} disabled={busy || !myFlying || phase === 'crashed'} />
            )}
          </>
        ) : usable || frozen ? (
          <>
            <BetSlot className="cr-dock__slot" items={stake ? [stake] : []} value={stake?.price ?? 0} demo={stakeItem?.demo} onClick={() => setPickerOpen(true)} disabled={frozen} />
            <div className={cx('cr-auto', !autoOn && 'is-off', autoError && 'has-error')}>
              <label htmlFor="auto-cashout">Авто</label>
              <span className="cr-auto__x">
                x
                <input
                  id="auto-cashout"
                  inputMode="decimal"
                  autoComplete="off"
                  aria-label="Авто-вывод на множителе"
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
              </span>
              <Switch on={autoOn} onChange={setAutoOn} label="Авто-вывод" />
            </div>
            {autoError && autoOn && <p className="cr-err" role="alert">{autoError}</p>}
            {stake || frozen ? (
              <button type="button" className="btn btn--primary btn--lg cr-go" disabled={!stakeItem || busy || frozen || !view} onClick={place}>
                {frozen ? 'Аккаунт заморожен' : nextRound ? 'На следующий рейс' : 'Полетели!'}
              </button>
            ) : (
              <button type="button" className="btn btn--primary btn--lg cr-go" onClick={() => setPickerOpen(true)}>Выбрать брейнрота</button>
            )}
          </>
        ) : (
          <a className="btn btn--primary btn--lg cr-go" href="#/">Ставить нечего — к кейсам</a>
        )}
      </Dock>

      <InventoryPicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={(i) => setStakeUid(i.id)} selectedUid={stakeUid} />
    </section>
  );
}

/** «Забрать x1.85» counting with the flight: the text goes straight to the DOM. */
function CashButton({ start, offset, auto, stake, onClick, disabled }: { start: number; offset: number; auto: number | null; stake: number; onClick: () => void; disabled: boolean }) {
  const text = useRef<HTMLSpanElement>(null);
  const sum = useRef<HTMLElement>(null);
  useEffect(() => {
    let frame = 0;
    let last = '';
    const loop = () => {
      const m = floor2(Math.min(auto ?? CRASH_MAX, multiplierAt(Date.now() + offset - start)));
      const t = mult(m);
      if (t !== last) {
        last = t;
        if (text.current) text.current.textContent = t;
        if (sum.current) sum.current.textContent = `≈ ${formatCoins(floor2(stake * m))} B`;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [start, offset, auto, stake]);
  return (
    <button type="button" className="btn btn--gold btn--lg cr-go cr-cash" onClick={onClick} disabled={disabled}>
      <span>Забрать <span ref={text}>x1.00</span></span>
      <small ref={sum} data-private="stakes" />
    </button>
  );
}

function BetList({ title, bets, empty }: { title: string; bets: Bet[]; empty: string }) {
  const catalog = useCatalog();
  return (
    <section className="cr-bets" aria-label={title}>
      <SectionHead icon="ticket" title={title} count={bets.length || undefined} />
      {bets.length === 0 ? (
        <div className="cr-bets__none">
          <Krash pose="peek" mood="sly" />
          <p>{empty}</p>
        </div>
      ) : (
        <ul>
          {bets.map((b) => {
            const br = catalog.byId.get(b.brainrotId);
            return (
              <li key={b.id} className={cx('cr-tick', b.me && 'is-me', b.cashedAt !== null && 'is-cashed', b.lost && 'is-lost')}>
                <span className="cr-tick__art">{br && <img src={br.image} alt="" loading="lazy" decoding="async" />}</span>
                <span className="cr-tick__who">
                  <b><Avatar user={{ name: b.name, photoUrl: b.photo }} size={20} /> <span>{b.me ? 'Ты' : b.name}</span></b>
                  <small data-private={b.me ? 'stakes' : undefined}><Coin size={12} /> {formatCoins(b.stake)}</small>
                </span>
                <em>{b.cashedAt !== null ? mult(b.cashedAt) : b.lost ? 'бум' : '…'}</em>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
