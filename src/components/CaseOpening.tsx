import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Brainrot, CaseDef } from '../../shared/types';
import { round2 } from '../../shared/money';
import { TICKET_VALUE } from '../../shared/quests';
import { errorMessage } from '../api/client';
import { act, setMe, type Me } from '../api/queries';
import { cx, formatCoins, plural } from '../lib/format';
import { navigate } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { TIER_LABEL, tierOf } from '../lib/tier';
import { stakeForUpgrader } from '../lib/upgradeStake';
import { toast } from '../store/toast';
import { Coin } from './Coin';
import { DemoTag } from './DemoTag';
import { Confetti, CountUp } from './Fx';
import { Glyph } from './Glyph';
import { Flapper, Plate, PrizeStrip, ReelLane, type ReelSize } from './goo/Reel';
import { ShareWinButton } from './ShareWin';

export type OpenMode = 'slow' | 'fast' | 'skip';

/** One drop of an opening. `itemId` is null for a coin prize: it is already on the balance, there is nothing to sell. */
export interface CaseWin {
  won: Brainrot;
  itemId: number | null;
}

export interface Opening {
  /** One drop per opened case, in the order the server rolled them. */
  wins: CaseWin[];
  /** Paid with demo coins or a demo key: the drops are «ДЕМО» (never withdrawn, sold for demo coins). */
  demo: boolean;
  /** How many cases this press opened: «Ещё раз» opens as many. */
  count: number;
  /** The profile after the opening: applied when the drop is on screen, not before (the balance would spoil it). */
  me: Me;
  key: number;
}

export type ShowPhase = 'idle' | 'spin' | 'result';

const SPIN_MS: Record<Exclude<OpenMode, 'skip'>, number> = { slow: 10_000, fast: 2400 };

/** The plates per number of cases: one big strip, three or five thinner ones in the same window. */
const SIZES: Record<number, ReelSize> = {
  1: { w: 112, h: 152, length: 64, winIndex: 54, names: true },
  3: { w: 84, h: 80, length: 48, winIndex: 40 },
  5: { w: 70, h: 62, length: 48, winIndex: 40 },
};
/** Five strips on a short phone: thinner, so «Продать всё» under the window stays above the dock. */
const SHORT_FIVE: ReelSize = { ...SIZES[5]!, w: 64, h: 50 };
const sizeFor = (n: number) => (n > 3 && window.innerHeight < 780 && window.innerWidth < 900 ? SHORT_FIVE : sizeOf(n));
const sizeOf = (n: number) => SIZES[n] ?? (n <= 1 ? SIZES[1]! : n <= 3 ? SIZES[3]! : SIZES[5]!);

/** What this opening cost: coins, or the tickets at what they are worth. A free case costs nothing. */
const costOf = (kase: CaseDef, n: number) => n * (kase.price || (kase.ticketPrice ?? 0) * TICKET_VALUE);

/** The opening brought more than it cost. Anything less is shown calmly: a loss is never dressed up as a win. */
export const isGain = (wins: CaseWin[], kase: CaseDef) => wins.reduce((t, w) => t + w.won.price, 0) > costOf(kase, wins.length);

/** A gain worth a party: a top rarity among the drops, or at least three times the cost. */
const isBig = (wins: CaseWin[], kase: CaseDef) =>
  isGain(wins, kase) &&
  (wins.some((w) => ['secret', 'legendary'].includes(tierOf(w.won.price))) || (costOf(kase, 1) > 0 && wins.some((w) => w.won.price >= costOf(kase, 1) * 3)));

const stillWanted = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The life of one opening on the case page: idle → the reel flies → the drop lies in the window. The server has rolled the
 * drop before the reel starts; the reel only shows it. «Пропустить» goes straight to the drop, with no reel landing, so nothing
 * looks chosen by the tap (2026-11-05). With reduced motion there is no flight at all.
 */
