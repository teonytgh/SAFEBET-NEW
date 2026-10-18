import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, type CSSProperties } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Burst, Confetti, CountUp } from '../components/Fx';
import { Icon } from '../components/Icon';
import { InventoryGrid, type InventoryItem } from '../components/InventoryGrid';
import { Sheet } from '../components/Sheet';
import { Shop } from '../components/Shop';
import { Tabs } from '../components/Tabs';
import { ApiError, api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe } from '../api/queries';
import { round2 } from '../../shared/money';
import { payoutFor } from '../../shared/payout';
import {
  MAX_PUMPKIN_ITEMS,
  PUMPKIN_CELLS,
  PUMPKIN_GHOST_CHOICES,
  pumpkinCommit,
  pumpkinMultiplier,
  pumpkinSafeChance,
  type PumpkinRound,
} from '../../shared/pumpkins';
import { cx, formatChance, formatCoins, formatMultiplier } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';

interface PumpkinState {
  round: PumpkinRound | null;
  recent: { roundId: number; status: 'lost' | 'cashed'; multiplier: number; ghosts: number }[];
}

const STATE_KEY = ['pumpkins'] as const;
const CELLS = Array.from({ length: PUMPKIN_CELLS }, (_, i) => i);
const GHOSTS_KEY = 'ggbrainx:pumpkin-ghosts';

function savedGhosts(): number {
  try {
    const n = Number(localStorage.getItem(GHOSTS_KEY));
    return (PUMPKIN_GHOST_CHOICES as readonly number[]).includes(n) ? n : 3;
  } catch {
    return 3;
  }
}

