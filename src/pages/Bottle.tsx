import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Burst, Confetti } from '../components/Fx';
import { Icon } from '../components/Icon';
import type { InventoryItem } from '../components/InventoryGrid';
import { StakeSheet } from '../components/StakeSheet';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe } from '../api/queries';
import { round2 } from '../../shared/money';
import { BOTTLE_MAX_MULT, BOTTLE_RTP, MAX_BOTTLE_ITEMS, MIN_BOTTLE_STAKE, bottleTileAngle, type BottleBoardView, type BottleSpin } from '../../shared/bottle';
import { cx, formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import { MIXED_DEMO, mixesDemo } from '../lib/demo';
import '../styles/games2.css';

const STATE_KEY = ['bottle'] as const;
const MEDALS = ['🥇', '🥈', '🥉'];
const SPIN_MS = 4200;
const pct = (p: number) => `${(p * 100).toFixed(p < 0.01 ? 2 : 1)}%`;
/** Tiles sit in a ring; the board's order is cheapest first, so spread it around (0, 3, 1, 4, 2, 5) for a mixed ring. */
const SLOT_OF = [0, 2, 4, 1, 3, 5];

interface BottleHistory {
  mine: { won: boolean; value: number; stakeValue: number; brainrotId: string; at: number }[];
  top: { name: string; value: number; stakeValue: number; brainrotId: string; at: number }[];
}

/**
 * «Бутылочка» (2026-11-12): six brainrots around a bottle, each with its real chance; the bottle spins and stops on
 * the tile the server rolled (the player's «Честная игра» number). The board is built for the stake and returns 88 %.
 */
export function Bottle() {
  const me = useMe();
  const catalog = useCatalog();
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<BottleHistory>('/api/bottle'), staleTime: 30_000 });
  const [picked, setPicked] = useState<number[]>([]);
  const [sheet, setSheet] = useState(false);
  const [board, setBoard] = useState<BottleBoardView | null>(null);
  const [loading, setLoading] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<BottleSpin | null>(null);
  const [fx, setFx] = useState(0);
  const bottle = useRef<HTMLImageElement>(null);
  const angle = useRef(0);

  const frozen = !!me.user.frozen;
  const pickedItems = picked.flatMap((id) => {
    const item = me.inventory.find((i) => i.id === id && !i.withdrawalId);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const stakeValue = round2(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const key = pickedItems.map((p) => p.item.id).join(',');

  // A fresh board for every new stake (after a short pause so ticking several brainrots asks once).
  useEffect(() => {
    if (spinning) return;
    setBoard(null);
    if (!pickedItems.length || stakeValue < MIN_BOTTLE_STAKE) return;
    let alive = true;
    const t = window.setTimeout(() => {
      setLoading(true);
      api<BottleBoardView>('/api/bottle/board', { method: 'POST', body: { itemIds: pickedItems.map((p) => p.item.id) } })
        .then((b) => alive && setBoard(b))
        .catch((e) => alive && toast(errorMessage(e), 'error'))
        .finally(() => alive && setLoading(false));
    }, 350);
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggle(item: InventoryItem) {
    if (spinning) return;
    setResult(null);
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
    if (pickedItems.length >= MAX_BOTTLE_ITEMS) {
      sfx.error();
      toast(`В ставку — до ${MAX_BOTTLE_ITEMS} брейнротов`);
      return;
    }
    sfx.tap();
    setPicked((l) => [...l.filter((id) => pickedItems.some((p) => p.item.id === id)), item.id]);
  }

  async function spin() {
    if (!board || spinning || frozen) return;
    setSpinning(true);
    setResult(null);
    sfx.press('cta');
    try {
      const r = await act<BottleSpin>('/api/bottle/spin', { boardId: board.id, itemIds: pickedItems.map((p) => p.item.id) });
      const res = r.result;
      // Turn to the rolled tile: several full turns, then exactly its angle (no near-miss, no settle-back).
      const slot = SLOT_OF[res.tile]!;
      const base = Math.ceil(angle.current / 360) * 360;
      const to = base + 360 * 6 + bottleTileAngle(slot);
      const el = bottle.current;
      const growl = sfx.spinGrowl();
      growl.set(1);
      if (el?.animate) {
        const a = el.animate([{ transform: `rotate(${angle.current}deg)` }, { transform: `rotate(${to}deg)` }], {
          duration: SPIN_MS,
          easing: 'cubic-bezier(.12,.7,.18,1)',
          fill: 'forwards',
        });
        await a.finished.catch(() => {});
        el.style.transform = `rotate(${to}deg)`;
        a.cancel();
      }
      growl.stop();
      angle.current = to;
      setMe(r.me);
      setResult(res);
      setFx(Date.now());
      setPicked([]);
      if (res.win) {
        sfx.win();
        haptic('success');
      } else {
        sfx.lose();
        haptic('error');
      }
      void queryClient.invalidateQueries({ queryKey: STATE_KEY });
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      setBoard(null);
      setPicked((l) => [...l]);
    } finally {
      setSpinning(false);
    }
  }

  const tiles = board?.tiles ?? result?.board ?? null;
  const won = result ? catalog.byId.get(result.board[result.tile]!.brainrotId) ?? null : null;
  const top = state.data?.top ?? [];
  const mine = state.data?.mine ?? [];
  const problem = frozen
    ? 'Аккаунт заморожен — играть нельзя'
    : !pickedItems.length
      ? 'Выбери брейнротов в ставку'
      : loading
        ? 'Собираем бутылочку…'
        : !board
          ? 'Обнови ставку'
          : null;

  return (
    <section className="game btl-game" aria-labelledby="bt-title">
      <div className="road-head">
        <h1 id="bt-title" className="page-title">
          Бутылочка
        </h1>
        <span className="road-head__tag">
          <Icon name="bolt" size={14} /> 6 брейнротов · до x{BOTTLE_MAX_MULT}
        </span>
      </div>

      <div className="bt-table">
        {Array.from({ length: 6 }, (_, slot) => {
          const i = SLOT_OF.indexOf(slot);
          const t = tiles?.[i];
          const b = t ? catalog.byId.get(t.brainrotId) : undefined;
          const hit = result && result.tile === i;
          return (
            <div key={slot} className={cx('bt-tile', `bt-tile--${slot}`, hit && 'is-hit', result && !hit && 'is-dim', t && t.price >= stakeValue && 'is-up')}>
              {b ? (
                <>
                  <BrainrotThumb brainrot={b} size={48} />
                  <small>
                    <Coin size={10} /> {formatCoins(t!.price)}
                  </small>
                  <span className="bt-tile__chance">{pct(t!.chance)}</span>
                </>
              ) : (
                <span className="bt-tile__empty">?</span>
              )}
            </div>
          );
        })}
        <img ref={bottle} className="bt-bottle" src="/games/bottle.webp" alt="" draggable={false} style={{ transform: `rotate(${angle.current}deg)` }} />
        {result && fx > 0 && result.win && <Burst key={fx} count={22} spread={0.7} />}
      </div>

      {result && won && (
        <div className={cx('bt-result', result.win ? 'is-won' : 'is-lost')}>
          <BrainrotThumb brainrot={won} size={44} />
          <span>
            <b>{won.name}</b>
            <small>
              <Coin size={11} /> {formatCoins(won.price)} · ставка {formatCoins(result.stakeValue)}
            </small>
          </span>
          <span className="bt-result__tag">{result.win ? 'Окуп!' : 'В инвентаре'}</span>
        </div>
      )}

      <div className="bet-panel road-panel">
        <button type="button" className="select select--wide hw-stake" onClick={() => setSheet(true)} disabled={spinning || frozen}>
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
            <span className="select__text">Брейнроты в ставку (до {MAX_BOTTLE_ITEMS})</span>
          )}
          <Icon name="chevronDown" size={18} />
        </button>
        <button type="button" className="btn btn--primary btn--lg btn--block" disabled={!!problem || spinning} onClick={() => void spin()}>
          {spinning ? 'Крутится…' : (problem ?? `Крутить · ${formatCoins(stakeValue)} B`)}
        </button>
        <p className="hint hint--left">
          Поставь брейнротов (до {MAX_BOTTLE_ITEMS}) — вокруг бутылки появятся 6 брейнротов под твою ставку, у каждого написан его настоящий шанс.
          Крути: на кого укажет горлышко, тот твой. Доска собирается так, что в среднем возвращает {Math.round(BOTTLE_RTP * 100)}% ставки — как кейсы;
          самый дорогой — до x{BOTTLE_MAX_MULT}. Бутылка останавливается ровно там, что выпало на сервере («Честная игра» в Настройках).
        </p>
      </div>

      {mine.length > 0 && (
        <div className="history" aria-label="Мои крутки">
          {mine.map((m, i) => (
            <span key={`${m.at}-${i}`} className={cx('history__chip', m.won ? 'is-high' : 'is-low')}>
              x{(m.value / Math.max(0.01, m.stakeValue)).toFixed(2)}
            </span>
          ))}
        </div>
      )}

      <section className="panel hw-top" aria-labelledby="bt-top-title">
        <h2 id="bt-top-title" className="panel__title">
          Лучшие крутки
        </h2>
        {top.length === 0 ? (
          <p className="hint hint--left">Пока никто не крутил. Будь первым!</p>
        ) : (
          <ol className="hw-top__list">
            {top.map((t, i) => {
              const b = catalog.byId.get(t.brainrotId);
              return (
                <li key={`${t.at}-${i}`} className={cx('hw-top__row', i < 3 && 'is-podium')}>
                  <span className="hw-top__rank">{MEDALS[i] ?? i + 1}</span>
                  <span className="hw-top__who">
                    <b>{t.name}</b>
                    <small>
                      ставка {formatCoins(t.stakeValue)} · x{(t.value / Math.max(0.01, t.stakeValue)).toFixed(2)}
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

      <StakeSheet open={sheet} onClose={() => setSheet(false)} picked={pickedItems.map((p) => p.item.id)} max={MAX_BOTTLE_ITEMS} onToggle={toggle} />
      {result && result.win && won && won.price >= result.stakeValue * 3 && <Confetti key={fx} count={60} />}
    </section>
  );
}
