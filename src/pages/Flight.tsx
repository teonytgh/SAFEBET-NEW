/**
 * «Brainrot Flight» (2026-11-09): the page around the 3D show. The bet goes to the server, which takes it, plays the
 * whole flight and pays it before the answer comes back; the show plays that answer. Bets are coins (≥ 15, the owner's
 * rule). Brainrots met on the way add their catalog price to the win — they are not put in the inventory.
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError, api, errorMessage } from '../api/client';
import { act, holdMe, setMe, useCatalog, useMe, type Me } from '../api/queries';
import { Coin } from '../components/Coin';
import { Sheet } from '../components/Sheet';
import { FastToggle } from '../components/Toggle';
import type { PickupLook, Quality } from '../components/flight/FlightScene';
import { makeTimeline, type Timeline } from '../components/flight/timeline';
import { FLIGHT_BET_PRESETS, FLIGHT_SPEEDS, SPEED_TABLES, type FlightEvent, type FlightScript, type FlightSpeed } from '../../shared/flight';
import { round2 } from '../../shared/money';
import { cx, formatCoins } from '../lib/format';
import { sfx, type WindLoop } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import '../styles/flight.css';

const FlightScene = lazy(() => import('../components/flight/FlightScene'));

interface FlightInfo {
  enabled: boolean;
  rtp: number;
  minBet: number;
  maxBet: number;
  maxWin: number;
  maxMult: number;
  landChance: Record<FlightSpeed, number>;
  history: { id: number; bet: number; speed: FlightSpeed; payout: number; landed: boolean; demo: boolean; at: number }[];
}

interface RoundAnswer {
  id: number;
  bet: number;
  speed: FlightSpeed;
  script: FlightScript;
  payout: number;
  demo: boolean;
  balance?: number;
}

const KEY = ['flight'];
const QUALITY_KEY = 'brainrotcrash:flight-quality';
const SPEED_KEY = 'brainrotcrash:flight-speed';
const AUTO_COUNTS = [5, 10, 25, 50] as const;

type QualityPick = 'auto' | Quality;

function read<T extends string>(key: string, fallback: T, allowed: readonly T[]): T {
  try {
    const v = localStorage.getItem(key) as T | null;
    return v && allowed.includes(v) ? v : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, v: string) {
  try {
    localStorage.setItem(key, v);
  } catch {
    /* private mode */
  }
}

/** Auto picks by the device: weak phones start low. */
function autoQuality(): Quality {
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 4;
  if (document.documentElement.dataset.lite !== undefined || cores <= 4 || mem <= 3) return 'low';
  if (cores >= 8 && mem >= 8 && !matchMedia('(pointer: coarse)').matches) return 'high';
  return 'medium';
}
const LOWER: Record<Quality, Quality> = { high: 'medium', medium: 'low', low: 'low' };

const newRequestId = () => (crypto.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/[^A-Za-z0-9]/g, '').slice(0, 40);