async function sha256(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** The pumpkin that was just opened, for its one-off effect. */
interface Pop {
  cell: number;
  kind: 'safe' | 'ghost';
  key: number;
  multiplier: number;
}

type CellState = 'closed' | 'safe' | 'boom' | 'ghost' | 'dim';

export function Pumpkins() {
  const me = useMe();
  const catalog = useCatalog();
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<PumpkinState>('/api/pumpkins'), staleTime: 60_000 });
  const [round, setRound] = useState<PumpkinRound | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [ghosts, setGhostsState] = useState(savedGhosts);
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<number | null>(null);
  const [pop, setPop] = useState<Pop | null>(null);
  const [showWin, setShowWin] = useState(false);
  const [verified, setVerified] = useState<boolean | null>(null);

  // A night left unfinished (reload, another screen, another device) carries on here.
  const saved = state.data?.round ?? null;
  useEffect(() => {
    if (saved?.status === 'active') setRound((r) => (r?.roundId === saved.roundId ? r : saved));
  }, [saved]);

  // Provably fair: once the night is over, check the revealed ghosts and seed against the hash shown at the start.
  useEffect(() => {
    if (!round || round.status === 'active' || !round.cells || !round.seed) return;
    let alive = true;
    sha256(pumpkinCommit(round.cells, round.seed))
      .then((h) => alive && setVerified(h === round.hash))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [round]);

  const active = round?.status === 'active';
  const over = !!round && !active;
  const frozen = !!me.user.frozen;
  const pickedItems = picked.flatMap((id) => {
    const item = me.inventory.find((i) => i.id === id && !i.withdrawalId);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const setupValue = round2(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const g = active ? round.ghosts : ghosts;
  const opened = active ? round.picks.length : 0;
  const multiplier = active ? round.multiplier : 1;
  // A finished night keeps its result on the scoreboard until the next one starts.
  const shownMultiplier = round && !active ? round.multiplier : multiplier;
  const next = active ? round.next : pumpkinMultiplier(ghosts, 1);
  const chance = pumpkinSafeChance(g, opened);
  const stakeValue = active ? round.stakeValue : setupValue;
  const preview = active && opened > 0 ? payoutFor(stakeValue * multiplier, catalog.active) : null;
  const ladder = Array.from({ length: Math.min(6, PUMPKIN_CELLS - g - opened) }, (_, i) => opened + i + 1);
  const recent = state.data?.recent ?? [];

  function setGhosts(n: number) {
    sfx.tap();
    setGhostsState(n);
    try {
      localStorage.setItem(GHOSTS_KEY, String(n));
    } catch {
      // Just won't be remembered.
    }
  }

  function toggle(item: InventoryItem) {
    if (picked.includes(item.id)) {
      sfx.tap();
      setPicked((list) => list.filter((id) => id !== item.id));
      return;
    }
    if (pickedItems.length >= MAX_PUMPKIN_ITEMS) {
      sfx.error();
      toast(`В ставку — до ${MAX_PUMPKIN_ITEMS} брейнротов`);
      return;
    }
    sfx.tap();
    setPicked((list) => [...list.filter((id) => pickedItems.some((p) => p.item.id === id)), item.id]);
  }

  /** Keeps the cached state in step, so coming back to the page resumes the night. */
  function keep(r: PumpkinRound) {
    queryClient.setQueryData<PumpkinState>(STATE_KEY, (old) => ({ recent: old?.recent ?? [], round: r }));
  }

  /** Remembers a finished night in the strip of recent ones. */
  function remember(r: PumpkinRound) {
    queryClient.setQueryData<PumpkinState>(STATE_KEY, (old) => ({
      round: null,
      recent: [{ roundId: r.roundId, status: r.status as 'lost' | 'cashed', multiplier: r.multiplier, ghosts: r.ghosts }, ...(old?.recent ?? [])].slice(0, 12),
    }));
  }

  function celebrate(r: PumpkinRound) {
    setShowWin(true);
    const won = r.payout?.brainrotId ? catalog.byId.get(r.payout.brainrotId) : null;
    if (r.multiplier >= 5 || (won && (tierOf(won.price) === 'legendary' || tierOf(won.price) === 'secret'))) sfx.bigWin();
    else sfx.cashout();
    sfx.coin();
    haptic('success');
  }

  async function start() {
    if (busy || active || !pickedItems.length) return;
    setBusy(true);
    try {
      const r = await act<PumpkinRound>('/api/pumpkins/start', { itemIds: pickedItems.map((p) => p.item.id), ghosts });
      setMe(r.me);
      setRound(r.result);
      keep(r.result);
      setPicked([]);
      setPop(null);
      setShowWin(false);
      setVerified(null);
      sfx.whoosh();
      haptic('tap');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      // A night already runs (another device): fetch it and carry on.
      if (e instanceof ApiError && e.code === 'active_round') void queryClient.invalidateQueries({ queryKey: STATE_KEY });
    } finally {
      setBusy(false);
    }
  }

  async function pick(cell: number) {
    if (!round || !active || busy || round.picks.includes(cell)) return;
    setBusy(true);
    setPending(cell);
    haptic('tap');
    try {
      const r = await act<PumpkinRound>('/api/pumpkins/pick', { roundId: round.roundId, cell });
      setMe(r.me);
      const after = r.result;
      if (after.status === 'lost') {
        setPop({ cell, kind: 'ghost', key: Date.now(), multiplier: 0 });
        sfx.crack();
        sfx.ghost();
        haptic('error');
      } else {
        setPop({ cell, kind: 'safe', key: Date.now(), multiplier: after.multiplier });
        sfx.chime(after.picks.length - 1);
        if (after.status === 'cashed') celebrate(after);
      }
      setRound(after);
      if (after.status === 'active') keep(after);
      else remember(after);
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      if (e instanceof ApiError && e.code === 'round_over') void queryClient.invalidateQueries({ queryKey: STATE_KEY });
    } finally {
      setBusy(false);
      setPending(null);
    }
  }

  function randomPick() {
    if (!round || !active) return;
    const free = CELLS.filter((i) => !round.picks.includes(i));
    void pick(free[Math.floor(Math.random() * free.length)]!);
  }

  async function cashOut() {
    if (!round || !active || busy || !round.picks.length) return;
    setBusy(true);
    try {
      const r = await act<PumpkinRound>('/api/pumpkins/cashout', { roundId: round.roundId });
      setMe(r.me);
      setRound(r.result);
      setPop(null);
      celebrate(r.result);
      remember(r.result);
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  function cellState(i: number): CellState {
    if (!round) return 'closed';
    const open = round.picks.includes(i);
    if (round.status === 'active') return open ? 'safe' : 'closed';
    const ghost = round.cells?.includes(i);
    if (round.status === 'lost' && round.picks.at(-1) === i) return 'boom';
    if (open) return 'safe';
    return ghost ? 'ghost' : 'dim';
  }

  const won = round?.status === 'cashed' && round.payout ? round.payout : null;
  const wonBrainrot = won?.brainrotId ? catalog.byId.get(won.brainrotId) ?? null : null;
  const big = !!round && round.status === 'cashed' && (round.multiplier >= 5 || (!!wonBrainrot && ['legendary', 'secret'].includes(tierOf(wonBrainrot.price))));
  // Ghosts appear one after another after a loss, starting next to the one that got you.
  const boomAt = round?.status === 'lost' ? round.picks.at(-1) ?? 0 : 0;

  return (
    <section className="game pumpkins" aria-labelledby="pumpkins-title">
      <PumpkinDefs />
      <div className="pk-head">
        <h1 id="pumpkins-title" className="page-title">
          Тыквенная ночь
        </h1>
        <span className="pk-badge">
          <Icon name="pumpkin" size={14} /> Хэллоуин
        </span>
      </div>

      <div className={cx('pk-scene', active && 'is-active', round?.status === 'lost' && 'is-lost', round?.status === 'cashed' && 'is-cashed')}>
        <span className="pk-stars" aria-hidden="true" />
        <span className="pk-moon" aria-hidden="true" />
        <span className="pk-bats" aria-hidden="true">
          <Bat />
          <Bat />
          <Bat />
        </span>
        <Hills />
        <span className="pk-fog pk-fog--back" aria-hidden="true" />

        <div className="pk-hud">
          <div className={cx('pk-hud__now', round?.status === 'lost' && 'is-lost')}>
            <small>{round?.status === 'lost' ? 'Призрак!' : round?.status === 'cashed' ? 'Забрал' : 'Множитель'}</small>
            <b key={shownMultiplier}>{round?.status === 'lost' ? 'BOO' : formatMultiplier(shownMultiplier)}</b>
          </div>
          <div className="pk-hud__next">
            <small>{over ? 'Первая тыква' : 'Следующая тыква'}</small>
            <b>{next ? formatMultiplier(next) : '—'}</b>
            <span>{next ? `${formatChance(chance)} без призрака` : 'все тыквы открыты'}</span>
          </div>
        </div>

        <div className="pk-field">
          <div className="pk-board" role="group" aria-label="Тыквенная грядка 5 на 5">
            {CELLS.map((i) => {
              const s = cellState(i);
              const fx = pop && pop.cell === i ? pop : null;
              const order = Math.abs((i % 5) - (boomAt % 5)) + Math.abs(Math.floor(i / 5) - Math.floor(boomAt / 5));
              return (
                <button
                  key={i}
                  type="button"
                  className={cx('pk-cell', `is-${s}`, pending === i && 'is-pending', active && s === 'closed' && 'is-live')}
                  style={{ '--i': i, '--o': order } as CSSProperties}
                  disabled={!active || s !== 'closed' || busy}
                  aria-label={s === 'closed' ? `Тыква ${i + 1}` : s === 'safe' ? `Тыква ${i + 1}: пусто` : `Тыква ${i + 1}: призрак`}
                  onClick={() => pick(i)}
                >
                  <PumpkinArt lit={s === 'safe' || s === 'boom'} />
                  {(s === 'ghost' || s === 'boom') && <GhostArt className="pk-cell__ghost" />}
                  {fx && (
                    <span key={fx.key} className={cx('pk-fx', `pk-fx--${fx.kind}`)} aria-hidden="true">
                      <Burst count={fx.kind === 'safe' ? 16 : 24} spread={fx.kind === 'safe' ? 0.55 : 0.9} className={fx.kind === 'safe' ? 'fx-burst--candy' : 'fx-burst--slime'} />
                      <span className="pk-fx__label">{fx.kind === 'safe' ? formatMultiplier(fx.multiplier) : 'BOO!'}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <span className="pk-fog pk-fog--front" aria-hidden="true" />

        {round?.status === 'lost' && (
          <span key={round.roundId} className="pk-scare" aria-hidden="true">
            <span className="pk-scare__flash" />
            <GhostArt className="pk-scare__ghost" />
            <span className="pk-scare__text">BOO!</span>
          </span>
        )}
        {round?.status === 'cashed' && showWin && (
          <button type="button" key={round.roundId} className="pk-win" onClick={() => setShowWin(false)}>
            <span className="pk-win__burst" aria-hidden="true">
              <Burst count={44} spread={1.5} className="fx-burst--coins" />
            </span>
            <span className="pk-win__title">Забрал {formatMultiplier(round.multiplier)}</span>
            {wonBrainrot && <img className="pk-win__img" src={wonBrainrot.image} alt="" />}
            <span className="pk-win__name">{wonBrainrot?.name ?? 'Монеты'}</span>
            {won && won.coins > 0 && (
              <span className="pk-win__coins">
                +<CountUp to={won.coins} format={formatCoins} /> <Coin size={16} />
              </span>
            )}
            <span className="pk-win__hint">Нажми, чтобы посмотреть, где прятались призраки</span>
          </button>
        )}
      </div>

      {ladder.length > 0 && (
        <div className="pk-ladder" aria-label="Множители следующих тыкв">
          {ladder.map((k, idx) => (
            <span key={k} className={cx('pk-ladder__step', idx === 0 && 'is-next')}>
              <small>{k}</small>
              {formatMultiplier(pumpkinMultiplier(g, k))}
            </span>
          ))}
        </div>
      )}

      {active ? (
        <div className="bet-panel pk-panel">
          <p className="pk-preview">
            {preview ? (
              <>
                Заберёшь: {preview.brainrot && <BrainrotThumb brainrot={preview.brainrot} size={26} />} <b>{preview.brainrot?.name ?? 'монеты'}</b>
                {preview.coins > 0 && (
                  <>
                    {' '}
                    + <Coin size={12} /> {formatCoins(preview.coins)}
                  </>
                )}
              </>
            ) : (
              <>
                Ставка <Coin size={12} /> {formatCoins(stakeValue)} · призраков: {round.ghosts}. Открой первую тыкву
              </>
            )}
          </p>
          <button type="button" className="btn btn--green btn--lg btn--block pk-cash" disabled={busy || !opened} onClick={cashOut}>
            {opened ? `Забрать ${formatMultiplier(multiplier)}` : 'Открой тыкву'}
          </button>
          <button type="button" className="btn btn--ghost btn--block" disabled={busy} onClick={randomPick}>
            <Icon name="sparkle" size={18} /> Случайная тыква
          </button>
        </div>
      ) : (
        <div className="bet-panel pk-panel">
          <button type="button" className="select select--wide pk-stake" onClick={() => setSheet(true)} disabled={busy}>
            {pickedItems.length ? (
              <>
                <span className="pk-stake__thumbs">
                  {pickedItems.map((p) => (
                    <BrainrotThumb key={p.item.id} brainrot={p.b} size={30} />
                  ))}
                </span>
                <span className="select__text">{pickedItems.length === 1 ? pickedItems[0]!.b.name : `${pickedItems.length} брейнрота`}</span>
                <span className="select__price">
                  <Coin size={13} /> {formatCoins(setupValue)}
                </span>
              </>
            ) : (
              <span className="select__text">Ставка: до {MAX_PUMPKIN_ITEMS} брейнротов</span>
            )}
            <Icon name="chevronDown" size={18} />
          </button>

          <div className="pk-ghosts" role="radiogroup" aria-label="Сколько призраков спрятать">
            {PUMPKIN_GHOST_CHOICES.map((n) => (
              <button key={n} type="button" role="radio" aria-checked={n === ghosts} className={cx('chip', 'pk-ghosts__chip', n === ghosts && 'is-active')} onClick={() => setGhosts(n)} disabled={busy}>
                <GhostArt className="pk-ghosts__icon" />
                {n}
              </button>
            ))}
          </div>
          <p className="hint hint--left">
            {ghosts === 1 ? 'Один призрак' : `${ghosts} призраков`} на 25 тыкв. Первая тыква: <b>{formatMultiplier(pumpkinMultiplier(ghosts, 1))}</b> ({formatChance(pumpkinSafeChance(ghosts, 0))}), дальше —
            больше. Призрак сжигает ставку.
          </p>

          <button type="button" className="btn btn--primary btn--lg btn--block pk-start" disabled={!pickedItems.length || busy || frozen} onClick={start}>
            <Icon name="pumpkin" size={20} /> {over ? 'Ещё одна ночь' : 'Начать ночь'}
          </button>
          {(frozen || !pickedItems.length) && <p className="hint">{frozen ? 'Аккаунт заморожен — играть нельзя' : 'Выбери брейнротов для ставки'}</p>}
        </div>
      )}

      {round && (
        <p className="pk-fair">
          <Icon name="shield" size={14} /> Честная игра · хэш <code>{round.hash.slice(0, 12)}…</code>
          {over && round.seed && (
            <>
              {' '}
              · ключ <code>{round.seed.slice(0, 8)}…</code>{' '}
              {verified === true && <span className="pk-fair__ok">совпадает ✓</span>}
              {verified === false && <span className="pk-fair__bad">не совпадает</span>}
            </>
          )}
        </p>
      )}

      {recent.length > 0 && (
        <div className="history" aria-label="Последние ночи">
          {recent.map((r) => (
            <span key={r.roundId} className={cx('history__chip', r.status === 'cashed' ? 'is-high' : 'is-low')}>
              {r.status === 'cashed' ? formatMultiplier(r.multiplier) : 'призрак'}
            </span>
          ))}
        </div>
      )}

      <StakeSheet open={sheet} onClose={() => setSheet(false)} picked={pickedItems.map((p) => p.item.id)} onToggle={toggle} />
      {big && round && <Confetti key={round.roundId} count={60} />}
    </section>
  );
}

function StakeSheet({ open, onClose, picked, onToggle }: { open: boolean; onClose: () => void; picked: number[]; onToggle: (item: InventoryItem) => void }) {
  const me = useMe();
  const [tab, setTab] = useState<'mine' | 'shop'>('mine');
  return (
    <Sheet open={open} onClose={onClose} title={`Ставка — до ${MAX_PUMPKIN_ITEMS} брейнротов`}>
      <Tabs
        label="Источник"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'mine', label: `Мои предметы${picked.length ? ` · ${picked.length}/${MAX_PUMPKIN_ITEMS}` : ''}` },
          { value: 'shop', label: 'Магазин' },
        ]}
      />
      {tab === 'mine' ? <InventoryGrid items={me.inventory} selected={picked} onPick={onToggle} onOpenShop={() => setTab('shop')} sortable /> : <Shop onBought={() => setTab('mine')} />}
      <button type="button" className="btn btn--primary btn--block pk-sheet-done" onClick={onClose}>
        Готово{picked.length ? ` · ${picked.length}` : ''}
      </button>
    </Sheet>
  );
}

/** Gradients shared by every pumpkin and ghost on the page (one copy instead of 25). */
function PumpkinDefs() {
  return (
    <svg className="pk-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="pk-body" cx="38%" cy="32%" r="75%">
          <stop offset="0" style={{ stopColor: 'var(--pk-orange)' }} />
          <stop offset="0.65" style={{ stopColor: 'var(--pk-orange-deep)' }} />
          <stop offset="1" style={{ stopColor: 'var(--pk-orange-dark)' }} />
        </radialGradient>
        <radialGradient id="pk-rib" cx="50%" cy="35%" r="80%">
          <stop offset="0" style={{ stopColor: 'var(--pk-orange-deep)' }} />
          <stop offset="1" style={{ stopColor: 'var(--pk-orange-dark)' }} />
        </radialGradient>
        <linearGradient id="pk-stem" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--pk-leaf)' }} />
          <stop offset="1" style={{ stopColor: 'var(--pk-stem)' }} />
        </linearGradient>
        <radialGradient id="pk-fire" cx="50%" cy="55%" r="60%">
          <stop offset="0" style={{ stopColor: '#fff8d6' }} />
          <stop offset="0.45" style={{ stopColor: 'var(--pk-glow)' }} />
          <stop offset="1" style={{ stopColor: 'var(--pk-orange)' }} />
        </radialGradient>
        <linearGradient id="pk-ghost" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--pk-ghost)' }} />
          <stop offset="1" style={{ stopColor: 'var(--pk-ghost-shade)' }} />
        </linearGradient>
        <clipPath id="pk-half-l">
          <path d="M0 0H52L46 40 54 58 44 76 50 100H0z" />
        </clipPath>
        <clipPath id="pk-half-r">
          <path d="M52 0H100V100H50L44 76 54 58 46 40z" />
        </clipPath>
      </defs>
    </svg>
  );
}

function PumpkinBody() {
  return (
    <>
      <ellipse cx="29" cy="62" rx="21" ry="27" fill="url(#pk-rib)" />
      <ellipse cx="71" cy="62" rx="21" ry="27" fill="url(#pk-rib)" />
      <ellipse cx="40" cy="62" rx="20" ry="29" fill="url(#pk-body)" />
      <ellipse cx="60" cy="62" rx="20" ry="29" fill="url(#pk-body)" />
      <ellipse cx="50" cy="62" rx="14" ry="30" fill="url(#pk-body)" />
      <ellipse className="pk-art__shine" cx="38" cy="46" rx="7" ry="4.5" />
    </>
  );
}

/** A ribbed pumpkin; `lit` carves the face and lights the candle inside. It splits in two when a ghost bursts out. */
function PumpkinArt({ lit }: { lit: boolean }) {
  return (
    <svg className="pk-art" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse className="pk-art__shadow" cx="50" cy="92" rx="32" ry="5" />
      <g className="pk-art__half pk-art__half--l" clipPath="url(#pk-half-l)">
        <PumpkinBody />
      </g>
      <g className="pk-art__half pk-art__half--r" clipPath="url(#pk-half-r)">
        <PumpkinBody />
      </g>
      {lit && (
        <g className="pk-art__face">
          <path d="M30 55l9-11 7 12z" />
          <path d="M70 55l-9-11-7 12z" />
          <path d="M46.5 62l3.5-6 3.5 6z" />
          <path d="M27 68c9 11 37 11 46 0l-5 9-5-4-5 6-4-5-4 5-5-6-4 5-5-6-4 4z" />
        </g>
      )}
      <g className="pk-art__lid">
        <path d="M46 35c-1-8 2-14 8-17l4 3.5c-4 3-5.5 7-4.5 13.5z" fill="url(#pk-stem)" />
        <path d="M56 24c5-7 14-7 18-2-5-1-10 0-14 5z" fill="var(--pk-leaf)" />
        <path className="pk-art__vine" d="M47 30c-6-2-9 1-8 5 1 3 5 2 4-1" />
      </g>
    </svg>
  );
}

function GhostArt({ className }: { className?: string }) {
  return (
    <svg className={cx('pk-ghost', className)} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M20 58c-8 1-13-3-15-9 6 3 11 3 15 0zM80 58c8 1 13-3 15-9-6 3-11 3-15 0z" fill="url(#pk-ghost)" />
      <path d="M22 94V46a28 28 0 0 1 56 0v48l-9-7-9 7-10-7-10 7-9-7z" fill="url(#pk-ghost)" />
      <ellipse cx="39" cy="46" rx="5.5" ry="7.5" fill="var(--pk-ink)" />
      <ellipse cx="61" cy="46" rx="5.5" ry="7.5" fill="var(--pk-ink)" />
      <ellipse cx="50" cy="66" rx="6.5" ry="9" fill="var(--pk-ink)" />
    </svg>
  );
}

function Bat() {
  return (
    <span className="pk-bat">
      <svg viewBox="0 0 60 30" aria-hidden="true">
        <path className="pk-bat__wing pk-bat__wing--l" d="M28 15C23 5 12 3 2 9c6 0 8 4 7 8 4-3 8-2 10 2 2-4 6-4 9-1z" />
        <path className="pk-bat__wing pk-bat__wing--r" d="M32 15c5-10 16-12 26-6-6 0-8 4-7 8-4-3-8-2-10 2-2-4-6-4-9-1z" />
        <path d="M30 9l-3-4 1 5-2 2 1 7 3 3 3-3 1-7-2-2 1-5z" />
      </svg>
    </span>
  );
}

/** Hills, graves and a crooked tree along the bottom of the scene. */
function Hills() {
  return (
    <svg className="pk-hills" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">
      <path className="pk-hills__far" d="M0 52c40-14 80-18 120-8s70 4 110-8 90-10 170 8V90H0z" />
      <path
        className="pk-hills__near"
        d="M0 70c50-12 95-10 140-2 30 5 60 4 90-3 50-11 110-8 170 4V90H0zM52 66v-9a6 6 0 0 1 12 0v8zM84 64v-12a7 7 0 0 1 14 0v11zM300 66v-10a6 6 0 0 1 12 0v10zM331 67v-7h-4v-4h4v-4h4v4h4v4h-4v8z"
      />
      <path className="pk-hills__tree" d="M356 70c2-14 1-26-3-36l-9-6 10 3-2-11 5 10 6-9-3 12c3 10 4 22 3 37z" />
    </svg>
  );
}
