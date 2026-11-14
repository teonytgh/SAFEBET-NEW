import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Burst } from '../components/Fx';
import { Icon } from '../components/Icon';
import type { InventoryItem } from '../components/InventoryGrid';
import { StakeSheet } from '../components/StakeSheet';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe, type Me } from '../api/queries';
import { floor2, round2 } from '../../shared/money';
import { payoutFor } from '../../shared/payout';
import {
  LIFT_FLOORS,
  LIFT_FLOOR_MS,
  LIFT_PAUSE_MS,
  LIFT_STEP,
  MAX_LIFT_ITEMS,
  liftBreakAt,
  liftFailFloor,
  liftFloorAt,
  liftMaxFloor,
  liftMessage,
  liftMultiplier,
  type LiftPush,
  type LiftState,
} from '../../shared/lift';
import { cx, formatCoins } from '../lib/format';
import { sha256Hex } from '../lib/halloween';
import { liveSocketOpen } from '../lib/socketState';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import { MIXED_DEMO, mixesDemo } from '../lib/demo';
import '../styles/games3.css';

const STATE_KEY = ['lift'] as const;
const mult = (x: number) => `x${x.toFixed(2)}`;
const AUTO = [null, 2, 3, 5, 10, 15] as const;
const STEP_PCT = Math.round(LIFT_STEP * 100);
/** Floor marks drawn on the shaft. */
const MARKS = [1, 3, 5, 8, 10, 15, 20, 25];

/**
 * «Лифт» (2026-11-14): one lift for everybody. 10 s to stake, then it rides up — a floor every 1.6 s, the multiplier
 * grows — and «Выйти» takes the floor's prize; somewhere above it breaks. The break comes over the live socket at its
 * moment (no polling); without a socket the page asks the server every 2.5 s while it rides.
 */
