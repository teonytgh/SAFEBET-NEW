import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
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
  CHESTS,
  CHEST_SAFE,
  CHEST_TRAPS,
  MAX_CHEST_ITEMS,
  MAX_CHEST_PAYOUT,
  chestMessage,
  chestMultiplier,
  nextOpenProblem,
  nextSafeChance,
  trapsFromDigests,
  type ChestRun,
  type ChestState,
} from '../../shared/chests';
import { cx, formatCoins } from '../lib/format';
import { sha256Hex } from '../lib/halloween';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import { MIXED_DEMO, mixesDemo } from '../lib/demo';
import '../styles/games3.css';

const STATE_KEY = ['chests'] as const;
const MEDALS = ['🥇', '🥈', '🥉'];
const mult = (x: number) => `x${x.toFixed(2)}`;
const LADDER = Array.from({ length: CHEST_SAFE }, (_, i) => chestMultiplier(i + 1));

/**
 * «Сундуки Сэмми» (2026-11-14): Sammyni lays out six chests, two hide Meowl the mimic. Stake brainrots, open chests
 * one by one — every safe one shows the brainrot the prize is worth now —, take it whenever you like; a mimic burns
 * the stake. The ladder above shows each step's multiplier and the real chance of the next chest being safe.
 */
export function Chests() {
  const me = useMe();
  const catalog = useCatalog();
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<ChestState>('/api/chests'), staleTime: 30_000 });
  const [picked, setPicked] = useState<number[]>([]);
  const [sheet, setSheet] = useState(false);
  const [pending, setPending] = useState<'start' | number | 'cash' | null>(null);
  const [run, setRun] = useState<ChestRun | null>(null);
  const [fx, setFx] = useState<{ kind: 'trap' | 'win' | 'safe'; key: number } | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);

  const serverRun = state.data?.run ?? null;
  useEffect(() => {
    if (serverRun && (!run || run.id !== serverRun.id)) setRun(serverRun);
  }, [serverRun]); // eslint-disable-line react-hooks/exhaustive-deps

  // Provably fair: the revealed key hashes to what was shown, and lays exactly these traps.
  useEffect(() => {
    if (!run?.seed || !run.traps) return;
    let alive = true;
    const { seed, hash, traps } = run;
    Promise.all([sha256Hex(seed), ...Array.from({ length: CHESTS }, (_, i) => sha256Hex(chestMessage(seed, i)))])
      .then(([h, ...d]) => {
        const t = trapsFromDigests(d);
        if (alive) setVerified(h === hash && t.join() === traps.join());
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
  const opened = run?.picks.length ?? 0;
  const nowWin = floor2(stakeValue * chestMultiplier(opened));
  // What each step pays: the dearest brainrot that fits + change (what a safe chest reveals).
  const prizes = useMemo(() => LADDER.map((m) => payoutFor(stakeValue * m, catalog.targets)), [stakeValue, catalog.targets]);

  const startProblem = frozen
    ? 'Аккаунт заморожен — играть нельзя'
    : stakeValue <= 0
      ? 'Выбери брейнротов в ставку'
      : nextOpenProblem(0, stakeValue)
        ? `Ставка слишком большая: выигрыш до ${formatCoins(MAX_CHEST_PAYOUT)} B`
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
    if (pickedItems.length >= MAX_CHEST_ITEMS) {
      sfx.error();
      toast(`В ставку — до ${MAX_CHEST_ITEMS} брейнротов`);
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
    if (e instanceof ApiError && ['no_run', 'run_active', 'limit', 'taken'].includes(e.code)) void queryClient.invalidateQueries({ queryKey: STATE_KEY });
  }

  async function start() {
    if (busy || startProblem || active) return;
    setPending('start');
    try {
      const r = await act<{ run: ChestRun; nextHash: string }>('/api/chests/start', { itemIds: pickedItems.map((p) => p.item.id) });
      setMe(r.me);
      setPicked([]);
      setFx(null);
      setVerified(null);
      setRun(r.result.run);
      sfx.whoosh();
      queryClient.setQueryData<ChestState>(STATE_KEY, (old) => (old ? { ...old, nextHash: r.result.nextHash, run: r.result.run } : old));
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  async function open(i: number) {
    if (busy || !active || run.picks.includes(i)) return;
    setPending(i);
    sfx.press('cta');
    haptic('tap');
    try {
      const r = await act<{ run: ChestRun; trapped: boolean }>('/api/chests/open', { chest: i });
      const next = r.result.run;
      setRun(next);
      setMe(r.me);
      if (r.result.trapped) {
        setFx({ kind: 'trap', key: Date.now() });
        sfx.boom();
        sfx.lose();
        haptic('error');
        finish(next);
      } else if (next.status === 'cashed') {
        won(next);
      } else {
        setFx({ kind: 'safe', key: Date.now() });
        sfx.chime(Math.min(next.picks.length + 1, 7));
        haptic('tap');
      }
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  async function cashout() {
    if (busy || !active || opened < 1) return;
    setPending('cash');
    try {
      const r = await act<{ run: ChestRun }>('/api/chests/cashout');
      setMe(r.me);
      won(r.result.run);
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  function won(r: ChestRun) {
    setRun(r);
    setFx({ kind: 'win', key: Date.now() });
    if (r.multiplier >= 4) sfx.bigWin();
    else sfx.cashout();
    haptic('success');
    finish(r);
  }

  function finish(r: ChestRun) {
    queryClient.setQueryData<ChestState>(STATE_KEY, (old) =>
      old
        ? {
            ...old,
            run: null,
            mine: [
              { picks: r.picks.length, won: r.status === 'cashed', multiplier: r.status === 'cashed' ? r.multiplier : 0, value: r.payout?.value ?? 0, stakeValue: r.stakeValue, at: Date.now() },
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

  return (
    <section className="game chests-game" aria-labelledby="ch-title">
      <div className="road-head">
        <h1 id="ch-title" className="page-title">
          Сундуки Сэмми
        </h1>
        <span className="road-head__tag">
          <Icon name="gift" size={14} /> {CHESTS} сундуков · {CHEST_TRAPS} мимика · до {mult(LADDER[LADDER.length - 1]!)}
        </span>
      </div>

      <ol className="ch-ladder" aria-label="Множители">
        {LADDER.map((m, i) => {
          const k = i + 1;
          const p = prizes[i]!;
          return (
            <li key={k} className={cx('ch-step', k <= opened && 'is-done', k === opened && 'is-here', active && k === opened + 1 && 'is-next')}>
              <b>{mult(m)}</b>
              {p.brainrot ? <BrainrotThumb brainrot={p.brainrot} size={34} /> : <Coin size={22} />}
              <small>{Math.round(nextSafeChance(i) * 100)}%</small>
            </li>
          );
        })}
      </ol>

      <div className={cx('ch-stage', fx?.kind === 'trap' && 'is-trap', over && run.status === 'cashed' && 'is-won')} key={fx?.kind === 'trap' ? fx.key : 'stage'}>
        <img className="ch-host" src="/brainrots/sammyni-fatini.webp" alt="" width={84} height={84} />
        <p className="ch-say">
          {active
            ? opened === 0
              ? 'Выбирай любой сундук…'
              : `Неплохо! ${mult(chestMultiplier(opened))} уже твои. Рискнёшь ещё?`
            : over
              ? run.status === 'cashed'
                ? 'Забирай — заслужил!'
                : 'Ха! Это был мимик Meowl.'
              : 'Ставь брейнротов — и открывай мои сундуки.'}
        </p>
        <div className="ch-grid">
          {Array.from({ length: CHESTS }, (_, i) => {
            const isOpen = run?.picks.includes(i) ?? false;
            const step = run ? run.picks.indexOf(i) : -1;
            const isTrap = over && (run.traps?.includes(i) ?? false);
            const isBust = run?.bust === i;
            const reveal = isOpen || (over && run.traps !== null);
            const pay = step >= 0 ? prizes[step] : null;
            return (
              <button
                key={i}
                type="button"
                className={cx('ch-chest', isOpen && 'is-open', isTrap && 'is-trap', isBust && 'is-bust', reveal && !isOpen && !isTrap && 'is-dim', pending === i && 'is-pending')}
                onClick={() => void open(i)}
                disabled={!active || isOpen || busy}
                aria-label={isOpen ? `Сундук ${i + 1}: открыт` : `Открыть сундук ${i + 1}`}
              >
                <span className="ch-chest__lid" aria-hidden="true" />
                <span className="ch-chest__box" aria-hidden="true" />
                {isOpen && pay && (
                  <span className="ch-chest__loot">
                    {pay.brainrot ? <BrainrotThumb brainrot={pay.brainrot} size={44} /> : <Coin size={28} />}
                    <small>{mult(chestMultiplier(step + 1))}</small>
                  </span>
                )}
                {isTrap && (
                  <span className="ch-chest__mimic">
                    <img src="/sky/meowl-face.webp" alt="" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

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
              <span className="road-result__title">Мимик на {run.picks.length + 1}-м сундуке</span>
            )}
            <span className="road-result__hint">Нажми — новый раунд</span>
          </button>
        )}
      </div>

      <dl className="up-summary road-summary">
        <div>
          <dt>Сейчас</dt>
          <dd className="is-green">
            {active && opened > 0 ? (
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
          <dd className="is-gold">{!over && opened < CHEST_SAFE ? mult(chestMultiplier(opened + 1)) : '—'}</dd>
        </div>
        <div>
          <dt>Шанс сундука</dt>
          <dd className="is-red">{!over && opened < CHEST_SAFE ? `${Math.round(nextSafeChance(opened) * 100)}%` : '—'}</dd>
        </div>
      </dl>

      <div className="bet-panel road-panel">
        {active ? (
          <button type="button" className="btn btn--lg btn--block road-cash" disabled={busy || opened < 1} onClick={cashout}>
            <span>
              Забрать <small>{opened < 1 ? 'после 1-го сундука' : `${formatCoins(nowWin)} B · ${mult(chestMultiplier(opened))}`}</small>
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
                <span className="select__text">Брейнроты в ставку (до {MAX_CHEST_ITEMS})</span>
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
          Поставь брейнротов (до {MAX_CHEST_ITEMS}) — Сэмми раскладывает {CHESTS} сундуков, в {CHEST_TRAPS} из них прячется мимик. Открывай по одному:
          каждый целый сундук поднимает выигрыш ({LADDER.map(mult).join(' → ')}), мимик сжигает ставку. Забрать можно после первого сундука —
          самый дорогой брейнрот, что влезает в выигрыш, и сдача монетами. Шанс над каждым шагом — настоящий. Брошенный раунд через 30 минут
          закрывается сам.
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
              {m.won ? mult(m.multiplier) : '😼'}
            </span>
          ))}
        </div>
      )}

      <section className="panel hw-top" aria-labelledby="ch-top-title">
        <h2 id="ch-top-title" className="panel__title">
          Лучшие за неделю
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
                    <small>{mult(t.multiplier)}</small>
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

      <StakeSheet open={sheet} onClose={() => setSheet(false)} picked={pickedItems.map((p) => p.item.id)} max={MAX_CHEST_ITEMS} onToggle={toggle} />
      {over && run.status === 'cashed' && run.multiplier >= 4 && fx && <Confetti key={fx.key} count={70} />}
    </section>
  );
}