export function useCaseShow(kase: CaseDef | undefined) {
  const [phase, setPhase] = useState<ShowPhase>('idle');
  const [opening, setOpening] = useState<Opening | null>(null);
  /** The reel really landed on the drop (false after a skip): the strips stay under the result. */
  const [landed, setLanded] = useState(false);
  const [sold, setSold] = useState<ReadonlySet<number>>(() => new Set());
  const [selling, setSelling] = useState(false);
  const [spinMs, setSpinMs] = useState(SPIN_MS.slow);
  const lanes = useRef(new Set<number>());
  const unapplied = useRef<Me | null>(null);
  const timers = useRef<number[]>([]);
  const doneAt = useRef(0);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // Left the page in the middle of a flight: the drop is already in the inventory, show the new balance at once.
      // (Next task: StrictMode unmounts and mounts again in one go.)
      setTimeout(() => {
        if (mounted.current) return;
        timers.current.forEach(clearTimeout);
        if (unapplied.current) setMe(unapplied.current);
        unapplied.current = null;
      }, 0);
    };
  }, []);

  const finish = useCallback(
    (o: Opening, byReel: boolean) => {
      if (unapplied.current !== o.me) return;
      unapplied.current = null;
      setMe(o.me);
      doneAt.current = performance.now();
      setLanded(byReel);
      setPhase('result');
      const best = o.wins.reduce((a, b) => (b.won.price > a.won.price ? b : a)).won;
      const big = !!kase && isBig(o.wins, kase);
      const gain = !!kase && isGain(o.wins, kase);
      const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
      later(byReel ? 90 : 0, () => {
        sfx.reveal(tierOf(best.price));
        haptic(big ? 'success' : 'tap');
      });
      if (gain) later(byReel ? 420 : 160, () => (big ? sfx.bigWin() : sfx.win()));
      if (big) later(900, () => sfx.sparkle());
    },
    [kase],
  );

  function start(o: Opening, mode: OpenMode) {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    lanes.current = new Set();
    unapplied.current = o.me;
    setOpening(o);
    setSold(new Set());
    setSelling(false);
    setLanded(false);
    if (mode === 'skip' || stillWanted()) return finish(o, false);
    setSpinMs(SPIN_MS[mode]);
    setPhase('spin');
  }

  function skip() {
    if (phase === 'spin' && opening) finish(opening, false);
  }

  /** The result waits for the last of several reels. */
  function laneLanded(i: number) {
    if (!opening || lanes.current.has(i)) return;
    lanes.current.add(i);
    if (lanes.current.size >= opening.wins.length) finish(opening, true);
    else haptic('tap');
  }

  /** Back to the still strip (another number of cases, another case). */
  function close() {
    if (phase !== 'result') return;
    setPhase('idle');
    setOpening(null);
  }

  async function sell(items: CaseWin[]) {
    const ids = items.flatMap((w) => (w.itemId == null || sold.has(w.itemId) ? [] : [w.itemId]));
    if (!ids.length || selling) return;
    setSelling(true);
    try {
      const r = await act<{ coins: number }>('/api/inventory/sell', { itemIds: ids });
      setMe(r.me);
      sfx.coin();
      toast(`+${formatCoins(r.result.coins)} B за ${ids.length === 1 ? items.find((w) => w.itemId === ids[0])!.won.name : `${ids.length} ${plural(ids.length, 'предмет', 'предмета', 'предметов')}`}`, 'success');
      setSold((s) => new Set([...s, ...ids]));
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
    setSelling(false);
  }

  return {
    phase,
    opening,
    landed,
    sold,
    selling,
    spinMs,
    start,
    skip,
    laneLanded,
    close,
    sell,
    /** A tap meant for «Пропустить» must not land on «Ещё раз», which takes its place: paying needs a fresh tap. */
    justDone: () => performance.now() - doneAt.current < 650,
  };
}
export type CaseShow = ReturnType<typeof useCaseShow>;

interface MachineProps {
  kase: CaseDef;
  pool: { brainrot: Brainrot; weight: number }[];
  /** Dearest first. */
  prizes: Brainrot[];
  show: CaseShow;
  /** How many reels the window holds while nothing spins. */
  count: number;
  /** What the panel under the window says while nothing spins. */
  idle: ReactNode;
}

