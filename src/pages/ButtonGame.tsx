import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Burst, Confetti } from '../components/Fx';
import { Icon } from '../components/Icon';
import type { InventoryItem } from '../components/InventoryGrid';
import { StakeSheet } from '../components/StakeSheet';
import { ApiError, api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe } from '../api/queries';
import { floor2, round2 } from '../../shared/money';
import { payoutFor } from '../../shared/payout';
import {
  BUTTON_CONSOLATION,
  BUTTON_STEP_CHANCE,
  MAX_BUTTON_ITEMS,
  MAX_BUTTON_MULT,
  MAX_BUTTON_PAYOUT,
  MIN_BUTTON_STAKE,
  buttonLadder,
  buttonMessage,
  buttonMultiplier,
  pressHolds,
  type ButtonRun,
  type ButtonState,
} from '../../shared/button';
import { cx, formatCoins } from '../lib/format';
import { sha256Hex } from '../lib/halloween';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import { MIXED_DEMO, mixesDemo } from '../lib/demo';
import '../styles/games2.css';

const STATE_KEY = ['button'] as const;
const MEDALS = ['🥇', '🥈', '🥉'];
const mult = (x: number) => `x${x.toFixed(2)}`;
const CHANCE = Math.round(BUTTON_STEP_CHANCE * 100);

/**
 * «Кнопка» (2026-11-12): stake brainrots, then press the big button — every press tries the next rung of the ladder
 * (60 %); after the first held rung «Забрать» takes the prize. A failed press burns the stake and pays 3 % for taking
 * part. The ladder shows what each rung pays (the brainrot that fits + change), the real chance under every step.
 */