export function Flight() {
  const me = useMe();
  const catalog = useCatalog();
  const qc = useQueryClient();
  const info = useQuery({ queryKey: KEY, queryFn: () => api<FlightInfo>('/api/flight'), staleTime: 20_000 });
  const minBet = info.data?.minBet ?? 15;
  const maxBet = info.data?.maxBet ?? 5000;

  const [bet, setBet] = useState(15);
  const [betText, setBetText] = useState('15');
  const [speed, setSpeedState] = useState<FlightSpeed>(() => read(SPEED_KEY, 'normal', FLIGHT_SPEEDS));
  const [qualityPick, setQualityPick] = useState<QualityPick>(() => read(QUALITY_KEY, 'auto', ['auto', 'high', 'medium', 'low'] as const));
  const [autoLevel, setAutoLevel] = useState<Quality>(autoQuality);
  const quality: Quality = qualityPick === 'auto' ? autoLevel : qualityPick;
  const [fast, setFast] = useState(false);
  const [round, setRound] = useState<{ tl: Timeline; answer: RoundAnswer; runId: number } | null>(null);
  const [flying, setFlying] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<RoundAnswer | null>(null);
  const [pops, setPops] = useState<{ id: number; text: string; tone: 'add' | 'mult' | 'rocket' }[]>([]);
  const [autoLeft, setAutoLeft] = useState(0);
  const [autoOpen, setAutoOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const runId = useRef(0);
  const unapplied = useRef<Me | null>(null);
  const engine = useRef<WindLoop | null>(null);
  const hud = { alt: useRef<HTMLElement>(null), dist: useRef<HTMLElement>(null), mult: useRef<HTMLElement>(null), win: useRef<HTMLElement>(null) };
  const shown = useRef({ alt: -1, dist: -1, reached: -2 });

  const balance = me.user.balance;
  const frozen = !!me.user.frozen;
  const busy = flying || pending;
  const enabled = info.data?.enabled !== false;

  // Leaving mid-flight: the flight is already paid — show the real balance at once.
  useEffect(
    () => () => {
      runId.current++;
      engine.current?.stop();
      if (unapplied.current) setMe(unapplied.current);
      holdMe(false);
    },
    [],
  );

  function setSpeed(s: FlightSpeed) {
    setSpeedState(s);
    save(SPEED_KEY, s);
  }
  function pickQuality(q: QualityPick) {
    setQualityPick(q);
    save(QUALITY_KEY, q);
  }
  function applyBet(n: number) {
    const v = Math.max(minBet, Math.min(maxBet, round2(n)));
    setBet(v);
    setBetText(String(v));
  }
  function stepBet(dir: 1 | -1) {
    const list = [...FLIGHT_BET_PRESETS].filter((p) => p >= minBet && p <= maxBet);
    const next = dir > 0 ? list.find((p) => p > bet) ?? maxBet : [...list].reverse().find((p) => p < bet) ?? minBet;
    applyBet(next);
  }

  const betError =
    !Number.isFinite(bet) || bet < minBet ? `Минимум ${minBet} B` : bet > maxBet ? `Максимум ${formatCoins(maxBet)} B` : bet > balance ? 'Не хватает монет' : null;

  const looks = useMemo<(PickupLook | null)[]>(() => {
    if (!round) return [];
    return round.answer.script.events.map((e) => {
      if (e.k !== 'add') return null;
      const b = e.brainrotId ? catalog.byId.get(e.brainrotId) : null;
      return b ? { image: b.image, name: b.name, price: `${formatCoins(e.v)} B` } : { image: '/coin-256.webp', name: 'Монеты', price: `${formatCoins(e.v)} B` };
    });
  }, [round, catalog]);

  const start = useCallback(async () => {
    if (busy || frozen || betError || !enabled) return;
    const id = ++runId.current;
    const requestId = newRequestId();
    setPending(true);
    setResult(null);
    let r: { result: RoundAnswer; me: Me } | null = null;
    try {
      r = await act<RoundAnswer>('/api/flight/play', { bet, speed, requestId });
    } catch (e) {
      // A lost answer: the flight may already be paid — ask for it before giving up.
      if (!(e instanceof ApiError) || e.status >= 500) {
        r = await api<{ result: RoundAnswer; me: Me }>(`/api/flight/round/${requestId}`).catch(() => null);
      }
      if (!r) {
        if (runId.current === id) {
          sfx.error();
          toast(errorMessage(e), 'error');
          setPending(false);
          setAutoLeft(0);
        }
        return;
      }
    }
    if (runId.current !== id) return;
    setPending(false);
    unapplied.current = r.me;
    holdMe(true);
    shown.current = { alt: -1, dist: -1, reached: -2 };
    setPops([]);
    setRound({ tl: makeTimeline(r.result.script), answer: r.result, runId: id });
    setFlying(true);
    haptic('tap');
    sfx.whoosh();
    try {
      engine.current?.stop();
      engine.current = sfx.wind();
      engine.current.set(0.35);
    } catch {
      engine.current = null;
    }
  }, [busy, frozen, betError, enabled, bet, speed]);

  // Autoplay: the next flight a moment after the last one ends, while coins last.
  useEffect(() => {
    if (flying || pending || autoLeft <= 0) return;
    if (bet > balance) {
      setAutoLeft(0);
      toast('Автоигра остановлена — не хватает монет', 'error');
      return;
    }
    const t = setTimeout(() => {
      setAutoLeft((n) => n - 1);
      void start();
    }, round ? 1400 : 200);
    return () => clearTimeout(t);
  }, [flying, pending, autoLeft, bet, balance, start, round]);

  function finish() {
    if (!round) return;
    const a = round.answer;
    engine.current?.stop();
    engine.current = null;
    if (unapplied.current) setMe(unapplied.current);
    unapplied.current = null;
    holdMe(false);
    setFlying(false);
    setResult(a);
    void qc.invalidateQueries({ queryKey: KEY });
    if (a.payout > 0) {
      if (a.payout >= a.bet * 10) sfx.bigWin();
      else sfx.win();
      haptic('success');
    } else {
      sfx.lose();
      haptic('error');
    }
  }

  const onFrame = useCallback(
    (f: { t: number; alt: number; dist: number; reached: number; done: boolean }) => {
      const s = shown.current;
      const alt = Math.round(f.alt);
      const dist = Math.round(f.dist);
      if (alt !== s.alt && hud.alt.current) hud.alt.current.textContent = `${alt} м`;
      if (dist !== s.dist && hud.dist.current) hud.dist.current.textContent = `${dist} м`;
      s.alt = alt;
      s.dist = dist;
      if (round && f.reached !== s.reached) {
        s.reached = f.reached;
        const total = f.reached >= 0 ? round.answer.script.events[f.reached]!.total : round.answer.bet;
        if (hud.win.current) hud.win.current.textContent = formatCoins(total);
        if (hud.mult.current) hud.mult.current.textContent = `x${(total / round.answer.bet).toFixed(2)}`;
      }
      if (engine.current) engine.current.set(f.done ? 0 : 0.3 + Math.min(0.4, f.alt / 600));
      if (f.done && flying) finish();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round, flying],
  );

  const onReach = useCallback((i: number, e: FlightEvent) => {
    const text =
      e.k === 'add'
        ? `+${formatCoins(e.v)} B`
        : e.k === 'mult'
          ? `x${e.m}`
          : e.k === 'rocket'
            ? 'Ракета! ÷2'
            : '';
    if (!text) return;
    const tone = e.k === 'add' ? 'add' : e.k === 'mult' ? 'mult' : 'rocket';
    setPops((p) => [...p.slice(-2), { id: i, text, tone }]);
    if (e.k === 'add') sfx.coin();
    else if (e.k === 'mult') sfx.cashout();
    haptic(e.k === 'rocket' ? 'error' : 'tick');
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const onHit = useCallback((fatal: boolean) => {
    sfx.boom();
    haptic(fatal ? 'error' : 'land');
    if (fatal) {
      setPops((p) => [...p.slice(-2), { id: 1000, text: 'Сбит!', tone: 'rocket' }]);
      // Downed: nothing is paid — the HUD stops promising the carried total.
      if (hud.win.current) hud.win.current.textContent = '0';
      if (hud.mult.current) hud.mult.current.textContent = 'x0';
    }
  }, []);
  const onSplash = useCallback(() => sfx.whoosh(), []);
  const onTouch = useCallback(() => {
    sfx.land();
    haptic('land');
  }, []);
  const onLowFps = useCallback(() => {
    if (qualityPick === 'auto') setAutoLevel((q) => LOWER[q]);
  }, [qualityPick]);

  const potential = round && flying ? null : result;
  const table = SPEED_TABLES[speed];
  const chance = info.data?.landChance?.[speed];

  return (
    <div className="page flight">
      <h1 className="visually-hidden">Brainrot Flight</h1>
      <div className="flight__stage">
        <Suspense fallback={<div className="flight__loading">Готовим самолёт…</div>}>
          <FlightScene
            timeline={round?.tl ?? null}
            runId={round?.runId ?? 0}
            looks={looks}
            quality={quality}
            rate={fast ? 1.8 : 1}
            onFrame={onFrame}
            onReach={onReach}
            onHit={onHit}
            onSplash={onSplash}
            onTouch={onTouch}
            onLowFps={onLowFps}
          />
        </Suspense>
        <div className="flight__hud" aria-live="polite">
          <div className="flight__stat">
            <span>Высота</span>
            <b ref={hud.alt}>0 м</b>
          </div>
          <div className="flight__stat">
            <span>Путь</span>
            <b ref={hud.dist}>0 м</b>
          </div>
          <div className="flight__stat flight__stat--mult">
            <span>Множ.</span>
            <b ref={hud.mult}>x1.00</b>
          </div>
          <div className="flight__stat flight__stat--win">
            <span>Выигрыш</span>
            <b>
              <Coin size={14} /> <i ref={hud.win}>{formatCoins(round?.answer.bet ?? bet)}</i>
            </b>
          </div>
        </div>
        <div className="flight__pops">
          {pops.map((p) => (
            <div key={`${round?.runId}-${p.id}`} className={cx('flight__pop', `is-${p.tone}`)}>
              {p.text}
            </div>
          ))}
        </div>
        {potential && (
          <div className={cx('flight__result', potential.payout > 0 ? 'is-win' : 'is-lose')}>
            {potential.payout > 0 ? (
              <>
                <b>{potential.payout >= potential.bet ? 'Посадка!' : 'Посадка — но ракеты съели часть'}</b>
                <span>
                  Выплата {formatCoins(potential.payout)} B · x{(potential.payout / potential.bet).toFixed(2)}
                </span>
              </>
            ) : (
              <>
                <b>Самолёт сбит</b>
                <span>Ставка {formatCoins(potential.bet)} B сгорела</span>
              </>
            )}
            {potential.demo && <em>ДЕМО</em>}
          </div>
        )}
        {!enabled && <div className="flight__off">Brainrot Flight на техобслуживании</div>}
      </div>

      <section className="flight__panel" aria-label="Ставка">
        <div className="flight__speeds" role="radiogroup" aria-label="Скорость">
          {FLIGHT_SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={speed === s}
              className={cx('flight__speed', speed === s && 'is-on', `is-${s}`)}
              disabled={busy}
              onClick={() => setSpeed(s)}
            >
              <b>{SPEED_TABLES[s].label}</b>
              <small>{info.data ? `посадка ${Math.round(info.data.landChance[s])}%` : SPEED_TABLES[s].risk}</small>
            </button>
          ))}
        </div>

        <div className="flight__betrow">
          <div className="flight__balance" data-private="balance">
            <span>Баланс</span>
            <b>
              <Coin size={14} /> {formatCoins(balance)}
            </b>
          </div>
          <div className={cx('flight__bet', betError && 'is-bad')}>
            <button type="button" className="flight__step" aria-label="Меньше" disabled={busy || bet <= minBet} onClick={() => stepBet(-1)}>
              −
            </button>
            <label>
              <span>Ставка</span>
              <input
                inputMode="decimal"
                value={betText}
                disabled={busy}
                onChange={(e) => {
                  const t = e.target.value.replace(',', '.').replace(/[^\d.]/g, '');
                  setBetText(t);
                  const n = Number(t);
                  if (Number.isFinite(n)) setBet(round2(n));
                }}
                onBlur={() => applyBet(Number(betText) || minBet)}
              />
            </label>
            <button type="button" className="flight__step" aria-label="Больше" disabled={busy || bet >= maxBet} onClick={() => stepBet(1)}>
              +
            </button>
          </div>
        </div>
        <div className="flight__presets">
          {FLIGHT_BET_PRESETS.filter((p) => p >= minBet && p <= maxBet).map((p) => (
            <button key={p} type="button" className={cx('chip', bet === p && 'is-on')} disabled={busy} onClick={() => applyBet(p)}>
              {formatCoins(p)}
            </button>
          ))}
        </div>
        {betError && !busy && <p className="flight__err">{betError}</p>}

        <div className="flight__actions">
          <button type="button" className={cx('btn btn--ghost flight__auto', autoLeft > 0 && 'is-on')} onClick={() => (autoLeft > 0 ? setAutoLeft(0) : setAutoOpen(true))} disabled={frozen || !enabled}>
            {autoLeft > 0 ? `Стоп · ${autoLeft}` : 'Авто'}
          </button>
          <button type="button" className="btn btn--primary flight__go" disabled={busy || frozen || !!betError || !enabled} onClick={() => void start()}>
            {pending ? 'Секунду…' : flying ? 'Летим…' : `Лететь · ${formatCoins(bet)} B`}
          </button>
        </div>

        <div className="flight__opts">
          <label className="flight__opt">
            <FastToggle on={fast} onChange={setFast} /> Быстро
          </label>
          <label className="flight__opt">
            Графика
            <select value={qualityPick} onChange={(e) => pickQuality(e.target.value as QualityPick)}>
              <option value="auto">Авто ({autoLevel === 'high' ? 'высокая' : autoLevel === 'medium' ? 'средняя' : 'низкая'})</option>
              <option value="high">Высокая</option>
              <option value="medium">Средняя</option>
              <option value="low">Низкая</option>
            </select>
          </label>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setRulesOpen(true)}>
            Как играть
          </button>
        </div>

        {!!info.data?.history.length && (
          <div className="flight__history" aria-label="Мои полёты">
            {info.data.history.map((h) => (
              <span key={h.id} className={cx('flight__h', h.payout > 0 ? 'is-win' : 'is-lose')} title={`${SPEED_TABLES[h.speed].label} · ставка ${formatCoins(h.bet)} B`}>
                {h.payout > 0 ? `x${(h.payout / h.bet).toFixed(2)}` : '✕'}
              </span>
            ))}
          </div>
        )}
      </section>

      <Sheet open={autoOpen} onClose={() => setAutoOpen(false)} title="Автоигра">
        <p className="muted">
          Самолёт будет взлетать сам со ставкой {formatCoins(bet)} B на скорости «{table.label}». Остановится, когда кончатся монеты или ты нажмёшь «Стоп».
        </p>
        <div className="flight__autolist">
          {AUTO_COUNTS.map((n) => (
            <button
              key={n}
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setAutoOpen(false);
                setAutoLeft(n);
              }}
            >
              {n} полётов
            </button>
          ))}
        </div>
      </Sheet>

      <Sheet open={rulesOpen} onClose={() => setRulesOpen(false)} title="Как играть">
        <div className="flight__rules">
          <p>Ставка — от {minBet} B. Самолёт взлетает с авианосца и летит по маршруту. Выигрыш начинается со ставки.</p>
          <ul>
            <li>Брейнрот по пути — его цена из каталога добавляется к выигрышу (в инвентарь он не попадает).</li>
            <li>Жетон ×2…×5 умножает выигрыш.</li>
            <li>Ракета, которую самолёт переживает, делит выигрыш пополам.</li>
            <li>Долетел до второго авианосца — выигрыш твой. Сбит по пути — ставка сгорает.</li>
          </ul>
          <p>
            Скорость — это риск: чем быстрее, тем длиннее маршрут и крупнее находки, но реже посадка. Шанс посадки сейчас: {FLIGHT_SPEEDS.map((s) => `${SPEED_TABLES[s].label} ${info.data?.landChance[s] ?? '—'}%`).join(', ')}.
            {chance !== undefined && ` Выбрано: ${table.label}, ${chance}%.`}
          </p>
          <p>
            RTP игры — {info.data ? Math.round(info.data.rtp * 100) : 94}% на любой скорости. Максимальный выигрыш — x{info.data?.maxMult ?? 250} ставки. Весь полёт рассчитывается на сервере до анимации из твоей пары сидов
            «Честной игры» (Настройки) — анимация только показывает уже решённый результат; закрыл приложение — выигрыш всё равно зачислен.
          </p>
        </div>
      </Sheet>
    </div>
  );
}
