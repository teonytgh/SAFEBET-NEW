import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Coin } from '../components/Coin';
import { Confetti } from '../components/Fx';
import { Glyph } from '../components/Glyph';
import { BarrelTop, GooBottle, RimHands, TavernProps, type WedgeView } from '../components/goo/BottleArt';
import { Dock } from '../components/goo/Dock';
import { FairLine, FameBoard, GameHead, ResultBoard, RunChips, StakeTray, reduced } from '../components/goo/G2Bits';
import { useHat } from '../components/goo/hat';
import { Krash, type KrashMood } from '../components/goo/Krash';
import type { InventoryItem } from '../components/InventoryGrid';
import { StakeSheet } from '../components/StakeSheet';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe } from '../api/queries';
import { round2 } from '../../shared/money';
import { BOTTLE_MAX_MULT, BOTTLE_RTP, MAX_BOTTLE_ITEMS, MIN_BOTTLE_STAKE, bottleTileAngle, type BottleBoardView, type BottleSpin } from '../../shared/bottle';
import { cx, formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';
import { MIXED_DEMO, mixesDemo } from '../lib/demo';
import '../styles/goo/bottle.css';

const STATE_KEY = ['bottle'] as const;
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
 * «Goo Park» (2027-01): the prizes are slices of a barrel top, Крашик stands behind it and follows the neck with his eyes.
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
  const bottle = useRef<SVGSVGElement>(null);
  const hat = useHat();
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
      if (el?.animate && !reduced()) {
        const a = el.animate([{ transform: `rotate(${angle.current}deg)` }, { transform: `rotate(${to}deg)` }], {
          duration: SPIN_MS,
          easing: 'cubic-bezier(.12,.7,.18,1)',
          fill: 'forwards',
        });
        await a.finished.catch(() => {});
        el.style.transform = `rotate(${to}deg)`;
        a.cancel();
      } else if (el) el.style.transform = `rotate(${to}deg)`;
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
  const nothing = !me.inventory.some((i) => !i.withdrawalId && catalog.byId.has(i.brainrotId));
  const tileAt = (slot: number) => tiles?.[SLOT_OF.indexOf(slot)];
  const wedges: WedgeView[] = Array.from({ length: 6 }, (_, slot) => {
    const t = tileAt(slot);
    const hit = !!result && SLOT_OF[result.tile] === slot;
    return { tier: t ? `tier-${tierOf(t.price)}` : null, hit, dim: !!result && !hit };
  });
  const mood: KrashMood = spinning ? 'wow' : result ? (result.win ? 'win' : 'sad') : board ? 'idle' : 'sly';
  // He looks where the neck points.
  const look = result ? (bottleTileAngle(SLOT_OF[result.tile]!) * Math.PI) / 180 : null;
  const openStake = () => {
    sfx.tap();
    setSheet(true);
  };

  return (
    <section className="g2-game btl" aria-labelledby="bt-title">
      <GameHead
        id="bt-title"
        title="Бутылочка"
        how="Как крутить"
        steps={[
          { icon: 'bag', title: 'Поставь брейнротов', text: `До ${MAX_BOTTLE_ITEMS} штук. Чем дороже ставка, тем дороже призы на бочке.` },
          { icon: 'target', title: 'Посмотри на бочку', text: 'Шесть призов под твою ставку. На каждом написан его настоящий шанс, зелёный ярлык — приз не дешевле ставки.' },
          { icon: 'bottle', title: 'Крути', text: 'На кого укажет горлышко, тот твой. Сразу в инвентарь.' },
        ]}
        note={
          <>
            Бочка собирается так, что в среднем возвращает <b>{Math.round(BOTTLE_RTP * 100)}% ставки</b>, как кейсы. Самый дорогой приз — до x{BOTTLE_MAX_MULT}. Бутылка
            останавливается ровно там, что выпало на сервере: любую крутку можно проверить в «Честной игре».
          </>
        }
      />

      <div className={cx('btl-scene', spinning && 'is-spinning', result && 'is-over', result?.win && 'is-win')}>
        <TavernProps />
        <span className="btl-sign" aria-hidden="true">
          до <b>x{BOTTLE_MAX_MULT}</b>
        </span>
        <span className="btl-krash" style={look === null ? undefined : ({ '--lx': Math.sin(look).toFixed(2), '--ly': (0.6 - 0.4 * Math.cos(look)).toFixed(2) } as CSSProperties)}>
          <Krash pose="peek" mood={mood} hat={hat} />
        </span>
        <div className="btl-table">
          <BarrelTop wedges={wedges} />
          {Array.from({ length: 6 }, (_, slot) => {
            const t = tileAt(slot);
            const b = t ? catalog.byId.get(t.brainrotId) : undefined;
            const hit = !!result && SLOT_OF[result.tile] === slot;
            const up = !!t && t.price >= (board?.stakeValue ?? result?.stakeValue ?? 0);
            return (
              <div key={slot} className={cx('btl-tile', `btl-tile--${slot}`, hit && 'is-hit', !!result && !hit && 'is-dim', up && 'is-up')}>
                {b && t ? (
                  <>
                    <span className="btl-tile__prize" key={b.id}>
                      <img src={b.image} alt={b.name} decoding="async" draggable={false} />
                      <span className="btl-tile__price">
                        <Coin size={12} /> {formatCoins(t.price)}
                      </span>
                    </span>
                    <span className="btl-tile__chance">{pct(t.chance)}</span>
                  </>
                ) : (
                  <span className="btl-tile__q">{loading ? '…' : '?'}</span>
                )}
              </div>
            );
          })}
          <GooBottle ref={bottle} angle={angle.current} landed={!!result} />
          <RimHands />
        </div>
      </div>

      <div className="g2-side">
        {result && won ? (
          <ResultBoard
            key={fx}
            tone={result.win ? 'win' : 'lose'}
            mood={result.win ? 'win' : 'sad'}
            title={result.win ? 'Окуп! Забирай' : 'Дешевле ставки'}
            prize={won}
            onClose={() => setResult(null)}
          >
            <span className="g2-res__name">{won.name}</span>
            <Coin size={15} /> {formatCoins(won.price)} · ставка {formatCoins(result.stakeValue)}
          </ResultBoard>
        ) : (
          <StakeTray items={pickedItems} max={MAX_BOTTLE_ITEMS} value={stakeValue} disabled={frozen} locked={spinning} empty={nothing} onOpen={openStake} />
        )}
        <RunChips label="Мои крутки" runs={mine.map((m, i) => ({ key: `${m.at}-${i}`, up: m.won, text: `x${(m.value / Math.max(0.01, m.stakeValue)).toFixed(2)}` }))} />
        <FairLine>Бутылка показывает то, что уже выпало по твоему ключу</FairLine>
        <FameBoard
          id="bt-top-title"
          title="Лучшие крутки"
          empty="Пока никто не крутил. Будь первым!"
          rows={top.map((t, i) => ({
            key: `${t.at}-${i}`,
            name: t.name,
            sub: `ставка ${formatCoins(t.stakeValue)} · x${(t.value / Math.max(0.01, t.stakeValue)).toFixed(2)}`,
            value: t.value,
            b: catalog.byId.get(t.brainrotId),
          }))}
        />
      </div>

      <Dock>
        {frozen ? (
          <button type="button" className="btn btn--lg" disabled>
            Аккаунт заморожен — играть нельзя
          </button>
        ) : nothing && !spinning ? (
          <a className="btn btn--primary btn--lg" href="#/">
            <Glyph name="cases" size={28} /> Открыть кейс
          </a>
        ) : !pickedItems.length && !spinning ? (
          <button type="button" className="btn btn--primary btn--lg" onClick={openStake}>
            <Glyph name="plus" size={24} /> {result ? 'Новая ставка' : 'Выбрать ставку'}
          </button>
        ) : (
          <button type="button" className="btn btn--primary btn--lg" disabled={!board || spinning} onClick={() => void spin()}>
            {spinning ? (
              'Крутится…'
            ) : loading || !board ? (
              stakeValue < MIN_BOTTLE_STAKE ? (
                `Ставка — от ${MIN_BOTTLE_STAKE} B`
              ) : loading ? (
                'Раскладываем призы…'
              ) : (
                'Обнови ставку'
              )
            ) : (
              <>
                <Glyph name="bottle" size={28} /> Крутить за {formatCoins(stakeValue)} <Coin size={20} />
              </>
            )}
          </button>
        )}
      </Dock>

      <StakeSheet open={sheet} onClose={() => setSheet(false)} picked={pickedItems.map((p) => p.item.id)} max={MAX_BOTTLE_ITEMS} onToggle={toggle} />
      {result && result.win && won && won.price >= result.stakeValue * 3 && <Confetti key={fx} count={60} />}
    </section>
  );
}
