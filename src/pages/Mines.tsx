import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { DemoTag } from '../components/DemoTag';
import { Confetti, CountUp } from '../components/Fx';
import { Glyph } from '../components/Glyph';
import { BetSlot } from '../components/goo/BetSlot';
import { Dock } from '../components/goo/Dock';
import { Krash } from '../components/goo/Krash';
import { SectionHead } from '../components/goo/SectionHead';
import type { InventoryItem } from '../components/InventoryGrid';
import { Sheet } from '../components/Sheet';
import { StakeSheet } from '../components/StakeSheet';
import { ApiError, api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe, type Me } from '../api/queries';
import { floor2, round2 } from '../../shared/money';
import {
  MAX_MINES,
  MAX_MINES_ITEMS,
  MAX_MINES_MULT,
  MAX_MINES_PAYOUT,
  MINES_PRESETS,
  MINES_TILES,
  MIN_MINES,
  MIN_MINES_STAKE,
  minesFromDigests,
  minesMessage,
  minesMultiplier,
  nextPickProblem,
  type MinesRun,
  type MinesState,
} from '../../shared/mines';
import { cx, formatCoins } from '../lib/format';
import { sha256Hex } from '../lib/halloween';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';
import { MIXED_DEMO, mixesDemo } from '../lib/demo';
import '../styles/goo/gm.css';
import '../styles/goo/mines.css';

const STATE_KEY = ['mines'] as const;
const ART = '/goo/games1';
const mult = (x: number) => `x${x.toFixed(2)}`;
const TILES = Array.from({ length: MINES_TILES }, (_, i) => i);

type Fx = { kind: 'boom' | 'win'; key: number } | null;

/**
 * A clear tile shows a brainrot picture (2026-11-17, the owner: «вместо монеты картинки брейнов — просто украшение»).
 * Decoration only: the picture is picked from the catalog by the tile and the round, it is NOT a prize — what a round
 * pays is still its multiplier on the stake, exactly as before.
 */
function decorFor(pool: readonly { image: string }[], tile: number, salt: number) {
  if (!pool.length) return '/goo/i/gem.svg';
  const h = Math.imul(tile + 1, 2654435761) ^ Math.imul(salt + 7, 40503);
  return pool[Math.abs(h) % pool.length]!.image;
}

