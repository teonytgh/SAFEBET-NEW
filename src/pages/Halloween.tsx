import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Confetti, CountUp } from '../components/Fx';
import { GhostArt, NightSky, PumpkinDefs } from '../components/HalloweenArt';
import { Icon } from '../components/Icon';
import type { InventoryItem } from '../components/InventoryGrid';
import { RaceTrack, type RaceTrackHandle } from '../components/RaceTrack';
import { StakeSheet } from '../components/StakeSheet';
import { FastToggle } from '../components/Toggle';
import { ApiError, api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe, type Me } from '../api/queries';
import { round2 } from '../../shared/money';
import {
  BET_LABEL,
  MAX_RACE_ITEMS,
  MIN_RACE_STAKE,
  finishOrder,
  lineupFromDigest,
  lineupMessage,
  resultMessage,
  runnerName,
  type HalloweenState,
  type RaceBet,
  type RaceLineup,
  type RaceResult,
} from '../../shared/halloween';
import { cx, formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { useNow } from '../lib/useNow';
import { toast } from '../store/toast';

const STATE_KEY = ['halloween'] as const;
const COIN_CHIPS = [10, 50, 100, 500];
const MEDALS = ['🥇', '🥈', '🥉'];
const SHOUTS = ['рвётся вперёд!', 'вырывается в лидеры!', 'обходит всех по краю!', 'на первом месте!', 'не сдаётся!'];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const odds = (x: number) => `x${x.toFixed(2)}`;

async function sha256(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** «13 д 04:12:55» */
function timeLeft(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const clock = [Math.floor((total % 86400) / 3600), Math.floor((total % 3600) / 60), total % 60].map((n) => String(n).padStart(2, '0')).join(':');
  return d ? `${d} д ${clock}` : clock;
}

type Phase = 'pick' | 'countdown' | 'running' | 'done';

export function Halloween() {
  const me = useMe();
  const catalog = useCatalog();
  const now = useNow(1000);
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<HalloweenState>('/api/halloween'), staleTime: 30_000 });
  const [pick, setPick] = useState<number | null>(null);
  const [bet, setBet] = useState<RaceBet>('win');
  const [picked, setPicked] = useState<number[]>([]);
  const [coinsText, setCoinsText] = useState('10');
  const [fast, setFast] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [pending, setPending] = useState(false);
  const [phase, setPhase] = useState<Phase>('pick');
  const [count, setCount] = useState<string | null>(null);
  const [shout, setShout] = useState<string | null>(null);
  const [race, setRace] = useState<{ result: RaceResult; key: number } | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);
  const track = useRef<RaceTrackHandle>(null);
  const scene = useRef<HTMLDivElement>(null);
  const unapplied = useRef<Me | null>(null);
  const lastShout = useRef(0);

  useEffect(
    () => () => {
      if (unapplied.current) setMe(unapplied.current);
    },
    [],
  );

  // Provably fair: the revealed key hashes to what was shown, and the lineup and the finish order follow from it.
  useEffect(() => {
    if (!race) return;
    let alive = true;
    const r = race.result;
    Promise.all([sha256(r.seed), sha256(lineupMessage(r.seed)), sha256(resultMessage(r.seed))])
      .then(([h, l, o]) => {
        const lineup = lineupFromDigest(l);
        const same = h === r.hash && lineup.runners.every((x, i) => x.id === r.lineup.runners[i]!.id) && finishOrder(lineup.strength, o).every((x, i) => x === r.order[i]);
        if (alive) setVerified(same);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [race]);

  // The event's own answer is the freshest (an admin may have just changed it); `me` covers the first paint.
  const ev = state.data?.event;
  const endsAt = ev ? ev.endsAt : me.halloween?.endsAt ?? 0;
  const active = (ev ? ev.enabled : !!me.halloween) && endsAt > now;
  const frozen = !!me.user.frozen;
  const racing = phase === 'countdown' || phase === 'running';
  const busy = pending || racing;
  const lineup: RaceLineup | null = phase !== 'pick' && race ? race.result.lineup : state.data?.lineup ?? null;
  const runner = phase === 'pick' && lineup && pick !== null ? lineup.runners[pick] ?? null : null;
  const betOdds = runner ? runner[bet] : null;
  const pickedItems = picked.flatMap((id) => {
    const item = me.inventory.find((i) => i.id === id && !i.withdrawalId);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const itemsValue = round2(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const coinsRaw = Number(coinsText.replace(',', '.'));
  const coins = Number.isFinite(coinsRaw) && coinsRaw > 0 ? Math.floor(coinsRaw * 100) / 100 : 0;
  const stakeValue = round2(itemsValue + coins);
  const problem = !active
    ? 'Ивент закончился'
    : frozen
      ? 'Аккаунт заморожен — играть нельзя'
      : !runner
        ? 'Выбери бегуна'
        : betOdds === null
          ? 'На этого бегуна «В тройке» не принимается — он почти наверняка там'
          : stakeValue < MIN_RACE_STAKE
            ? 'Поставь брейнротов или монеты'
            : coins > me.user.balance
              ? 'Не хватает монет на балансе'
              : null;

  function choose(i: number) {
    if (busy) return;
    sfx.tap();
    setPick(i);
  }

  function chooseBet(b: RaceBet) {
    if (busy) return;
    sfx.tap();
    setBet(b);
  }

  function toggle(item: InventoryItem) {
    if (picked.includes(item.id)) {
      sfx.tap();
      setPicked((list) => list.filter((id) => id !== item.id));
      return;
    }
    if (pickedItems.length >= MAX_RACE_ITEMS) {
      sfx.error();
      toast(`В ставку — до ${MAX_RACE_ITEMS} брейнротов`);
      return;
    }
    sfx.tap();
    setPicked((list) => [...list.filter((id) => pickedItems.some((p) => p.item.id === id)), item.id]);
  }

  function setCoins(value: number) {
    sfx.tick();
    setCoinsText(String(Math.max(0, Math.floor(value * 100) / 100)));
  }

  /** Back to the start line with the next lineup. */
  function nextRace() {
    sfx.tap();
    track.current?.reset();
    setPhase('pick');
    setShout(null);
    setPick(null);
  }

  async function start() {
    if (busy || problem || pick === null || !lineup) return;
    setPending(true);
    let r: { result: RaceResult; me: Me };
    try {
      r = await act<RaceResult>('/api/halloween/race', { pick, bet, runner: lineup.runners[pick]!.id, itemIds: pickedItems.map((p) => p.item.id), coins });
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      setPending(false);
      if (e instanceof ApiError && (e.code === 'event_over' || e.code === 'lineup_changed')) {
        setPick(null);
        void queryClient.invalidateQueries({ queryKey: STATE_KEY });
      }
      return;
    }
    const res = r.result;
    unapplied.current = r.me;
    setPending(false);
    setPicked([]);
    setVerified(null);
    setRace({ result: res, key: Date.now() });
    setPhase('countdown');
    haptic('tap');
    // The start button sits below the track on a phone: bring the race into view.
    const top = scene.current?.getBoundingClientRect().top ?? 0;
    if (top < 56 || top > window.innerHeight * 0.4) window.scrollBy({ top: top - 72, behavior: 'smooth' });
    // The key is spent: the next race already has its lineup and hash.
    queryClient.setQueryData<HalloweenState>(STATE_KEY, (old) => (old ? { ...old, nextHash: res.nextHash, lineup: res.next } : old));
    const beat = fast ? 320 : 620;
    for (const n of ['3', '2', '1']) {
      setCount(n);
      sfx.countdown(false);
      await sleep(beat);
    }
    setCount('Вперёд!');
    sfx.countdown(true);
    setPhase('running');
    setShout('Старт! Брейнроты сорвались с места');
    setTimeout(() => setCount(null), fast ? 300 : 550);
    await track.current?.run(res.order, res.seed, fast, (i) => {
      const t = performance.now();
      if (t - lastShout.current < 650) return;
      lastShout.current = t;
      setShout(`${runnerName(res.lineup.runners[i]!.id)} ${SHOUTS[Math.floor(Math.random() * SHOUTS.length)]}`);
    });
    sfx.flash();
    unapplied.current = null;
    setMe(r.me);
    setPhase('done');
    const place = res.order.indexOf(res.pick) + 1;
    setShout(res.won ? `${runnerName(res.lineup.runners[res.pick]!.id)} — ${place}-й! Ставка зашла` : `Забег выиграл ${runnerName(res.lineup.runners[res.order[0]!]!.id)}`);
    const prize = res.payout.brainrotId ? catalog.byId.get(res.payout.brainrotId) : null;
    const rare = !!prize && ['legendary', 'secret'].includes(tierOf(prize.price));
    if (res.won) {
      if (res.odds >= 6 || rare) sfx.bigWin();
      else sfx.win();
      haptic('success');
    } else {
      sfx.lose();
      haptic('error');
    }
    queryClient.setQueryData<HalloweenState>(STATE_KEY, (old) =>
      old
        ? {
            ...old,
            mine: [{ runner: res.lineup.runners[res.pick]!.id, bet: res.bet, odds: res.odds, won: res.won, value: res.payout.value, stakeValue: res.stakeValue, at: Date.now() }, ...old.mine].slice(0, 12),
          }
        : old,
    );
    if (res.won) void queryClient.invalidateQueries({ queryKey: STATE_KEY });
  }

  const r = race?.result ?? null;
  const done = phase === 'done' && !!r;
  const places = done ? r.lineup.runners.map((_, i) => r.order.indexOf(i)) : null;
  const prize = done && r.payout.brainrotId ? catalog.byId.get(r.payout.brainrotId) ?? null : null;
  const big = done && r.won && (r.odds >= 6 || (!!prize && ['legendary', 'secret'].includes(tierOf(prize.price))));
  const top = state.data?.top ?? [];
  const mine = state.data?.mine ?? [];
  const shownPick = phase === 'pick' ? pick : r?.pick ?? null;

  return (
    <section className="game halloween" aria-labelledby="halloween-title">
      <PumpkinDefs />
      <div className="pk-head">
        <h1 id="halloween-title" className="page-title">
          Ночной забег
        </h1>
        <FastToggle on={fast} onChange={setFast} disabled={busy} />
      </div>
      <p className={cx('hw-event', !active && 'is-over')}>
        <Icon name="pumpkin" size={16} />
        {active ? (
          <>
            Хэллоуин-ивент · до конца <b>{timeLeft(endsAt - now)}</b>
          </>
        ) : (
          'Хэллоуин-ивент завершён — спасибо, что играли!'
        )}
      </p>

      <div className={cx('pk-scene', 'rc-scene', racing && 'is-racing', done && (r.won ? 'is-won' : 'is-lost'), big && 'is-big')} ref={scene}>
        <NightSky />
        <p className="rc-shout" role="status">
          <span key={shout ?? 'idle'}>
            {shout ?? (runner ? `Ставка на ${runnerName(runner.id)} · ${BET_LABEL[bet].toLowerCase()} · ${betOdds ? odds(betOdds) : '—'}` : 'Выбери бегуна внизу — и на старт!')}
          </span>
        </p>
        {lineup ? <RaceTrack ref={track} lineup={lineup} pick={shownPick} places={places} /> : <div className="rc-track rc-track--empty">Ведём бегунов на старт…</div>}
        <span className="pk-fog pk-fog--front" aria-hidden="true" />
        {count && (
          <span key={count} className={cx('rc-count', count.length > 1 && 'is-go')} aria-hidden="true">
            {count}
          </span>
        )}
        {done && (
          <button type="button" className="rc-podium" onClick={nextRace} aria-label="Следующий забег">
            <span className="rc-podium__title">{r.won ? (r.bet === 'win' ? 'Твой бегун победил!' : 'Твой бегун в тройке!') : 'Не в этот раз'}</span>
            <span className="rc-podium__stand">
              {[1, 0, 2].map((place) => {
                const idx = r.order[place]!;
                const id = r.lineup.runners[idx]!.id;
                return (
                  <span key={place} className={cx('rc-step', `rc-step--${place + 1}`, idx === r.pick && 'is-mine')} style={{ '--d': `${[0.25, 0.05, 0.4][place]}s` } as CSSProperties}>
                    <img src={`/brainrots/${id}.webp`} alt="" />
                    <b>{runnerName(id)}</b>
                    <span className="rc-step__block">{place + 1}</span>
                  </span>
                );
              })}
            </span>
            {r.won ? (
              <span className="rc-podium__prize">
                {prize && <BrainrotThumb brainrot={prize} size={34} />}
                <span>
                  +{prize ? prize.name : ''}
                  {prize && r.payout.coins > 0 ? ' и ' : ''}
                  {r.payout.coins > 0 && (
                    <>
                      <CountUp to={r.payout.coins} format={formatCoins} /> B
                    </>
                  )}
                  {' · '}
                  {odds(r.odds)}
                </span>
              </span>
            ) : (
              <span className="rc-podium__miss">
                {runnerName(r.lineup.runners[r.pick]!.id)} — {r.order.indexOf(r.pick) + 1}-й из 6
              </span>
            )}
            <span className="rc-podium__hint">Нажми — следующий забег</span>
          </button>
        )}
        {big && (
          <span className="rc-spirits" aria-hidden="true">
            {[0, 1, 2, 3].map((k) => (
              <GhostArt key={k} className="rc-spirit" />
            ))}
          </span>
        )}
      </div>

      {lineup && phase === 'pick' && (
        <div className="rc-cards" role="radiogroup" aria-label="Бегуны забега">
          {lineup.runners.map((x, i) => (
            <button key={`${x.id}-${i}`} type="button" role="radio" aria-checked={pick === i} className={cx('rc-card', pick === i && 'is-active')} onClick={() => choose(i)} disabled={busy}>
              <span className="rc-card__no">{i + 1}</span>
              <img src={`/brainrots/${x.id}.webp`} alt="" />
              <span className="rc-card__name">{runnerName(x.id)}</span>
              <span className="rc-card__form" title={`Форма ${Math.round(x.form * 100)}%`}>
                <i style={{ width: `${Math.round(x.form * 100)}%` }} />
              </span>
              <span className="rc-card__odds">
                <b>{x.win ? odds(x.win) : '—'}</b>
                <small>тройка {x.top3 ? odds(x.top3) : '—'}</small>
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="bet-panel hw-panel">
        <div className="rc-bets" role="radiogroup" aria-label="На что ставка">
          {(['win', 'top3'] as const).map((b) => (
            <button key={b} type="button" role="radio" aria-checked={bet === b} className={cx('rc-bet', bet === b && 'is-active')} disabled={busy} onClick={() => chooseBet(b)}>
              <b>{BET_LABEL[b]}</b>
              <small>{runner ? (runner[b] ? odds(runner[b]!) : 'не принимается') : b === 'win' ? 'первым на финише' : 'в первой тройке'}</small>
            </button>
          ))}
        </div>

        <button type="button" className="select select--wide hw-stake" onClick={() => setSheet(true)} disabled={busy || !active}>
          {pickedItems.length ? (
            <>
              <span className="hw-stake__thumbs">
                {pickedItems.map((p) => (
                  <BrainrotThumb key={p.item.id} brainrot={p.b} size={30} />
                ))}
              </span>
              <span className="select__text">{pickedItems.length === 1 ? pickedItems[0]!.b.name : `${pickedItems.length} брейнрота`}</span>
              <span className="select__price">
                <Coin size={13} /> {formatCoins(itemsValue)}
              </span>
            </>
          ) : (
            <span className="select__text">Брейнроты в ставку (до {MAX_RACE_ITEMS})</span>
          )}
          <Icon name="chevronDown" size={18} />
        </button>

        <div className="hw-coins">
          <label className="hw-coins__field">
            <Coin size={16} />
            <input
              inputMode="decimal"
              aria-label="Монеты в ставку"
              value={coinsText}
              disabled={busy || !active}
              onChange={(e) => setCoinsText(e.target.value.replace(/[^\d.,]/g, '').slice(0, 12))}
            />
          </label>
          <div className="hw-coins__chips" role="group" aria-label="Быстрый выбор монет">
            <button type="button" className="chip chip--sm" disabled={busy || !active} onClick={() => setCoins(0)}>
              0
            </button>
            {COIN_CHIPS.map((c) => (
              <button key={c} type="button" className={cx('chip chip--sm', coins === c && 'is-active')} disabled={busy || !active} onClick={() => setCoins(c)}>
                {c}
              </button>
            ))}
            <button type="button" className="chip chip--sm" disabled={busy || !active} onClick={() => setCoins(coins * 2)}>
              x2
            </button>
            <button type="button" className="chip chip--sm" disabled={busy || !active} onClick={() => setCoins(me.user.balance)}>
              Макс
            </button>
          </div>
        </div>

        {phase === 'done' ? (
          <button type="button" className="btn btn--primary btn--lg btn--block hw-drop" onClick={nextRace}>
            <Icon name="reset" size={20} /> Следующий забег
          </button>
        ) : (
          <button type="button" className="btn btn--primary btn--lg btn--block hw-drop" disabled={!!problem || busy} onClick={start}>
            {racing ? (
              'Забег идёт…'
            ) : pending ? (
              'Секунду…'
            ) : runner && betOdds ? (
              <>
                <Icon name="pumpkin" size={20} /> На старт · {formatCoins(stakeValue)} → {formatCoins(Math.floor(stakeValue * betOdds * 100) / 100)} B
              </>
            ) : (
              'Выбери бегуна'
            )}
          </button>
        )}
        {problem && active && phase === 'pick' && runner && <p className="hint">{problem}</p>}
        <p className="hint hint--left">
          Перед забегом видно форму и коэффициенты всех шести. «Победит» — твой бегун первым на финише, «В тройке» — в первой тройке (коэффициент ниже). Выигрыш — самый
          дорогой брейнрот, который влезает в ставку × коэффициент, и сдача монетами.
        </p>
      </div>

      <p className="pk-fair hw-fair">
        <Icon name="shield" size={14} /> Честная игра · следующий забег: хэш <code>{(state.data?.nextHash ?? '').slice(0, 12)}…</code>
        {r && phase === 'done' && (
          <>
            {' '}
            · ключ прошлого <code>{r.seed.slice(0, 8)}…</code>{' '}
            {verified === true && <span className="pk-fair__ok">совпадает ✓</span>}
            {verified === false && <span className="pk-fair__bad">не совпадает</span>}
          </>
        )}
      </p>

      {mine.length > 0 && (
        <div className="history" aria-label="Мои забеги">
          {mine.map((m, i) => (
            <span key={`${m.at}-${i}`} className={cx('history__chip', m.won ? 'is-high' : 'is-low')} title={runnerName(m.runner)}>
              {m.won ? odds(m.odds) : '✕'}
            </span>
          ))}
        </div>
      )}

      <section className="panel hw-top" aria-labelledby="hw-top-title">
        <h2 id="hw-top-title" className="panel__title">
          {active ? 'Заносы ночи' : 'Итоги ночи'}
        </h2>
        {top.length === 0 ? (
          <p className="hint hint--left">Пока никто не сорвал куш. Будь первым — ты появишься здесь.</p>
        ) : (
          <ol className="hw-top__list">
            {top.map((t, i) => {
              const b = t.brainrotId ? catalog.byId.get(t.brainrotId) : null;
              return (
                <li key={`${t.at}-${i}`} className={cx('hw-top__row', i < 3 && 'is-podium')}>
                  <span className="hw-top__rank">{MEDALS[i] ?? i + 1}</span>
                  <span className="hw-top__who">
                    <b>{t.name}</b>
                    <small>
                      {runnerName(t.runner)} · {BET_LABEL[t.bet].toLowerCase()} · {odds(t.odds)}
                    </small>
                  </span>
                  {b && <BrainrotThumb brainrot={b} size={30} />}
                  <span className="hw-top__value">
                    <Coin size={13} /> {formatCoins(t.value)}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <StakeSheet open={sheet} onClose={() => setSheet(false)} picked={pickedItems.map((p) => p.item.id)} max={MAX_RACE_ITEMS} onToggle={toggle} />
      {big && race && <Confetti key={race.key} count={70} />}
    </section>
  );
}