export function Lift() {
  const me = useMe();
  const catalog = useCatalog();
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<LiftState>('/api/lift'), staleTime: 2000 });
  const [picked, setPicked] = useState<number[]>([]);
  const [auto, setAuto] = useState<number | null>(null);
  const [sheet, setSheet] = useState(false);
  const [pending, setPending] = useState<'bet' | 'out' | null>(null);
  const [exit, setExit] = useState<{ roundId: number; floor: number; value: number } | null>(null);
  const [outs, setOuts] = useState<{ roundId: number; name: string; floor: number; multiplier: number }[]>([]);
  const [broke, setBroke] = useState<{ roundId: number; failFloor: number; breakAt: number; seed: string } | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);
  const [now, setNow] = useState(Date.now());
  const offset = useRef(0);
  const lastFloor = useRef(0);

  const data = state.data;
  const round = data?.round;
  useEffect(() => {
    if (data) offset.current = data.serverNow - Date.now();
  }, [data]);
  // A round the server already knows broke (the page opened late).
  useEffect(() => {
    if (round && round.failFloor !== null && round.breakAt !== null && round.seed) {
      setBroke((b) => (b?.roundId === round.id ? b : { roundId: round.id, failFloor: round.failFloor!, breakAt: round.breakAt!, seed: round.seed! }));
    }
  }, [round]);

  // The clock: 10 times a second on this page only.
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now() + offset.current), 100);
    return () => window.clearInterval(t);
  }, []);

  // The break and others' exits over the live socket.
  useEffect(() => {
    const on = (e: Event) => {
      const m = (e as CustomEvent<LiftPush>).detail;
      if (m.type === 'lift') setBroke({ roundId: m.roundId, failFloor: m.failFloor, breakAt: m.breakAt, seed: m.seed });
      else setOuts((l) => [...l.filter((x) => x.roundId === m.roundId), { roundId: m.roundId, name: m.name, floor: m.floor, multiplier: m.multiplier }].slice(-30));
    };
    window.addEventListener('brc:lift', on);
    return () => window.removeEventListener('brc:lift', on);
  }, []);

  const startsAt = round?.startsAt ?? 0;
  const brokeHere = broke && round && broke.roundId === round.id && now >= broke.breakAt ? broke : null;
  const phase: 'wait' | 'bet' | 'ride' | 'done' = !round ? 'wait' : brokeHere ? 'done' : now < startsAt ? 'bet' : 'ride';
  const floor = phase === 'done' ? brokeHere!.failFloor : phase === 'ride' ? liftFloorAt(startsAt, now) : 0;
  const myBet = round?.bets.find((b) => b.me) ?? null;
  const myExit = exit && round && exit.roundId === round.id ? exit : null;
  const myAutoOut = myBet && myBet.auto !== null && !myExit && myBet.floor === null && floor >= myBet.auto ? myBet.auto : null;
  const inside = !!myBet && myBet.floor === null && !myBet.lost && !myExit && !myAutoOut && phase === 'ride';

  // Next round: after the pause, ask for it. Without a socket, ask while it rides (the break isn't pushed then).
  useEffect(() => {
    if (phase === 'done' && brokeHere) {
      const wait = brokeHere.breakAt + LIFT_PAUSE_MS - now + 300 + Math.random() * 700;
      const t = window.setTimeout(() => {
        void queryClient.invalidateQueries({ queryKey: STATE_KEY });
        void queryClient.invalidateQueries({ queryKey: ['me'] });
      }, Math.max(200, wait));
      return () => window.clearTimeout(t);
    }
    if (phase === 'ride' && !liveSocketOpen()) {
      const t = window.setTimeout(() => void queryClient.invalidateQueries({ queryKey: STATE_KEY }), 2500);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [phase, brokeHere?.roundId, Math.floor(now / 2500)]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sounds: a soft tick per floor, a crash on the break.
  useEffect(() => {
    if (phase === 'ride' && floor > lastFloor.current) {
      lastFloor.current = floor;
      sfx.chime(Math.min(1 + (floor % 7), 7));
    }
    if (phase !== 'ride') lastFloor.current = 0;
  }, [phase, floor]);
  useEffect(() => {
    if (!brokeHere) return;
    if (brokeHere.failFloor >= LIFT_FLOORS) sfx.bigWin();
    else {
      sfx.boom();
      if (myBet && !myExit && myBet.floor === null && !(myBet.auto !== null && myBet.auto <= brokeHere.failFloor)) {
        sfx.lose();
        haptic('error');
      }
    }
    // Provably fair: the revealed key hashes to the shown hash and gives exactly this floor.
    let alive = true;
    const seed = brokeHere.seed;
    Promise.all([sha256Hex(seed), sha256Hex(liftMessage(seed))])
      .then(([h, d]) => alive && setVerified(h === round?.hash && liftFailFloor(d) === brokeHere.failFloor && liftBreakAt(startsAt, brokeHere.failFloor) === brokeHere.breakAt))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [brokeHere?.roundId]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickedItems = picked.flatMap((id) => {
    const item = me.inventory.find((i) => i.id === id && !i.withdrawalId);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const stakeValue = myBet ? myBet.stakeValue : round2(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const shownMult = floor >= 1 ? liftMultiplier(floor) : 1;
  const nowWin = floor2(stakeValue * liftMultiplier(Math.max(1, floor)));
  const prize = useMemo(() => (stakeValue > 0 && floor >= 1 ? payoutFor(stakeValue * liftMultiplier(floor), catalog.targets) : null), [stakeValue, floor, catalog.targets]);
  const myStake = myBet?.brainrotId ? catalog.byId.get(myBet.brainrotId) : pickedItems[0]?.b;

  function toggle(item: InventoryItem) {
    if (picked.includes(item.id)) {
      sfx.tap();
      setPicked((l) => l.filter((id) => id !== item.id));
      return;
    }
    if (mixesDemo(pickedItems.map((p) => p.item), item)) {
      sfx.error();
      toast(MIXED_DEMO);
      return;
    }
    if (pickedItems.length >= MAX_LIFT_ITEMS) {
      sfx.error();
      toast(`В ставку — до ${MAX_LIFT_ITEMS} брейнротов`);
      return;
    }
    sfx.tap();
    setPicked((l) => [...l, item.id]);
  }

  async function bet() {
    if (pending || phase !== 'bet' || !pickedItems.length) return;
    setPending('bet');
    try {
      const r = await api<{ result: LiftState; me: Me }>('/api/lift/bet', { body: { itemIds: pickedItems.map((p) => p.item.id), auto } });
      setMe(r.me);
      queryClient.setQueryData(STATE_KEY, r.result);
      setPicked([]);
      sfx.whoosh();
      haptic('tap');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setPending(null);
    }
  }

  async function getOut() {
    if (pending || !inside || !round) return;
    setPending('out');
    try {
      const r = await act<{ floor: number; multiplier: number; payout: { value: number } | null }>('/api/lift/cashout');
      setMe(r.me);
      setExit({ roundId: round.id, floor: r.result.floor, value: r.result.payout?.value ?? 0 });
      if (r.result.multiplier >= 5) sfx.bigWin();
      else sfx.cashout();
      haptic('success');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      void queryClient.invalidateQueries({ queryKey: STATE_KEY });
    } finally {
      setPending(null);
    }
  }

  const frozen = !!me.user.frozen;
  const maxFloor = stakeValue > 0 ? liftMaxFloor(stakeValue) : LIFT_FLOORS;
  const shaftPos = Math.min(1, (phase === 'ride' ? (now - startsAt) / (LIFT_FLOORS * LIFT_FLOOR_MS) : floor / LIFT_FLOORS));
  const bets = round?.bets ?? [];
  const exitsHere = outs.filter((o) => o.roundId === round?.id);
  const countdown = phase === 'bet' ? Math.max(0, Math.ceil((startsAt - now) / 1000)) : 0;

  const status =
    phase === 'wait'
      ? 'Вызываем лифт…'
      : phase === 'bet'
        ? `Посадка · ${countdown} с`
        : phase === 'ride'
          ? `Этаж ${floor}`
          : brokeHere!.failFloor >= LIFT_FLOORS
            ? 'Крыша! Все, кто остался, забирают'
            : brokeHere!.failFloor < 1 ? 'Сорвался сразу' : `Сорвался после ${brokeHere!.failFloor} этажа`;

  return (
    <section className="game lift-game" aria-labelledby="lift-title">
      <div className="road-head">
        <h1 id="lift-title" className="page-title">
          Лифт
        </h1>
        <span className="road-head__tag">
          <Icon name="bolt" size={14} /> {STEP_PCT}% на этаж · до {mult(liftMultiplier(LIFT_FLOORS))}
        </span>
      </div>

      {(data?.history.length ?? 0) > 0 && (
        <div className="history lift-history" aria-label="Последние лифты">
          {data!.history.map((f, i) => (
            <span key={i} className={cx('history__chip', f >= 10 ? 'is-high' : f >= 4 ? 'is-mid' : 'is-low')}>
              {f >= LIFT_FLOORS ? '🏁' : `${f} эт.`}
            </span>
          ))}
        </div>
      )}

      <div className={cx('lift-stage', `is-${phase}`, phase === 'done' && brokeHere!.failFloor < LIFT_FLOORS && 'is-broke')}>
        <div className="lift-shaft" aria-hidden="true">
          {MARKS.map((m) => (
            <span key={m} className={cx('lift-mark', floor >= m && 'is-passed')} style={{ bottom: `calc(${m / LIFT_FLOORS} * (100% - 22px))` }}>
              <b>{m}</b> {mult(liftMultiplier(m))}
            </span>
          ))}
          <span className="lift-cable" style={{ transform: `scaleY(${1 - shaftPos})` }} />
          <span className="lift-cabin" style={{ transform: `translateY(${-shaftPos * 100}%)` }}>
            <span className="lift-cabin__box">{myStake ? <BrainrotThumb brainrot={myStake} size={34} /> : <Icon name="user" size={18} />}</span>
          </span>
        </div>

        <div className="lift-board">
          <span className="lift-board__status">{status}</span>
          <span className={cx('lift-board__mult', phase === 'done' && brokeHere!.failFloor < LIFT_FLOORS && 'is-red')}>
            {phase === 'bet' || phase === 'wait' ? 'x1.00' : phase === 'done' ? (brokeHere!.failFloor >= 1 ? mult(liftMultiplier(brokeHere!.failFloor)) : 'x1.00') : mult(shownMult)}
          </span>
          {myExit || myBet?.floor ? (
            <span className="lift-board__me is-green">
              Ты вышел на {myExit?.floor ?? myBet?.floor} · +{formatCoins(myExit?.value ?? myBet?.payoutValue ?? 0)} B
            </span>
          ) : myAutoOut ? (
            <span className="lift-board__me is-green">Автовыход на {myAutoOut} — выигрыш придёт сразу после поездки</span>
          ) : myBet && phase === 'done' ? (
            <span className="lift-board__me is-red">Ты остался внутри</span>
          ) : myBet ? (
            <span className="lift-board__me">
              Ты в лифте · {formatCoins(myBet.stakeValue)} B{myBet.auto ? ` · авто ${myBet.auto} эт.` : ''}
            </span>
          ) : null}
          {inside && prize && (
            <span className="lift-board__prize">
              {prize.brainrot ? <BrainrotThumb brainrot={prize.brainrot} size={30} /> : <Coin size={20} />}
              <small>{prize.brainrot?.name ?? 'монеты'}</small>
            </span>
          )}
          {myExit && <Burst key={myExit.floor} count={18} spread={0.7} />}
        </div>
      </div>

      <div className="bet-panel road-panel">
        {inside ? (
          <button type="button" className="btn btn--lg btn--block road-cash lift-out" disabled={pending !== null || floor < 1} onClick={() => void getOut()}>
            <span>
              Выйти <small>{floor < 1 ? 'с 1-го этажа' : `${formatCoins(nowWin)} B · ${mult(shownMult)}`}</small>
            </span>
          </button>
        ) : myBet && phase !== 'done' ? (
          <p className="hint">{phase === 'bet' ? 'Ты в лифте — жди отправления.' : 'Ждём, пока лифт доедет…'}</p>
        ) : (
          <>
            <button type="button" className="select select--wide hw-stake" onClick={() => setSheet(true)} disabled={frozen || pending !== null}>
              {pickedItems.length ? (
                <>
                  <span className="hw-stake__thumbs">
                    {pickedItems.map((p) => (
                      <BrainrotThumb key={p.item.id} brainrot={p.b} size={30} />
                    ))}
                  </span>
                  <span className="select__text">{pickedItems.length === 1 ? pickedItems[0]!.b.name : `${pickedItems.length} брейнрота`}</span>
                  <span className="select__price">
                    <Coin size={13} /> {formatCoins(stakeValue)}
                  </span>
                </>
              ) : (
                <span className="select__text">Брейнроты в ставку (до {MAX_LIFT_ITEMS})</span>
              )}
              <Icon name="chevronDown" size={18} />
            </button>
            <div className="lift-auto" role="radiogroup" aria-label="Автовыход">
              <span>Автовыход</span>
              {AUTO.map((a) => (
                <button key={String(a)} type="button" role="radio" aria-checked={auto === a} className={cx('chip', auto === a && 'is-active')} onClick={() => setAuto(a)} disabled={a !== null && a > maxFloor}>
                  {a === null ? 'нет' : `${a} эт. · ${mult(liftMultiplier(a))}`}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn--primary btn--lg btn--block" disabled={frozen || !pickedItems.length || phase !== 'bet' || pending !== null} onClick={() => void bet()}>
              {phase === 'bet' ? (pending === 'bet' ? 'Секунду…' : pickedItems.length ? `В лифт · ${formatCoins(stakeValue)} B` : 'Выбери брейнротов') : 'Ставки — на следующий лифт'}
            </button>
          </>
        )}
        <p className="hint hint--left">
          Один лифт на всех. 10 секунд на посадку — ставь брейнротов (до {MAX_LIFT_ITEMS}). Потом он едет вверх: этаж раз в {LIFT_FLOOR_MS / 1000} с,
          каждый этаж лифт проходит с шансом {STEP_PCT}% и множитель растёт. «Выйти» — забираешь выигрыш этажа (самый дорогой брейнрот, что влезает, и
          сдача монетами). Где-то выше лифт срывается — кто внутри, теряет ставку. На крыше ({LIFT_FLOORS} этаж) забирают все, кто доехал. Автовыход
          выходит сам на выбранном этаже.
        </p>
      </div>

      <section className="panel lift-riders" aria-labelledby="lift-riders-title">
        <h2 id="lift-riders-title" className="panel__title">
          В лифте · {bets.length}
        </h2>
        {bets.length === 0 ? (
          <p className="hint hint--left">Пока пусто — заходи первым.</p>
        ) : (
          <ul>
            {bets.map((b, i) => {
              const out = b.floor ?? exitsHere.find((o) => o.name === b.name)?.floor ?? (b.me ? myExit?.floor : undefined) ?? null;
              const st = b.stakeValue;
              const br = b.brainrotId ? catalog.byId.get(b.brainrotId) : undefined;
              return (
                <li key={`${b.name}-${i}`} className={cx(b.me && 'is-me', !!out && 'is-out', (b.lost || (phase === 'done' && !out)) && 'is-lost')}>
                  {br && <BrainrotThumb brainrot={br} size={26} />}
                  <b>{b.me ? 'Ты' : b.name}</b>
                  <span>
                    <Coin size={11} /> {formatCoins(st)}
                  </span>
                  <em>{out ? `вышел · ${out} эт. ${mult(liftMultiplier(out))}` : phase === 'done' ? 'сорвался' : phase === 'ride' ? 'едет' : 'ждёт'}</em>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="road-fair">
        <Icon name="shield" size={14} /> Честная игра · ключ лифта: хэш <code>{(round?.hash ?? '').slice(0, 12)}…</code>
        {brokeHere && (
          <>
            {' '}
            · ключ <code>{brokeHere.seed.slice(0, 8)}…</code> {verified === true && <span className="road-fair__ok">совпадает ✓</span>}
            {verified === false && <span className="road-fair__bad">не совпадает</span>}
          </>
        )}
      </p>

      <StakeSheet open={sheet} onClose={() => setSheet(false)} picked={pickedItems.map((p) => p.item.id)} max={MAX_LIFT_ITEMS} onToggle={toggle} />
    </section>
  );
}
