import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Burst, Confetti, CountUp } from '../components/Fx';
import { Icon } from '../components/Icon';
import { InventoryGrid, type InventoryItem } from '../components/InventoryGrid';
import { Sheet } from '../components/Sheet';
import { ApiError, api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe, type Me } from '../api/queries';
import { round2 } from '../../shared/money';
import {
  BOT_SHARE,
  FLIP_RANGE,
  FLIP_SIDE_NAME,
  MAX_FLIP_ITEMS,
  MAX_FLIP_VALUE,
  MIN_FLIP_VALUE,
  botStake,
  flipMessage,
  flipSide,
  inFlipRange,
  otherSide,
  type FlipSide,
  type FlipView,
  type FlipsState,
} from '../../shared/flip';
import type { Brainrot } from '../../shared/types';
import { cx, formatCoins } from '../lib/format';
import { sha256Hex } from '../lib/halloween';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';

const KEY = ['flips'] as const;
const TOSS_MS = 2600;
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The coin: a red B on one face, a blue C on the other, a gold rim; `face` turns the C side up. */
function CoinFace({ side }: { side: FlipSide }) {
  return (
    <span className={cx('fl-face', `fl-face--${side}`)} aria-hidden="true">
      <span className="fl-face__ring" />
      <b>{FLIP_SIDE_NAME[side]}</b>
    </span>
  );
}

function SideChip({ side, small }: { side: FlipSide; small?: boolean }) {
  return (
    <span className={cx('fl-side', `fl-side--${side}`, small && 'fl-side--sm')} aria-label={`Сторона ${FLIP_SIDE_NAME[side]}`}>
      {FLIP_SIDE_NAME[side]}
    </span>
  );
}

function Thumbs({ ids, byId, size = 30 }: { ids: string[]; byId: Map<string, Brainrot>; size?: number }) {
  return (
    <span className="fl-thumbs">
      {ids.slice(0, 5).map((id, i) => {
        const b = byId.get(id);
        return b ? <BrainrotThumb key={`${id}-${i}`} brainrot={b} size={size} /> : null;
      })}
    </span>
  );
}

/**
 * The arena's coin. Idle it hovers and turns slowly; given a flip it is tossed — up, several turns, down — and lands on
 * the side the server rolled (transform only, Web Animations).
 */
function Arena({ toss, onLanded }: { toss: { flip: FlipView; key: number } | null; onLanded: () => void }) {
  const coin = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);
  const landed = useRef(onLanded);
  landed.current = onLanded;

  useEffect(() => {
    if (!toss || !coin.current) return;
    // Reduced motion: one short half-turn instead of the toss.
    const quiet = calm();
    const end = (quiet ? 360 : 360 * 7) + (toss.flip.result === 'c' ? 180 : 0);
    const duration = quiet ? 500 : TOSS_MS;
    const anim = coin.current.animate(
      [
        { transform: 'translateY(0) rotateX(0deg) scale(1)' },
        { transform: `translateY(${quiet ? 0 : -110}px) rotateX(${end * 0.55}deg) scale(${quiet ? 1 : 1.18})`, offset: 0.45 },
        { transform: `translateY(6px) rotateX(${end - 8}deg) scale(1)`, offset: 0.9 },
        { transform: `translateY(0) rotateX(${end}deg) scale(1)` },
      ],
      { duration, easing: 'cubic-bezier(0.25, 0.7, 0.25, 1)', fill: 'forwards' },
    );
    shadow.current?.animate(
      [{ transform: 'scale(1)', opacity: 0.55 }, { transform: 'scale(0.45)', opacity: 0.2, offset: 0.45 }, { transform: 'scale(1)', opacity: 0.55 }],
      { duration, easing: 'cubic-bezier(0.25, 0.7, 0.25, 1)' },
    );
    sfx.whoosh();
    sfx.coinToss(duration / 1000);
    haptic('tap');
    anim.onfinish = () => landed.current();
    return () => anim.cancel();
  }, [toss]);

  return (
    <div className={cx('fl-arena', toss ? 'is-tossing' : 'is-idle')} aria-hidden="true">
      <span className="fl-arena__light" />
      <span className="fl-arena__shadow" ref={shadow} />
      <div className="fl-coin" ref={coin} key={toss?.key ?? 'idle'}>
        <CoinFace side="b" />
        <span className="fl-coin__back">
          <CoinFace side="c" />
        </span>
      </div>
    </div>
  );
}