/**
 * The prize machine on the case page (2027-01, «Goo Park»): the prizes lie in its window, the opening spins right there — one
 * big reel or three / five thinner ones — and the drop pops up in the same window; what to do with it is on the panel below.
 */
export function CaseMachine({ kase, pool, prizes, show, count, idle }: MachineProps) {
  const { phase, opening, landed, spinMs } = show;
  const marker = useRef<HTMLSpanElement>(null);
  const n = opening ? opening.wins.length : count;
  const multi = n > 1;
  const size = sizeFor(n);
  const wins = opening?.wins ?? [];
  const best = wins.length ? wins.reduce((a, b) => (b.won.price > a.won.price ? b : a)) : null;
  const big = phase === 'result' && isBig(wins, kase);
  const lanes = useMemo(() => Array.from({ length: n }, (_, i) => i), [n]);

  return (
    <div className={cx('cmach', `is-${phase}`, multi && 'is-multi', big && 'is-big')}>
      <div className="cmach__shelf" aria-hidden="true" />
      <div className="cmach__body">
        <div className="cmach__frame">
          <span className="cmach__bulbs cmach__bulbs--a" aria-hidden="true" />
          <span className="cmach__bulbs cmach__bulbs--b" aria-hidden="true" />
          <div className="cmach__window">
            <Flapper innerRef={marker} />
            <div className="cmach__lanes">
              {phase === 'idle' || !opening
                ? lanes.map((i) => <PrizeStrip key={`${n}-${i}`} prizes={prizes} size={size} mystery={kase.mystery} offset={i * 2} />)
                : phase === 'spin' || landed
                  ? wins.map((w, i) => (
                      <ReelLane
                        key={`${opening.key}-${i}`}
                        pool={pool}
                        won={w.won}
                        size={size}
                        mystery={kase.mystery}
                        // Earlier reels land a little sooner, so the drops come in one after another; the last one clicks.
                        durationMs={spinMs * (1 - (wins.length - 1 - i) * 0.06)}
                        running
                        ticks={i === wins.length - 1}
                        marker={marker}
                        onLanded={() => show.laneLanded(i)}
                      />
                    ))
                  : lanes.map((i) => <div key={i} className="glane" style={{ height: size.h }} />)}
            </div>
            {multi && <span className="cmach__aim" aria-hidden="true" />}
            <span className="cmach__glass" aria-hidden="true" />
          </div>
          {phase === 'result' && opening && (multi ? <Drops key={opening.key} show={show} size={size} best={best!} late={landed} /> : <Drop key={opening.key} win={opening.wins[0]!} demo={opening.demo} sold={opening.wins[0]!.itemId != null && show.sold.has(opening.wins[0]!.itemId)} late={landed} />)}
          {big && <Confetti count={document.documentElement.hasAttribute('data-lite') ? 0 : 36} />}
        </div>
        <div className="cmach__panel">{phase === 'result' && opening ? <WinPanel show={show} opening={opening} /> : phase === 'spin' ? <SpinPanel multi={multi} /> : idle}</div>
      </div>
      <p className="visually-hidden" role="status">
        {phase === 'result' && wins.map((w) => `Выпал ${w.won.name}, ${formatCoins(w.won.price)} B`).join('. ')}
      </p>
    </div>
  );
}

function SpinPanel({ multi }: { multi: boolean }) {
  return (
    <p className="cmach__say">
      <span>{multi ? 'Крутим барабаны…' : 'Крутим барабан…'}</span>
    </p>
  );
}

/** The drop of a single opening: it jumps out of its plate over the frame, on a sunburst of its rarity. */
function Drop({ win, demo, sold, late }: { win: CaseWin; demo: boolean; sold: boolean; late: boolean }) {
  const tier = tierOf(win.won.price);
  return (
    <div className={cx('cdrop', `tier-${tier}`, late && 'is-late', sold && 'is-sold')}>
      <span className="cdrop__sky" aria-hidden="true">
        <i />
      </span>
      <span className="cdrop__tier">{TIER_LABEL[tier]}</span>
      {demo && <DemoTag className="cdrop__demo" />}
      <img className="cdrop__art" src={win.won.image} alt="" draggable={false} />
      {sold && <span className="cstamp cdrop__stamp">Продано</span>}
      {/* A demo win isn't advertised (the server refuses to share it too). */}
      {!demo && <ShareWinButton className="cdrop__share" round />}
      <div className="cdrop__label">
        <b className={cx(win.won.name.length > 20 && 'is-long')}>{win.won.name}</b>
        <span className="g-price">
          <Coin size={17} /> <CountUp to={win.won.price} format={formatCoins} />
        </span>
      </div>
    </div>
  );
}