/** «Мины»: a 5×5 field on brainrot stakes — open clear tiles to raise the multiplier, a mine burns the stake. */
export function Mines() {
  const me = useMe();
  const catalog = useCatalog();
  // Pictures for the clear tiles: regular brainrots with art, decoration only.
  const decor = useMemo(() => catalog.active.filter((b) => b.kind !== 'coins' && b.image), [catalog.active]);
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<MinesState>('/api/mines'), staleTime: 30_000 });
  const [mines, setMines] = useState(3);
  const [picked, setPicked] = useState<number[]>([]);
  const [sheet, setSheet] = useState(false);
  const [help, setHelp] = useState(false);
  /** The round's stake was a demo one (kept for the dock and the result). */
  const [demoRun, setDemoRun] = useState(false);
  const [pending, setPending] = useState<number | 'start' | 'cash' | null>(null);
  /** The round on screen: the active one, or the one that just ended (until «Новый раунд»). */
  const [run, setRun] = useState<MinesRun | null>(null);
  const [fx, setFx] = useState<Fx>(null);
  const [verified, setVerified] = useState<boolean | null>(null);
  const unapplied = useRef<Me | null>(null);

  useEffect(
    () => () => {
      if (unapplied.current) setMe(unapplied.current);
    },
    [],
  );

  // A round left open (another device, a closed app) comes back as it was.
  const serverRun = state.data?.run ?? null;
  useEffect(() => {
    if (serverRun && (!run || run.id !== serverRun.id)) {
      setRun(serverRun);
      setMines(serverRun.mines);
    }
  }, [serverRun]); // eslint-disable-line react-hooks/exhaustive-deps

  // Provably fair: the revealed key hashes to what was shown, and the mines follow from it.
  useEffect(() => {
    if (!run?.seed || !run.minesAt) return;
    let alive = true;
    const { seed, minesAt, hash } = run;
    Promise.all([sha256Hex(seed), ...Array.from({ length: run.mines }, (_, i) => sha256Hex(minesMessage(seed, i)))])
      .then(([h, ...digests]) => {
        const field = minesFromDigests(run.mines, digests);
        if (alive) setVerified(h === hash && field.length === minesAt.length && field.every((t, i) => t === minesAt[i]));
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
  const count = run?.mines ?? mines;
  const pickedItems = picked.flatMap((id) => {
    const item = me.inventory.find((i) => i.id === id && !i.withdrawalId);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const stakeValue = run ? run.stakeValue : round2(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const opened = run?.picks.length ?? 0;
  const nowWin = floor2(stakeValue * minesMultiplier(count, opened));
  const nextMult = minesMultiplier(count, opened + 1);
  const problem = active ? run.next.problem : null;
  const nextRisk = count / (MINES_TILES - opened);

  const startProblem = frozen
    ? 'Аккаунт заморожен — играть нельзя'
    : stakeValue < MIN_MINES_STAKE
      ? 'Выбери ставку'
      : nextPickProblem(count, 0, stakeValue)
        ? `Ставка слишком большая: выигрыш до ${formatCoins(MAX_MINES_PAYOUT)} B`
        : null;

  function toggle(item: InventoryItem) {
    if (picked.includes(item.id)) {
      sfx.tap();
      setPicked((list) => list.filter((id) => id !== item.id));
      return;
    }
    if (mixesDemo(pickedItems.map((p) => p.item), item)) {
      sfx.error();
      toast(MIXED_DEMO);
      return;
    }
    if (pickedItems.length >= MAX_MINES_ITEMS) {
      sfx.error();
      toast(`В ставку — до ${MAX_MINES_ITEMS} брейнротов`);
      return;
    }
    sfx.tap();
    setPicked((list) => [...list.filter((id) => pickedItems.some((p) => p.item.id === id)), item.id]);
  }

  function setCount(n: number) {
    if (active || busy) return;
    if (over) reset();
    sfx.tap();
    setMines(Math.max(MIN_MINES, Math.min(MAX_MINES, n)));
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
      const r = await act<{ run: MinesRun; nextHash: string }>('/api/mines/start', { mines, itemIds: pickedItems.map((p) => p.item.id) });
      setDemoRun(pickedItems.some((p) => p.item.demo));
      setMe(r.me);
      setPicked([]);
      setFx(null);
      setVerified(null);
      setRun(r.result.run);
      sfx.press();
      haptic('tap');
      queryClient.setQueryData<MinesState>(STATE_KEY, (old) => (old ? { ...old, nextHash: r.result.nextHash, run: r.result.run } : old));
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  async function pick(tile: number) {
    if (busy || !active || problem || run.picks.includes(tile)) return;
    setPending(tile);
    sfx.tap();
    try {
      const r = await act<{ run: MinesRun; busted: boolean }>('/api/mines/pick', { tile });
      const next = r.result.run;
      setRun(next);
      if (r.result.busted) {
        setFx({ kind: 'boom', key: Date.now() });
        sfx.boom();
        sfx.lose();
        haptic('error');
        setMe(r.me);
        finish(next);
      } else if (next.status === 'cashed') {
        // Nothing more to open (or the limit): the win is taken by itself.
        won(next, r.me);
      } else {
        sfx.coin();
        haptic('tap');
        setMe(r.me);
      }
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  function pickRandom() {
    if (!active) return;
    const free = TILES.filter((t) => !run.picks.includes(t));
    void pick(free[Math.floor(Math.random() * free.length)]!);
  }

  async function cashout() {
    if (busy || !active || opened < 1) return;
    setPending('cash');
    try {
      const r = await act<{ run: MinesRun }>('/api/mines/cashout');
      won(r.result.run, r.me);
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  function won(r: MinesRun, fresh: Me) {
    setRun(r);
    setMe(fresh);
    setFx({ kind: 'win', key: Date.now() });
    const prize = r.payout?.brainrotId ? catalog.byId.get(r.payout.brainrotId) : null;
    if (r.multiplier >= 10 || (prize && ['legendary', 'secret'].includes(tierOf(prize.price)))) sfx.bigWin();
    else sfx.cashout();
    haptic('success');
    finish(r);
  }

  function finish(r: MinesRun) {
    queryClient.setQueryData<MinesState>(STATE_KEY, (old) =>
      old
        ? {
            ...old,
            run: null,
            mine: [
              { mines: r.mines, picks: r.picks.length, won: r.status === 'cashed', multiplier: r.status === 'cashed' ? r.multiplier : 0, value: r.payout?.value ?? 0, stakeValue: r.stakeValue, at: Date.now() },
              ...old.mine,
            ].slice(0, 12),
          }
        : old,
    );
    if (r.status === 'cashed') void queryClient.invalidateQueries({ queryKey: STATE_KEY });
  }

  const prize = over && run.payout?.brainrotId ? catalog.byId.get(run.payout.brainrotId) ?? null : null;
  const big = over && run.status === 'cashed' && (run.multiplier >= 10 || (!!prize && ['legendary', 'secret'].includes(tierOf(prize.price))));
  const top = state.data?.top ?? [];
  const mine = state.data?.mine ?? [];

  const usable = me.inventory.some((i) => !i.withdrawalId && catalog.byId.has(i.brainrotId));
  const isWon = over && run.status === 'cashed';
  const lost = over && run.status === 'busted';
  // The next few rungs: what every further clear tile pays.
  const ladder = Array.from({ length: 5 }, (_, i) => opened + i).filter((k) => k === opened || !nextPickProblem(count, k - 1, stakeValue || 1));
  const minesWord = count % 10 === 1 && count !== 11 ? 'мина' : count % 10 >= 2 && count % 10 <= 4 && (count < 12 || count > 14) ? 'мины' : 'мин';

  return (
    <section className="mf" aria-labelledby="mn-title">
      <div className="mf-main">
        <div className="mf-head">
          <h1 id="mn-title" className="mf-title">Мины</h1>
          <button type="button" className="icon-btn mf-help" onClick={() => setHelp(true)} aria-label="Как играть">?</button>
          <div className="mf-step" role="group" aria-label="Сколько мин">
            <button type="button" onClick={() => setCount(count - 1)} disabled={active || busy || count <= MIN_MINES} aria-label="Меньше мин">−</button>
            <span><img src={`${ART}/boom.svg`} alt="" /><b>{count}</b><small>{minesWord}</small></span>
            <button type="button" onClick={() => setCount(count + 1)} disabled={active || busy || count >= MAX_MINES} aria-label="Больше мин">+</button>
          </div>
        </div>

        {active ? (
          <ol className="mf-ladder" aria-label="Множители за следующие клетки">
            {ladder.map((k) => (
              <li key={k} className={cx(k === opened && 'is-now', k === opened + 1 && 'is-next')}>{k === 0 ? 'x0' : mult(minesMultiplier(count, k))}</li>
            ))}
          </ol>
        ) : (
          <div className="segmented mf-presets" role="group" aria-label="Готовый выбор мин">
            {MINES_PRESETS.map((n) => (
              <button key={n} type="button" className="segmented__opt" onClick={() => setCount(n)} disabled={busy} aria-pressed={count === n}>{n}</button>
            ))}
          </div>
        )}

        <div className={cx('mf-yard', active && 'is-live', fx?.kind === 'boom' && 'is-boom')}>
          <Krash pose="peek" mood={isWon ? 'win' : lost ? 'sad' : active ? (nextRisk >= 0.4 ? 'wow' : 'idle') : 'sly'} className="mf-krash" />
          <img className="mf-shovel" src={`${ART}/shovel.svg`} alt="" />
          <span className="mf-fence" aria-hidden="true" />
          <div className="mf-grid" role="grid" aria-label="Поле">
            {TILES.map((t) => {
              const open = !!run?.picks.includes(t);
              const isMine = !!run?.minesAt?.includes(t);
              const bust = run?.bust === t;
              const shown = open || bust || (over && run.minesAt !== null);
              return (
                <button
                  key={t}
                  type="button"
                  role="gridcell"
                  className={cx('mf-tile', shown && 'is-up', shown && !open && !bust && 'is-after', bust && 'is-bust', pending === t && 'is-pending')}
                  onClick={() => void pick(t)}
                  disabled={!active || open || busy || !!problem}
                  aria-label={open ? 'Открыто: чисто' : bust ? 'Мина взорвалась' : shown ? (isMine ? 'Мина' : 'Чисто') : `Клетка ${t + 1}`}
                >
                  <span className="mf-turn">
                    <span className={`mf-sod mf-sod--${(t * 7 + 3) % 4}`} />
                    <span className={cx('mf-soil', shown && isMine && 'is-hot')}>
                      {shown && <img className={isMine ? 'is-mine' : undefined} src={isMine ? `${ART}/boom.svg` : decorFor(decor, t, run?.id ?? 0)} alt="" draggable={false} />}
                    </span>
                  </span>
                  {bust && fx?.kind === 'boom' && <img key={fx.key} className="mf-blast" src={`${ART}/bang.svg`} alt="" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mf-board" role="status">
          {over ? (
            <div className="gm-slip__card mf-slip" data-tone={isWon ? 'lime' : lost ? 'red' : 'stone'} key={run.id}>
              <Krash pose="face" mood={isWon ? 'win' : 'sad'} className="gm-slip__krash" />
              <span className="gm-slip__text">
                <b>{isWon ? `Забрал ${mult(run.multiplier)}` : lost ? 'Бум! Это мина' : 'Раунд закрыт'}</b>
                <small>
                  {isWon ? (
                    <>
                      {prize?.name ?? 'Монеты'}
                      {(run.payout?.coins ?? 0) > 0 && <> + <CountUp to={run.payout!.coins} format={formatCoins} /> B</>}
                    </>
                  ) : lost ? `Ставка ${formatCoins(run.stakeValue)} B сгорела` : 'Ставка вернулась'}
                </small>
              </span>
              {prize && <img src={prize.image} alt="" />}
              {demoRun && <DemoTag />}
            </div>
          ) : (
            <dl className="mf-signs">
              <div data-tone="lime">
                <dt>Сейчас{active && demoRun && <DemoTag />}</dt>
                <dd data-private="stakes">{active && opened > 0 ? `${formatCoins(nowWin)} B` : '—'}</dd>
              </div>
              <div data-tone="sun">
                <dt>Дальше</dt>
                <dd>{opened < MINES_TILES - count ? mult(nextMult) : '—'}</dd>
              </div>
              <div data-tone="red">
                <dt>Шанс мины</dt>
                <dd>{Math.round(nextRisk * 100)}%</dd>
              </div>
            </dl>
          )}
        </div>
      </div>

      <div className="mf-side">
        {mine.length > 0 && (
          <div className="gm-hist" aria-label="Мои раунды">
            {mine.map((m, i) => (
              <span key={`${m.at}-${i}`} className="gm-flag" data-tone={m.won ? (m.multiplier >= 5 ? 'sun' : 'lime') : 'red'} title={`${m.mines} мин · ${m.picks} клеток`}>{m.won ? mult(m.multiplier) : 'бум'}</span>
            ))}
          </div>
        )}

        <section aria-labelledby="mn-top-title">
          <SectionHead icon="trophy" title="Лучшие раунды" />
          {top.length === 0 ? (
            <p className="mf-none">Пока никто не забрал выигрыш. Будь первым!</p>
          ) : (
            <ol className="mf-top">
              {top.map((t, i) => {
                const b = t.brainrotId ? catalog.byId.get(t.brainrotId) : null;
                return (
                  <li key={`${t.at}-${i}`}>
                    <i data-tone={['sun', 'stone', 'orange'][i] ?? 'grape'}>{i + 1}</i>
                    {b && <BrainrotThumb brainrot={b} size={38} />}
                    <span>
                      <b>{t.name}</b>
                      <small>{t.mines} мин · {t.picks} кл. · {mult(t.multiplier)}</small>
                    </span>
                    <em><Coin size={14} /> {formatCoins(t.value)}</em>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <div className="mf-fair">
          <Glyph name="shield" size={30} />
          <p>
            <b>Честная игра</b>
            <span>Мины спрятаны до ставки. Хэш {active ? 'раунда' : 'следующего раунда'}: <code>{(active ? run.hash : state.data?.nextHash ?? '').slice(0, 12)}…</code></span>
            {over && run.seed && (
              <span>
                Ключ прошлого: <code>{run.seed.slice(0, 8)}…</code>{' '}
                {verified === true && <strong className="is-ok">хэш совпал</strong>}
                {verified === false && <strong className="is-bad">хэш не совпал</strong>}
              </span>
            )}
          </p>
        </div>
      </div>

      <Dock className="mf-dock">
        {active ? (
          <>
            <button type="button" className="btn btn--ghost btn--lg mf-random" disabled={busy || !!problem} onClick={pickRandom}>
              <span>Случайная</span>
              <small>{problem === 'limit' ? 'лимит' : `→ ${mult(nextMult)}`}</small>
            </button>
            <button type="button" className="btn btn--gold btn--lg gm-go mf-cash" disabled={busy || opened < 1} onClick={cashout}>
              <span>{opened < 1 ? 'Открой клетку' : 'Забрать'}</span>
              {opened > 0 && <small data-private="stakes">{formatCoins(nowWin)} B · {mult(minesMultiplier(count, opened))}</small>}
            </button>
          </>
        ) : over ? (
          <button type="button" className="btn btn--primary btn--lg gm-go mf-wide" onClick={reset}>Новый раунд</button>
        ) : usable || frozen ? (
          <>
            {startProblem && pickedItems.length > 0 && <p className="gm-err" role="alert">{startProblem}</p>}
            <BetSlot className="mf-slot" items={pickedItems.map((p) => p.b)} demo={pickedItems.some((p) => p.item.demo)} value={stakeValue} onClick={() => setSheet(true)} disabled={busy || frozen} />
            {pickedItems.length || frozen ? (
              <button type="button" className="btn btn--primary btn--lg gm-go mf-start" disabled={!!startProblem || busy} onClick={start}>{pending === 'start' ? 'Секунду…' : frozen ? 'Заморожен' : 'Начать'}</button>
            ) : (
              <button type="button" className="btn btn--primary btn--lg gm-go mf-start" onClick={() => setSheet(true)}>Выбрать</button>
            )}
          </>
        ) : (
          <a className="btn btn--primary btn--lg gm-go mf-wide" href="#/">Ставить нечего — к кейсам</a>
        )}
      </Dock>

      <Sheet open={help} onClose={() => setHelp(false)} title="Как играть">
        <ol className="mf-rules">
          <li>Выбери, сколько мин спрятать под травой, и поставь брейнротов (до {MAX_MINES_ITEMS}).</li>
          <li>Открывай клетки. Чистая поднимает множитель, мина сжигает ставку.</li>
          <li>Забирай после любой клетки: получишь самый дорогой брейнрот, который влезает в ставку × множитель, и сдачу монетами.</li>
        </ol>
        <p className="mf-rules__more">Картинки под травой — просто украшение. Больше мин — множитель растёт быстрее. Выигрыш — до {formatCoins(MAX_MINES_PAYOUT)} B и до x{MAX_MINES_MULT}. Брошенный раунд закроется сам через 30 минут.</p>
      </Sheet>
      <StakeSheet open={sheet} onClose={() => setSheet(false)} picked={pickedItems.map((p) => p.item.id)} max={MAX_MINES_ITEMS} onToggle={toggle} />
      {big && fx && <Confetti key={fx.key} count={70} />}
    </section>
  );
}