/**
 * «BrainFlip»: CoinFlip on brainrots. Open a flip (side B or C), someone joins with a stake within ±10 %, the coin
 * decides and the winner takes both stakes — or play the bot, which stakes a little less (that's the house's cut).
 */
export function Flip() {
  const me = useMe();
  const catalog = useCatalog();
  const state = useQuery({
    queryKey: KEY,
    queryFn: () => api<FlipsState>('/api/flips'),
    // Waiting for an opponent: look more often (a live ping comes too when someone joins).
    refetchInterval: (q) => (q.state.data?.mine ? 2500 : 5000),
  });
  const [side, setSide] = useState<FlipSide>('b');
  const [picked, setPicked] = useState<number[]>([]);
  const [sheet, setSheet] = useState<{ mode: 'create' } | { mode: 'join'; flip: FlipView } | null>(null);
  const [joinPicked, setJoinPicked] = useState<number[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  /** The flip being tossed or whose result is on screen. */
  const [toss, setToss] = useState<{ flip: FlipView; key: number } | null>(null);
  const [landed, setLanded] = useState(false);
  const [verified, setVerified] = useState<boolean | null>(null);
  const waiting = useRef<number | null>(null);
  const unapplied = useRef<Me | null>(null);

  useEffect(
    () => () => {
      if (unapplied.current) setMe(unapplied.current);
    },
    [],
  );

  const data = state.data;
  const mine = data?.mine ?? null;
  const frozen = !!me.user.frozen;

  // Someone joined my flip (or the tick cancelled it): toss it here too.
  useEffect(() => {
    if (!data) return;
    if (mine) {
      waiting.current = mine.id;
      return;
    }
    const id = waiting.current;
    if (id === null) return;
    waiting.current = null;
    const done = data.myRecent.find((f) => f.id === id);
    if (done) start(done);
    else toast('Флип закрыт — брейнроты вернулись в инвентарь', 'info');
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Provably fair: the revealed key hashes to what was shown, and the coin follows from it.
  useEffect(() => {
    const f = toss?.flip;
    if (!f?.key || f.joinerTag === null) return;
    let alive = true;
    Promise.all([sha256Hex(f.key), sha256Hex(flipMessage(f.key, f.joinerTag))])
      .then(([h, d]) => alive && setVerified(h === f.hash && flipSide(d) === f.result))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [toss]);

  function pickedOf(ids: number[]) {
    return ids.flatMap((id) => {
      const item = me.inventory.find((i) => i.id === id && !i.withdrawalId);
      const b = item ? catalog.byId.get(item.brainrotId) : undefined;
      return item && b ? [{ item, b }] : [];
    });
  }
  const createItems = pickedOf(picked);
  const createValue = round2(createItems.reduce((s, p) => s + p.b.price, 0));
  const joinItems = pickedOf(joinPicked);
  const joinValue = round2(joinItems.reduce((s, p) => s + p.b.price, 0));
  const botOffer = mine ? botStake(mine.creatorValue, catalog.active) : null;

  const createProblem = frozen
    ? 'Аккаунт заморожен — играть нельзя'
    : createValue < MIN_FLIP_VALUE
      ? 'Выбери брейнротов в ставку'
      : createValue > MAX_FLIP_VALUE
        ? `Ставка — до ${formatCoins(MAX_FLIP_VALUE)} B`
        : null;

  function toggle(list: number[], set: (ids: number[]) => void, item: InventoryItem) {
    if (list.includes(item.id)) {
      sfx.tap();
      set(list.filter((id) => id !== item.id));
      return;
    }
    const valid = pickedOf(list);
    if (valid.length >= MAX_FLIP_ITEMS) {
      sfx.error();
      toast(`В ставку — до ${MAX_FLIP_ITEMS} брейнротов`);
      return;
    }
    sfx.tap();
    set([...valid.map((p) => p.item.id), item.id]);
  }

  function onError(e: unknown) {
    sfx.error();
    toast(errorMessage(e), 'error');
    if (e instanceof ApiError && ['taken', 'offer_changed', 'flip_open', 'out_of_range', 'not_found'].includes(e.code)) void queryClient.invalidateQueries({ queryKey: KEY });
  }

  function start(flip: FlipView) {
    setLanded(false);
    setVerified(null);
    setToss({ flip, key: Date.now() });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function onLanded() {
    setLanded(true);
    if (unapplied.current) {
      setMe(unapplied.current);
      unapplied.current = null;
    }
    const f = toss?.flip;
    if (!f) return;
    const iWon = (f.winner === 'creator' && f.mine === 'creator') || (f.winner === 'joiner' && f.mine === 'joiner');
    sfx.coin();
    if (iWon) {
      if (f.creatorValue + f.joinerValue >= 1000) sfx.bigWin();
      else sfx.win();
      haptic('success');
    } else {
      sfx.lose();
      haptic('error');
    }
    void queryClient.invalidateQueries({ queryKey: KEY });
  }

  async function create() {
    if (pending || createProblem) return;
    setPending('create');
    try {
      const r = await act<{ flip: FlipView }>('/api/flips', { side, itemIds: createItems.map((p) => p.item.id) });
      setMe(r.me);
      setPicked([]);
      setSheet(null);
      waiting.current = r.result.flip.id;
      queryClient.setQueryData<FlipsState>(KEY, (old) => (old ? { ...old, mine: r.result.flip } : old));
      sfx.press();
      haptic('tap');
      toast('Флип открыт — ждём соперника', 'success');
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  async function play(path: string, body: unknown, label: string) {
    if (pending) return;
    setPending(label);
    try {
      const r = await act<{ flip: FlipView }>(path, body);
      unapplied.current = r.me;
      waiting.current = null;
      // The flip is played: it leaves «Твой флип» and the lobby at once.
      queryClient.setQueryData<FlipsState>(KEY, (old) =>
        old ? { ...old, mine: old.mine?.id === r.result.flip.id ? null : old.mine, open: old.open.filter((f) => f.id !== r.result.flip.id) } : old,
      );
      setSheet(null);
      setJoinPicked([]);
      start(r.result.flip);
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  async function cancel() {
    if (!mine || pending) return;
    setPending('cancel');
    try {
      const r = await act<{ flip: FlipView }>(`/api/flips/${mine.id}/cancel`);
      setMe(r.me);
      waiting.current = null;
      queryClient.setQueryData<FlipsState>(KEY, (old) => (old ? { ...old, mine: null } : old));
      sfx.tap();
      toast('Флип отменён — брейнроты вернулись', 'info');
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  const shown = toss?.flip ?? null;
  const iWon = !!shown && landed && ((shown.winner === 'creator' && shown.mine === 'creator') || (shown.winner === 'joiner' && shown.mine === 'joiner'));
  const pot = shown ? round2(shown.creatorValue + shown.joinerValue) : 0;
  const joinFlip = sheet?.mode === 'join' ? sheet.flip : null;
  const joinOk = !!joinFlip && inFlipRange(joinFlip.creatorValue, joinValue);
  const open = data?.open ?? [];
  const recent = data?.recent ?? [];
  const bigWin = iWon && !!shown && [...shown.creatorItems, ...shown.joinerItems].some((id) => ['legendary', 'secret'].includes(tierOf(catalog.byId.get(id)?.price ?? 0)));

  return (
    <section className="game fl" aria-labelledby="fl-title">
      <div className="road-head">
        <h1 id="fl-title" className="page-title">
          BrainFlip
        </h1>
        <span className="road-head__tag">
          <Icon name="flip" size={14} /> 50 / 50 · банк победителю
        </span>
      </div>

      <div className={cx('fl-stage', shown && landed && (iWon ? 'is-win' : 'is-lose'))}>
        <Arena toss={toss} onLanded={onLanded} />
        {shown ? (
          <div className="fl-duel" role="status">
            <FlipSeat flip={shown} who="creator" landed={landed} byId={catalog.byId} />
            <span className="fl-duel__vs">VS</span>
            <FlipSeat flip={shown} who="joiner" landed={landed} byId={catalog.byId} />
          </div>
        ) : (
          <p className="fl-stage__hint">
            {mine ? 'Твой флип ждёт соперника — или сыграй с ботом' : 'Выбери сторону монеты и поставь брейнротов — или зайди в чужой флип ниже'}
          </p>
        )}
        {shown && landed && (
          <button type="button" className={cx('fl-result', iWon ? 'is-win' : 'is-lose')} onClick={() => setToss(null)}>
            {iWon && <Burst count={30} spread={1} />}
            <span className="fl-result__title">
              {shown.mine === null ? `Выпала ${FLIP_SIDE_NAME[shown.result!]}` : iWon ? 'Ты забрал банк!' : `Выпала ${FLIP_SIDE_NAME[shown.result!]} — не повезло`}
            </span>
            <span className="fl-result__pot">
              {iWon ? '+' : shown.mine ? '−' : ''}
              <CountUp to={iWon ? pot : shown.mine === 'joiner' ? shown.joinerValue : shown.creatorValue} format={formatCoins} /> <Coin size={16} />
            </span>
            <span className="fl-result__hint">Нажми, чтобы закрыть</span>
          </button>
        )}
      </div>

      {mine ? (
        <section className="panel fl-mine" aria-labelledby="fl-mine-title">
          <div className="fl-mine__head">
            <h2 id="fl-mine-title" className="panel__title">
              Твой флип
            </h2>
            <SideChip side={mine.side} />
          </div>
          <div className="fl-mine__stake">
            <Thumbs ids={mine.creatorItems} byId={catalog.byId} size={36} />
            <span className="fl-value">
              <Coin size={14} /> {formatCoins(mine.creatorValue)}
            </span>
          </div>
          <p className="fl-wait">
            <span className="fl-wait__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            Ждём соперника: зайти можно ставкой {formatCoins(mine.range.min)}–{formatCoins(mine.range.max)} B
          </p>
          <div className="fl-mine__actions">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              disabled={!botOffer || !!pending || frozen}
              onClick={() => botOffer && void play(`/api/flips/${mine.id}/bot`, { expect: botOffer.value }, 'bot')}
            >
              <span>
                <b className="fl-mine__label">
                  <Icon name="bot" size={16} /> С ботом
                </b>
                <small>{botOffer ? `бот ставит ${formatCoins(botOffer.value)} B` : 'бот не подберёт ставку'}</small>
              </span>
            </button>
            <button type="button" className="btn btn--ghost btn--lg" disabled={!!pending} onClick={cancel}>
              <span>
                Отменить
                <small>ставка назад</small>
              </span>
            </button>
          </div>
          {botOffer && (
            <p className="fl-bot">
              <Icon name="bot" size={14} /> Ставка бота:
              <Thumbs ids={botOffer.items.map((b) => b.id)} byId={catalog.byId} size={24} />
              <span>
                — он всегда ставит до {Math.round(BOT_SHARE * 100)}% твоей суммы, это комиссия. С живым игроком ставки равны.
              </span>
            </p>
          )}
        </section>
      ) : (
        <section className="bet-panel fl-create" aria-label="Новый флип">
          <div className="fl-pick" role="radiogroup" aria-label="Сторона монеты">
            {(['b', 'c'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={side === s}
                className={cx('fl-pick__opt', `fl-pick__opt--${s}`, side === s && 'is-on')}
                onClick={() => {
                  sfx.tap();
                  setSide(s);
                }}
              >
                <span className="fl-pick__coin">
                  <CoinFace side={s} />
                </span>
                <span>Сторона {FLIP_SIDE_NAME[s]}</span>
              </button>
            ))}
          </div>
          <button type="button" className="select select--wide hw-stake" onClick={() => setSheet({ mode: 'create' })} disabled={!!pending || frozen}>
            {createItems.length ? (
              <>
                <span className="hw-stake__thumbs">
                  {createItems.map((p) => (
                    <BrainrotThumb key={p.item.id} brainrot={p.b} size={30} />
                  ))}
                </span>
                <span className="select__text">{createItems.length === 1 ? createItems[0]!.b.name : `${createItems.length} брейнрота`}</span>
                <span className="select__price">
                  <Coin size={13} /> {formatCoins(createValue)}
                </span>
              </>
            ) : (
              <span className="select__text">Брейнроты в ставку (до {MAX_FLIP_ITEMS})</span>
            )}
            <Icon name="chevronDown" size={18} />
          </button>
          <button type="button" className="btn btn--primary btn--lg btn--block" disabled={!!createProblem || !!pending} onClick={create}>
            {pending === 'create' ? 'Секунду…' : (createProblem ?? `Открыть флип · ${formatCoins(createValue)} B`)}
          </button>
          <p className="hint hint--left">
            Ты ставишь брейнротов и выбираешь сторону. Соперник заходит ставкой ±{Math.round(FLIP_RANGE * 100)}% от твоей и получает другую сторону.
            Монета 50/50 — победитель забирает всех брейнротов обоих. Никого нет — сыграй с ботом. Флип без соперника через 30 минут
            закроется сам, брейнроты вернутся.
          </p>
        </section>
      )}

      <section className="panel fl-lobby" aria-labelledby="fl-lobby-title">
        <h2 id="fl-lobby-title" className="panel__title">
          Открытые флипы <span className="fl-count">{open.length}</span>
        </h2>
        {open.length === 0 ? (
          <p className="hint hint--left">Пока никто не ждёт. Открой свой флип — первым зайдёт соперник или бот.</p>
        ) : (
          <ul className="fl-list">
            {open.map((f) => (
              <li key={f.id} className="fl-row">
                <Avatar user={{ name: f.creator.name, photoUrl: f.creator.photoUrl }} size={36} />
                <span className="fl-row__who">
                  <b>{f.creator.name}</b>
                  <Thumbs ids={f.creatorItems} byId={catalog.byId} size={22} />
                </span>
                <span className="fl-row__side">
                  <SideChip side={f.side} small />
                </span>
                <button
                  type="button"
                  className="btn btn--primary btn--sm fl-row__join"
                  disabled={!!pending || frozen || !!mine}
                  onClick={() => {
                    setJoinPicked([]);
                    setSheet({ mode: 'join', flip: f });
                  }}
                  aria-label={`Зайти во флип ${f.creator.name} на ${formatCoins(f.creatorValue)} B`}
                >
                  <Coin size={12} /> {formatCoins(f.creatorValue)}
                </button>
              </li>
            ))}
          </ul>
        )}
        {mine && open.length > 0 && <p className="hint hint--left">Чтобы зайти в чужой флип, сначала отмени или сыграй свой.</p>}
      </section>

      {shown?.key && landed && (
        <p className="road-fair">
          <Icon name="shield" size={14} /> Честная игра · хэш <code>{shown.hash.slice(0, 12)}…</code> · ключ <code>{shown.key.slice(0, 8)}…</code>{' '}
          {verified === true && <span className="road-fair__ok">совпадает ✓</span>}
          {verified === false && <span className="road-fair__bad">не совпадает</span>}
        </p>
      )}

      {recent.length > 0 && (
        <section className="panel fl-recent" aria-labelledby="fl-recent-title">
          <h2 id="fl-recent-title" className="panel__title">
            Последние флипы
          </h2>
          <ul className="fl-list">
            {recent.map((f) => {
              const winner = f.winner === 'creator' ? f.creator : f.joiner;
              const winSide = f.result!;
              return (
                <li key={f.id} className="fl-row fl-row--done">
                  <SideChip side={winSide} small />
                  <span className="fl-row__who">
                    <b>{winner?.name ?? 'Игрок'}</b>
                    <small>
                      {f.creator.name} vs {f.joiner?.name ?? 'Бот'}
                    </small>
                  </span>
                  <span className="fl-value">
                    <Coin size={12} /> {formatCoins(round2(f.creatorValue + f.joinerValue))}
                  </span>
                  <button type="button" className="icon-btn fl-row__replay" onClick={() => start(f)} aria-label="Посмотреть бросок" disabled={!!toss && !landed}>
                    <Icon name="play" size={14} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <Sheet open={sheet?.mode === 'create'} onClose={() => setSheet(null)} title={`Ставка — до ${MAX_FLIP_ITEMS} брейнротов`}>
        <InventoryGrid items={me.inventory} selected={createItems.map((p) => p.item.id)} onPick={(i) => toggle(picked, setPicked, i)} sortable />
        <button type="button" className="btn btn--primary btn--block stake-sheet__done" onClick={() => setSheet(null)}>
          Готово{createItems.length ? ` · ${formatCoins(createValue)} B` : ''}
        </button>
      </Sheet>

      <Sheet open={!!joinFlip} onClose={() => setSheet(null)} title="Зайти во флип">
        {joinFlip && (
          <>
            <div className="fl-join">
              <span className="fl-join__vs">
                <SideChip side={joinFlip.side} /> {joinFlip.creator.name}
              </span>
              <span className="fl-join__you">
                ты — <SideChip side={otherSide(joinFlip.side)} />
              </span>
            </div>
            <p className={cx('fl-join__range', joinItems.length > 0 && (joinOk ? 'is-ok' : 'is-bad'))}>
              Нужно {formatCoins(joinFlip.range.min)}–{formatCoins(joinFlip.range.max)} B · у тебя <b>{formatCoins(joinValue)} B</b>
            </p>
            <InventoryGrid items={me.inventory} selected={joinItems.map((p) => p.item.id)} onPick={(i) => toggle(joinPicked, setJoinPicked, i)} sortable />
            <button
              type="button"
              className="btn btn--primary btn--block stake-sheet__done"
              disabled={!joinOk || !!pending}
              onClick={() => void play(`/api/flips/${joinFlip.id}/join`, { itemIds: joinItems.map((p) => p.item.id) }, 'join')}
            >
              {pending === 'join' ? 'Бросаем…' : joinOk ? `Зайти и бросить монету · ${formatCoins(joinValue)} B` : 'Подбери ставку в диапазоне'}
            </button>
          </>
        )}
      </Sheet>
      {bigWin && toss && <Confetti key={toss.key} count={60} />}
      <span className="visually-hidden" aria-live="polite">
        {shown && landed ? `Выпала сторона ${FLIP_SIDE_NAME[shown.result!]}` : ''}
      </span>
    </section>
  );
}

/** One player of a flip on the stage: picture, name, side, stake; the winner lights up once the coin lands. */
function FlipSeat({ flip, who, landed, byId }: { flip: FlipView; who: 'creator' | 'joiner'; landed: boolean; byId: Map<string, Brainrot> }) {
  const player = who === 'creator' ? flip.creator : flip.joiner;
  const side = who === 'creator' ? flip.side : otherSide(flip.side);
  const won = landed && flip.winner === who;
  const lost = landed && flip.winner !== who;
  return (
    <div className={cx('fl-seat', `fl-seat--${side}`, won && 'is-won', lost && 'is-lost', flip.mine === who && 'is-me')}>
      {who === 'joiner' && flip.bot ? (
        <span className="fl-seat__bot" aria-hidden="true">
          <Icon name="bot" size={22} />
        </span>
      ) : (
        <Avatar user={{ name: player?.name ?? 'Игрок', photoUrl: player?.photoUrl ?? null }} size={40} />
      )}
      <b className="fl-seat__name">{flip.mine === who ? 'Ты' : (player?.name ?? 'Игрок')}</b>
      <SideChip side={side} small />
      <Thumbs ids={who === 'creator' ? flip.creatorItems : flip.joinerItems} byId={byId} size={22} />
      <span className="fl-value">
        <Coin size={12} /> {formatCoins(who === 'creator' ? flip.creatorValue : flip.joinerValue)}
      </span>
    </div>
  );
}