/** Several drops: each lies in the middle of its own lane, the name on the left, «Продать» on the right. */
function Drops({ show, size, best, late }: { show: CaseShow; size: ReelSize; best: CaseWin; late: boolean }) {
  const opening = show.opening!;
  const only = opening.wins.filter((w) => w.won.price === best.won.price).length === 1;
  return (
    <ul className={cx('cdrops', late && 'is-late')} aria-label="Дропы" style={{ '--pw': `${size.w}px`, '--ph': `${size.h}px` } as CSSProperties}>
      {opening.wins.map((w, i) => {
        const sold = w.itemId != null && show.sold.has(w.itemId);
        return (
          <li key={i} className={cx('cdrops__row', `tier-${tierOf(w.won.price)}`, only && w === best && 'is-best', sold && 'is-sold')} style={{ '--i': i } as CSSProperties}>
            <span className="cdrops__name">
              {only && w === best && <Glyph name="crown" size={18} />}
              <b>{w.won.name}</b>
            </span>
            <span className="cdrops__plate">
              <Plate b={w.won} />
              {opening.demo && <DemoTag corner />}
            </span>
            {w.itemId == null ? (
              <span className="cdrops__note">
                <b>+{formatCoins(w.won.price)}</b> <span>на балансе</span>
              </span>
            ) : sold ? (
              <span className="cdrops__note">продано</span>
            ) : (
              <button type="button" className="btn btn--gold btn--sm cdrops__sell" onClick={() => void show.sell([w])} disabled={show.selling} aria-label={`Продать ${w.won.name} за ${formatCoins(w.won.price)}`}>
                <Coin size={15} /> {formatCoins(w.won.price)}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** What to do with the drop, right under the window: sell it or carry it to the upgrader. */
function WinPanel({ show, opening }: { show: CaseShow; opening: Opening }) {
  const unsold = opening.wins.filter((w) => w.itemId != null && !show.sold.has(w.itemId));
  const value = round2(unsold.reduce((s, w) => s + w.won.price, 0));
  const coins = round2(opening.wins.reduce((s, w) => s + (w.itemId == null ? w.won.price : 0), 0));
  const multi = opening.wins.length > 1;

  function upgrade() {
    // The upgrader takes up to five brainrots as one stake.
    stakeForUpgrader(unsold.flatMap((w) => (w.itemId == null ? [] : [w.itemId])));
    navigate('upgrader');
  }

  if (!unsold.length) {
    return (
      <p className="cmach__say">
        <Coin size={20} />
        <span>{coins > 0 ? `+${formatCoins(coins)} уже на балансе` : 'Монеты уже на балансе'}</span>
      </p>
    );
  }
  return (
    <>
      <div className="cmach__do">
        <button type="button" className="btn btn--gold cmach__sell" onClick={() => void show.sell(unsold)} disabled={show.selling} aria-busy={show.selling}>
          <span>{multi && unsold.length > 1 ? 'Продать всё' : 'Продать'}</span>
          <span className="cmach__sum">
            <Coin size={17} /> {formatCoins(value)}
          </span>
        </button>
        <button type="button" className="btn cmach__up" onClick={upgrade}>
          <Glyph name="upgrade" size={26} /> <span>В апгрейдер</span>
        </button>
      </div>
      <p className="cmach__note">
        {coins > 0 && <span>+{formatCoins(coins)} уже на балансе · </span>}
        <span>{unsold.length > 1 ? 'Предметы уже в инвентаре' : 'Предмет уже в инвентаре'}</span>
      </p>
    </>
  );
}