export function ButtonGame() {
  const me = useMe();
  const catalog = useCatalog();
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<ButtonState>('/api/button'), staleTime: 30_000 });
  const [picked, setPicked] = useState<number[]>([]);
  const [sheet, setSheet] = useState(false);
  const [pending, setPending] = useState<'start' | 'press' | 'cash' | null>(null);
  const [run, setRun] = useState<ButtonRun | null>(null);
  const [down, setDown] = useState(false);
  const [fx, setFx] = useState<{ kind: 'bust' | 'win' | 'step'; key: number } | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);
  const track = useRef<HTMLDivElement>(null);

  const serverRun = state.data?.run ?? null;
  useEffect(() => {
    if (serverRun && (!run || run.id !== serverRun.id)) setRun(serverRun);
  }, [serverRun]); // eslint-disable-line react-hooks/exhaustive-deps

  // Provably fair: the revealed key hashes to what was shown, and every press it decided matches the round.
  useEffect(() => {
    if (!run?.seed) return;
    let alive = true;
    const { seed, hash, held, status } = run;
    const presses = held + (status === 'busted' ? 1 : 0);
    Promise.all([sha256Hex(seed), ...Array.from({ length: presses }, (_, i) => sha256Hex(buttonMessage(seed, i + 1)))])
      .then(([h, ...d]) => {
        const ok = h === hash && d.every((x, i) => pressHolds(x) === (i < held));
        if (alive) setVerified(ok);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [run]);

  const frozen = !!me.user.frozen;
  const active = run?.status === 'active';
  const over = !!run && !active;
  const busy = pending !== null;
  const pickedItems = picked.flatMap((id) => {
    const item = me.inventory.find((i) => i.id === id && !i.withdrawalId);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const stakeValue = run ? run.stakeValue : round2(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const ladder = useMemo(() => (stakeValue > 0 ? buttonLadder(stakeValue) : buttonLadder(1)), [stakeValue]);
  const held = run?.held ?? 0;
  const nowWin = floor2(stakeValue * buttonMultiplier(held));
  const nextMult = buttonMultiplier(held + 1);
  const atTop = held >= ladder.length;
  const rungs = useMemo(
    () => ladder.map((m) => ({ m, pay: payoutFor(stakeValue * m, catalog.targets) })),
    [ladder, stakeValue, catalog.targets],
  );

  // Keep the current rung in the middle of the track (transform only).
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const card = el.children[held] as HTMLElement | undefined;
    if (!card) return;
    const shift = card.offsetLeft + card.offsetWidth / 2 - (el.parentElement?.clientWidth ?? 0) / 2;
    el.style.transform = `translateX(${-Math.max(0, shift)}px)`;
  }, [held, rungs.length, run?.id]);

  const startProblem = frozen
    ? 'Аккаунт заморожен — играть нельзя'
    : stakeValue < MIN_BUTTON_STAKE
      ? 'Выбери брейнротов в ставку'
      : buttonLadder(stakeValue).length === 0
        ? `Ставка слишком большая: выигрыш до ${formatCoins(MAX_BUTTON_PAYOUT)} B`
        : null;

  function toggle(item: InventoryItem) {
    if (over) reset();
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
    if (pickedItems.length >= MAX_BUTTON_ITEMS) {
      sfx.error();
      toast(`В ставку — до ${MAX_BUTTON_ITEMS} брейнротов`);
      return;
    }
    sfx.tap();
    setPicked((l) => [...l.filter((id) => pickedItems.some((p) => p.item.id === id)), item.id]);
  }

  function reset() {
    setRun(null);
    setFx(null);
    setVerified(null);
  }

  function onError(e: unknown) {
    sfx.error();
    toast(errorMessage(e), 'error');
    if (e instanceof ApiError && ['no_run', 'run_active', 'limit'].includes(e.code)) void queryClient.invalidateQueries({ queryKey: STATE_KEY });
  }

  function squash() {
    setDown(true);
    sfx.press('cta');
    haptic('tap');
    window.setTimeout(() => setDown(false), 160);
  }

  async function start() {
    if (busy || startProblem || active) return;
    setPending('start');
    try {
      const r = await act<{ run: ButtonRun; nextHash: string }>('/api/button/start', { itemIds: pickedItems.map((p) => p.item.id) });
      setMe(r.me);
      setPicked([]);
      setFx(null);
      setVerified(null);
      setRun(r.result.run);
      sfx.whoosh();
      queryClient.setQueryData<ButtonState>(STATE_KEY, (old) => (old ? { ...old, nextHash: r.result.nextHash, run: r.result.run } : old));
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  async function press() {
    if (busy) return;
    if (!active) {
      if (over) reset();
      else void start();
      return;
    }
    if (atTop) return;
    squash();
    setPending('press');
    try {
      const r = await act<{ run: ButtonRun; held: boolean }>('/api/button/press');
      const next = r.result.run;
      setRun(next);
      setMe(r.me);
      if (!r.result.held) {
        setFx({ kind: 'bust', key: Date.now() });
        sfx.boom();
        sfx.lose();
        haptic('error');
        finish(next);
      } else if (next.status === 'cashed') {
        won(next);
      } else {
        setFx({ kind: 'step', key: Date.now() });
        sfx.chime(Math.min(next.held, 7));
        haptic('tap');
      }
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  async function cashout() {
    if (busy || !active || held < 1) return;
    setPending('cash');
    try {
      const r = await act<{ run: ButtonRun }>('/api/button/cashout');
      setMe(r.me);
      won(r.result.run);
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  function won(r: ButtonRun) {
    setRun(r);
    setFx({ kind: 'win', key: Date.now() });
    if (r.multiplier >= 6) sfx.bigWin();
    else sfx.cashout();
    haptic('success');
    finish(r);
  }

  function finish(r: ButtonRun) {
    queryClient.setQueryData<ButtonState>(STATE_KEY, (old) =>
      old
        ? {
            ...old,
            run: null,
            mine: [
              { held: r.held, multiplier: r.status === 'cashed' ? r.multiplier : 0, won: r.status === 'cashed', value: r.payout?.value ?? r.consolation, stakeValue: r.stakeValue, at: Date.now() },
              ...old.mine,
            ].slice(0, 12),
          }
        : old,
    );
    if (r.status === 'cashed') void queryClient.invalidateQueries({ queryKey: STATE_KEY });
  }

  const prize = over && run.payout?.brainrotId ? catalog.byId.get(run.payout.brainrotId) ?? null : null;
  const top = state.data?.top ?? [];
  const mine = state.data?.mine ?? [];
  const startThumb = pickedItems[0]?.b ?? (run?.stake[0] ? catalog.byId.get(run.stake[0]) : undefined);

  const bigLabel = active ? (atTop ? 'Вершина!' : 'Жми!') : over ? 'Ещё раз' : startProblem ? 'Ставка' : 'Старт';

  return (
    <section className="game btn-game" aria-labelledby="bg-title">
      <div className="road-head">
        <h1 id="bg-title" className="page-title">
          Кнопка
        </h1>
        <span className="road-head__tag">
          <Icon name="bolt" size={14} /> шанс {CHANCE}% · до x{MAX_BUTTON_MULT}
        </span>
      </div>

      <div className={cx('bl-stage', fx?.kind === 'bust' && 'is-bust', over && run.status === 'cashed' && 'is-won')} key={fx?.kind === 'bust' ? fx.key : 'stage'}>
        <div className="bl-window">
          <span className="bl-marker" aria-hidden="true" />
          <div className="bl-track" ref={track}>
            <div className={cx('bl-rung bl-rung--start', held === 0 && 'is-here')}>
              <span className="bl-rung__x">x1 · старт</span>
              {startThumb ? <BrainrotThumb brainrot={startThumb} size={54} /> : <Icon name="plus" size={26} />}
              <small>забрать нельзя</small>
            </div>
            {rungs.map((r, i) => {
              const k = i + 1;
              const done = k <= held;
              const bust = run?.status === 'busted' && k === held + 1;
              return (
                <div key={k} className={cx('bl-rung', done && 'is-done', k === held && 'is-here', bust && 'is-bust', k === held + 1 && active && 'is-next')}>
                  <span className="bl-rung__x">{mult(r.m)}</span>
                  {r.pay.brainrot ? <BrainrotThumb brainrot={r.pay.brainrot} size={54} /> : <Coin size={34} />}
                  <small>
                    <Coin size={10} /> {formatCoins(floor2(stakeValue * r.m))}
                  </small>
                  <span className="bl-rung__chance">{CHANCE}%</span>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className={cx('bl-button', down && 'is-down', active && 'is-live')}
          onClick={() => void press()}
          disabled={busy || (!active && !over && !!startProblem) || (active && atTop)}
          aria-label={active ? 'Нажать кнопку' : 'Начать'}
        >
          <img src={down ? '/games/button-down.webp' : '/games/button-up.webp'} alt="" draggable={false} />
          <span className="bl-button__label">{pending === 'start' ? '…' : bigLabel}</span>
          {fx?.kind === 'step' && <span key={fx.key} className="bl-ring" aria-hidden="true" />}
        </button>

        {over && (
          <button type="button" className={cx('road-result', run.status === 'cashed' ? 'is-won' : 'is-lost')} onClick={reset}>
            {fx?.kind === 'win' && <Burst key={fx.key} count={24} spread={0.8} />}
            {run.status === 'cashed' ? (
              <>
                <span className="road-result__title">Забрал {mult(run.multiplier)}</span>
                {prize && <img className="road-result__img" src={prize.image} alt="" />}
                <span className="road-result__name">{prize?.name ?? 'Монеты'}</span>
                {(run.payout?.coins ?? 0) > 0 && (
                  <span className="road-result__coins">
                    +{formatCoins(run.payout!.coins)} <Coin size={16} />
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="road-result__title">Сгорело на шаге {run.held + 1}</span>
                <span className="road-result__coins">
                  +{formatCoins(run.consolation)} <Coin size={16} /> за участие
                </span>
              </>
            )}
            <span className="road-result__hint">Нажми — новый раунд</span>
          </button>
        )}
      </div>

      <dl className="up-summary road-summary">
        <div>
          <dt>Сейчас</dt>
          <dd className="is-green">
            {active && held > 0 ? (
              <>
                <Coin size={12} /> {formatCoins(nowWin)}
              </>
            ) : (
              '—'
            )}
          </dd>
        </div>
        <div>
          <dt>Дальше</dt>
          <dd className="is-gold">{!over && !atTop ? mult(nextMult) : '—'}</dd>
        </div>
        <div>
          <dt>Шанс шага</dt>
          <dd className="is-red">{CHANCE}%</dd>
        </div>
      </dl>

      <div className="bet-panel road-panel">
        {active ? (
          <button type="button" className="btn btn--lg btn--block road-cash" disabled={busy || held < 1} onClick={cashout}>
            <span>
              Забрать{' '}
              <small>{held < 1 ? 'после 1-го нажатия' : `${formatCoins(nowWin)} B · ${mult(buttonMultiplier(held))}`}</small>
            </span>
          </button>
        ) : (
          <>
            <button type="button" className="select select--wide hw-stake" onClick={() => setSheet(true)} disabled={busy || frozen}>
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
                <span className="select__text">Брейнроты в ставку (до {MAX_BUTTON_ITEMS})</span>
              )}
              <Icon name="chevronDown" size={18} />
            </button>
            {over ? (
              <button type="button" className="btn btn--primary btn--lg btn--block" onClick={reset}>
                <Icon name="reset" size={20} /> Новый раунд
              </button>
            ) : (
              <button type="button" className="btn btn--primary btn--lg btn--block" disabled={!!startProblem || busy} onClick={() => void start()}>
                {pending === 'start' ? 'Секунду…' : (startProblem ?? `Играть · ${formatCoins(stakeValue)} B`)}
              </button>
            )}
          </>
        )}
        <p className="hint hint--left">
          Поставь брейнротов (до {MAX_BUTTON_ITEMS}) и жми кнопку. Каждое нажатие — шаг вверх по лестнице с шансом {CHANCE}%: множитель растёт, но
          каждый шаг может сжечь ставку. Забрать можно после первого удачного нажатия — самый дорогой брейнрот, что влезает в ставку × множитель, и
          сдача монетами. Сгорело — на баланс приходит {Math.round(BUTTON_CONSOLATION * 100)}% ставки за участие. Выигрыш — до {formatCoins(MAX_BUTTON_PAYOUT)} B.
          Брошенный раунд через 30 минут закрывается сам.
        </p>
      </div>

      <p className="road-fair">
        <Icon name="shield" size={14} /> Честная игра ·{' '}
        {active ? (
          <>
            ключ раунда: хэш <code>{run.hash.slice(0, 12)}…</code>
          </>
        ) : (
          <>
            следующий раунд: хэш <code>{(state.data?.nextHash ?? '').slice(0, 12)}…</code>
          </>
        )}
        {over && run.seed && (
          <>
            {' '}
            · ключ <code>{run.seed.slice(0, 8)}…</code> {verified === true && <span className="road-fair__ok">совпадает ✓</span>}
            {verified === false && <span className="road-fair__bad">не совпадает</span>}
          </>
        )}
      </p>

      {mine.length > 0 && (
        <div className="history" aria-label="Мои раунды">
          {mine.map((m, i) => (
            <span key={`${m.at}-${i}`} className={cx('history__chip', m.won ? 'is-high' : 'is-low')}>
              {m.won ? mult(m.multiplier) : '💥'}
            </span>
          ))}
        </div>
      )}

      <section className="panel hw-top" aria-labelledby="bg-top-title">
        <h2 id="bg-top-title" className="panel__title">
          Лучшие раунды
        </h2>
        {top.length === 0 ? (
          <p className="hint hint--left">Пока никто не забрал выигрыш. Будь первым!</p>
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
                      {t.held} нажатий · {mult(t.multiplier)}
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

      <StakeSheet open={sheet} onClose={() => setSheet(false)} picked={pickedItems.map((p) => p.item.id)} max={MAX_BUTTON_ITEMS} onToggle={toggle} />
      {over && run.status === 'cashed' && run.multiplier >= 6 && fx && <Confetti key={fx.key} count={70} />}
    </section>
  );
}
