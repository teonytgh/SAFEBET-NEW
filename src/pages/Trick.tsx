import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Burst, Confetti, CountUp } from '../components/Fx';
import { NightSky, PumpkinDefs } from '../components/HalloweenArt';
import { Icon } from '../components/Icon';
import type { InventoryItem } from '../components/InventoryGrid';
import { StakeSheet } from '../components/StakeSheet';
import { House, Walker, type DoorState } from '../components/Street';
import { FastToggle } from '../components/Toggle';
import { ApiError, api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe, type Me } from '../api/queries';
import { round2 } from '../../shared/money';
import {
  HOUSES,
  HOUSE_IDS,
  MAX_STOPS,
  MAX_TRICK_ITEMS,
  MAX_TRICK_MULT,
  MIN_TRICK_STAKE,
  house,
  knocksFromDigest,
  routeChance,
  routeMultiplier,
  routeProblem,
  trickMessage,
  type HouseId,
  type TrickResult,
  type TrickState,
} from '../../shared/trick';
import { cx, formatChance, formatCoins } from '../lib/format';
import { sha256Hex, sleep, timeLeft } from '../lib/halloween';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { useNow } from '../lib/useNow';
import { toast } from '../store/toast';

const STATE_KEY = ['trick'] as const;
const COIN_CHIPS = [10, 50, 100, 500];
const MEDALS = ['🥇', '🥈', '🥉'];
const mult = (x: number) => `x${x.toFixed(2)}`;
const NO_DOORS = Object.fromEntries(HOUSE_IDS.map((h) => [h, 'shut'])) as Record<HouseId, DoorState>;
const NO_CANDY = Object.fromEntries(HOUSE_IDS.map((h) => [h, 0])) as Record<HouseId, number>;

type Phase = 'plan' | 'walking' | 'done';

export function Trick() {
  const me = useMe();
  const catalog = useCatalog();
  const now = useNow(1000);
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<TrickState>('/api/trick'), staleTime: 30_000 });
  const [route, setRoute] = useState<HouseId[]>(['granny', 'farm']);
  const [picked, setPicked] = useState<number[]>([]);
  const [coinsText, setCoinsText] = useState('10');
  const [fast, setFast] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [pending, setPending] = useState(false);
  const [phase, setPhase] = useState<Phase>('plan');
  const [doors, setDoors] = useState(NO_DOORS);
  const [candy, setCandy] = useState(NO_CANDY);
  const [walker, setWalker] = useState({ at: 0, walking: false });
  const [shout, setShout] = useState<string | null>(null);
  const [pop, setPop] = useState<{ house: HouseId; text: string; key: number } | null>(null);
  const [scare, setScare] = useState<{ house: HouseId; key: number } | null>(null);
  const [night, setNight] = useState<{ result: TrickResult; key: number } | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const unapplied = useRef<Me | null>(null);

  useEffect(
    () => () => {
      if (unapplied.current) setMe(unapplied.current);
    },
    [],
  );

  // Provably fair: the revealed key hashes to what was shown, and the doors follow from it.
  useEffect(() => {
    if (!night) return;
    let alive = true;
    const r = night.result;
    Promise.all([sha256Hex(r.seed), sha256Hex(trickMessage(r.seed))])
      .then(([h, k]) => {
        const knocks = knocksFromDigest(r.route, k);
        if (alive) setVerified(h === r.hash && knocks.length === r.knocks.length && knocks.every((x, i) => x === r.knocks[i]));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [night]);

  const ev = state.data?.event;
  const endsAt = ev ? ev.endsAt : me.halloween?.endsAt ?? 0;
  const active = (ev ? ev.enabled : !!me.halloween) && endsAt > now;
  const frozen = !!me.user.frozen;
  const walking = phase === 'walking';
  const busy = pending || walking;
  const pickedItems = picked.flatMap((id) => {
    const item = me.inventory.find((i) => i.id === id && !i.withdrawalId);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const itemsValue = round2(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const coinsRaw = Number(coinsText.replace(',', '.'));
  const coins = Number.isFinite(coinsRaw) && coinsRaw > 0 ? Math.floor(coinsRaw * 100) / 100 : 0;
  const stakeValue = round2(itemsValue + coins);
  const multiplier = routeMultiplier(route);
  const chance = routeChance(route);
  const routeIssue = routeProblem(route);
  const problem = !active
    ? 'Ивент закончился'
    : frozen
      ? 'Аккаунт заморожен — играть нельзя'
      : routeIssue === 'empty'
        ? 'Нажимай на дома — так строится маршрут'
        : routeIssue === 'too_scary'
          ? `Слишком страшный маршрут — больше x${MAX_TRICK_MULT}`
          : stakeValue < MIN_TRICK_STAKE
            ? 'Поставь брейнротов или монеты'
            : coins > me.user.balance
              ? 'Не хватает монет на балансе'
              : null;

  function addStop(id: HouseId) {
    if (busy) return;
    if (phase === 'done') reset();
    if (route.length >= MAX_STOPS) {
      sfx.error();
      toast(`За ночь — до ${MAX_STOPS} стуков. Убери дом из маршрута`);
      return;
    }
    sfx.tap();
    setRoute((r) => [...r, id]);
  }

  function removeStop(k: number) {
    if (busy) return;
    sfx.tap();
    if (phase === 'done') reset();
    setRoute((r) => r.filter((_, i) => i !== k));
  }

  function toggle(item: InventoryItem) {
    if (picked.includes(item.id)) {
      sfx.tap();
      setPicked((list) => list.filter((id) => id !== item.id));
      return;
    }
    if (pickedItems.length >= MAX_TRICK_ITEMS) {
      sfx.error();
      toast(`В ставку — до ${MAX_TRICK_ITEMS} брейнротов`);
      return;
    }
    sfx.tap();
    setPicked((list) => [...list.filter((id) => pickedItems.some((p) => p.item.id === id)), item.id]);
  }

  function setCoins(value: number) {
    sfx.tick();
    setCoinsText(String(Math.max(0, Math.floor(value * 100) / 100)));
  }

  /** Back home: doors shut, the bucket empty, ready for the next night. */
  function reset() {
    setPhase('plan');
    setDoors(NO_DOORS);
    setCandy(NO_CANDY);
    setScare(null);
    setPop(null);
    setShout(null);
    setWalker({ at: 0, walking: false });
  }

  async function go() {
    if (busy || problem) return;
    setPending(true);
    let r: { result: TrickResult; me: Me };
    try {
      r = await act<TrickResult>('/api/trick/walk', { route, itemIds: pickedItems.map((p) => p.item.id), coins });
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      setPending(false);
      if (e instanceof ApiError && e.code === 'event_over') void queryClient.invalidateQueries({ queryKey: STATE_KEY });
      return;
    }
    const res = r.result;
    unapplied.current = r.me;
    setPending(false);
    setPicked([]);
    setVerified(null);
    setNight({ result: res, key: Date.now() });
    reset();
    setPhase('walking');
    haptic('tap');
    queryClient.setQueryData<TrickState>(STATE_KEY, (old) => (old ? { ...old, nextHash: res.nextHash } : old));
    const top = scene.current?.getBoundingClientRect().top ?? 0;
    if (top < 56 || top > window.innerHeight * 0.4) window.scrollBy({ top: top - 72, behavior: 'smooth' });

    const pace = fast ? 0.45 : 1;
    let bag = 0;
    setShout('Ночь началась — идём за сладостями!');
    await sleep(500 * pace);
    for (let k = 0; k < res.knocks.length; k++) {
      const id = res.route[k]!;
      setWalker({ at: HOUSE_IDS.indexOf(id), walking: true });
      setShout(`Стук ${k + 1} из ${res.route.length}: ${house(id)!.name}`);
      await sleep(650 * pace);
      setWalker((w) => ({ ...w, walking: false }));
      setDoors((d) => ({ ...d, [id]: 'knock' }));
      sfx.knock();
      haptic('tap');
      await sleep(620 * pace);
      sfx.creak();
      if (res.knocks[k]) {
        bag++;
        setDoors((d) => ({ ...d, [id]: 'treat' }));
        setCandy((c) => ({ ...c, [id]: c[id] + 1 }));
        setPop({ house: id, text: `Сладость! ${mult(routeMultiplier(res.route.slice(0, k + 1)))}`, key: Date.now() });
        setShout(k + 1 < res.route.length ? `Сладость! Мешок уже на ${mult(routeMultiplier(res.route.slice(0, k + 1)))}` : 'Последняя дверь — и снова сладость!');
        sfx.chime(k);
        await sleep(850 * pace);
        setDoors((d) => ({ ...d, [id]: 'shut' }));
      } else {
        setDoors((d) => ({ ...d, [id]: 'trick' }));
        setScare({ house: id, key: Date.now() });
        setShout(`Гадость! ${house(id)!.monster} отобрал мешок`);
        sfx.ghost();
        sfx.crack();
        haptic('error');
        await sleep(1500 * pace);
      }
    }
    unapplied.current = null;
    setMe(r.me);
    setPhase('done');
    setWalker((w) => ({ ...w, walking: false }));
    if (res.won) {
      const prize = res.payout.brainrotId ? catalog.byId.get(res.payout.brainrotId) : null;
      if (res.multiplier >= 10 || (prize && ['legendary', 'secret'].includes(tierOf(prize.price)))) sfx.bigWin();
      else sfx.win();
      haptic('success');
      setShout(`Мешок полон: ${bag} ${bag === 1 ? 'сладость' : 'сладости'} — ${mult(res.multiplier)}!`);
    } else sfx.lose();
    queryClient.setQueryData<TrickState>(STATE_KEY, (old) =>
      old ? { ...old, mine: [{ route: res.route, won: res.won, multiplier: res.multiplier, value: res.payout.value, stakeValue: res.stakeValue, at: Date.now() }, ...old.mine].slice(0, 12) } : old,
    );
    if (res.won) void queryClient.invalidateQueries({ queryKey: STATE_KEY });
  }

  const r = night?.result ?? null;
  const done = phase === 'done' && !!r;
  const prize = done && r.payout.brainrotId ? catalog.byId.get(r.payout.brainrotId) ?? null : null;
  const big = done && r.won && (r.multiplier >= 10 || (!!prize && ['legendary', 'secret'].includes(tierOf(prize.price))));
  const stops = (id: HouseId) => route.flatMap((h, i) => (h === id ? [i + 1] : []));
  const top = state.data?.top ?? [];
  const mine = state.data?.mine ?? [];
  const bucket = Object.values(candy).reduce((a, b) => a + b, 0);

  return (
    <section className="game trick" aria-labelledby="trick-title">
      <PumpkinDefs />
      <div className="pk-head">
        <h1 id="trick-title" className="page-title">
          Сладость или гадость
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

      <div className={cx('pk-scene', 'ts-scene', walking && 'is-walking', done && (r.won ? 'is-won' : 'is-lost'), scare && 'is-scared', big && 'is-big')} ref={scene}>
        <NightSky />
        <p className="rc-shout" role="status">
          <span key={shout ?? 'idle'}>{shout ?? (route.length ? `Маршрут: ${route.length} ${route.length === 1 ? 'дверь' : 'двери'} · ${mult(multiplier)}` : 'Нажми на дома, в какие стучать')}</span>
        </p>
        <div className="ts-street">
          <div className="ts-houses">
            {HOUSES.map((h) => (
              <div key={h.id} className="ts-lot">
                <House id={h.id} door={doors[h.id]} stops={phase === 'done' || walking ? [] : stops(h.id)} done={candy[h.id]} disabled={busy || !active} onPick={() => addStop(h.id)} />
                {pop?.house === h.id && (
                  <span key={pop.key} className="ts-pop" aria-hidden="true">
                    <Burst count={18} spread={0.6} className="fx-burst--candy" />
                    <b>{pop.text}</b>
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="ts-road">
            <Walker at={walker.at} walking={walker.walking} scared={!!scare} candy={bucket} />
          </div>
        </div>
        <span className="pk-fog pk-fog--front" aria-hidden="true" />
        {scare && (
          <span key={scare.key} className={cx('ts-scare', `ts-scare--${scare.house}`)} aria-hidden="true">
            <span className="ts-scare__flash" />
            <svg className="ts-monster" viewBox="0 0 100 110">
              <path className="ts-monster__body" d="M14 108C10 70 18 34 50 10c32 24 40 60 36 98-8-6-14-6-18 0-6-6-12-6-18 0-6-6-12-6-18 0-4-6-10-6-18 0z" />
              <path className="ts-monster__eye" d="M30 52c6-6 14-6 18 2-6 4-12 4-18-2zM70 52c-6-6-14-6-18 2 6 4 12 4 18-2z" />
              <path className="ts-monster__mouth" d="M30 74c12 10 28 10 40 0l-4 10-5-5-5 7-6-7-5 7-5-7-5 5z" />
            </svg>
            <span className="ts-scare__text">{house(scare.house)!.monster}!</span>
          </span>
        )}
        {done && r.won && (
          <button type="button" className="ts-result is-won" onClick={reset}>
            <span className="ts-result__title">Сладость! {mult(r.multiplier)}</span>
            {prize && <img className="ts-result__img" src={prize.image} alt="" />}
            <span className="ts-result__name">{prize?.name ?? 'Монеты'}</span>
            {r.payout.coins > 0 && (
              <span className="ts-result__coins">
                +<CountUp to={r.payout.coins} format={formatCoins} /> <Coin size={16} />
              </span>
            )}
            <span className="ts-result__hint">Нажми — новая ночь</span>
          </button>
        )}
        {done && !r.won && (
          <button type="button" className="ts-result is-lost" onClick={reset}>
            <span className="ts-result__title">Гадость!</span>
            <span className="ts-result__name">
              {house(r.route[r.knocks.length - 1]!)!.monster} у двери {r.knocks.length} из {r.route.length}
            </span>
            <span className="ts-result__hint">Нажми — новая ночь</span>
          </button>
        )}
      </div>

      <div className="ts-route" aria-label="Маршрут">
        {route.length === 0 ? (
          <span className="ts-route__empty">Маршрут пуст — нажми на дом</span>
        ) : (
          route.map((h, k) => (
            <button key={`${h}-${k}`} type="button" className={cx('ts-stop', `ts-stop--${h}`)} onClick={() => removeStop(k)} disabled={busy} aria-label={`Убрать ${house(h)!.name} из маршрута`}>
              <i>{k + 1}</i>
              {house(h)!.name}
              <Icon name="close" size={12} />
            </button>
          ))
        )}
      </div>
      <dl className="up-summary ts-summary">
        <div>
          <dt>Дверей</dt>
          <dd>
            {route.length}/{MAX_STOPS}
          </dd>
        </div>
        <div>
          <dt>Шанс</dt>
          <dd className="is-green">{route.length ? formatChance(chance) : '—'}</dd>
        </div>
        <div>
          <dt>Множитель</dt>
          <dd className="is-gold">{route.length ? mult(multiplier) : '—'}</dd>
        </div>
      </dl>

      <div className="bet-panel hw-panel">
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
            <span className="select__text">Брейнроты в ставку (до {MAX_TRICK_ITEMS})</span>
          )}
          <Icon name="chevronDown" size={18} />
        </button>

        <div className="hw-coins">
          <label className="hw-coins__field">
            <Coin size={16} />
            <input inputMode="decimal" aria-label="Монеты в ставку" value={coinsText} disabled={busy || !active} onChange={(e) => setCoinsText(e.target.value.replace(/[^\d.,]/g, '').slice(0, 12))} />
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
          <button type="button" className="btn btn--primary btn--lg btn--block hw-drop" onClick={reset}>
            <Icon name="reset" size={20} /> Новая ночь
          </button>
        ) : (
          <button type="button" className="btn btn--primary btn--lg btn--block hw-drop" disabled={!!problem || busy} onClick={go}>
            {walking ? (
              'Идём по улице…'
            ) : pending ? (
              'Секунду…'
            ) : !problem ? (
              <>
                <Icon name="pumpkin" size={20} /> Стучать · {formatCoins(stakeValue)} → {formatCoins(Math.floor(stakeValue * multiplier * 100) / 100)} B
              </>
            ) : (
              'Сладость или гадость?'
            )}
          </button>
        )}
        {problem && active && phase === 'plan' && <p className="hint">{problem}</p>}
        <p className="hint hint--left">
          Выбери, в какие двери стучать и в каком порядке (до {MAX_STOPS}, можно в один дом несколько раз). Чем страшнее дом, тем реже там сладости и тем выше
          множитель; множители маршрута перемножаются. Гадость за любой дверью — ставка сгорает. Сладости до конца — самый дорогой брейнрот, который влезает в ставку ×
          множитель, и сдача монетами.
        </p>
      </div>

      <p className="pk-fair hw-fair">
        <Icon name="shield" size={14} /> Честная игра · следующая ночь: хэш <code>{(state.data?.nextHash ?? '').slice(0, 12)}…</code>
        {r && phase === 'done' && (
          <>
            {' '}
            · ключ прошлой <code>{r.seed.slice(0, 8)}…</code>{' '}
            {verified === true && <span className="pk-fair__ok">совпадает ✓</span>}
            {verified === false && <span className="pk-fair__bad">не совпадает</span>}
          </>
        )}
      </p>

      {mine.length > 0 && (
        <div className="history" aria-label="Мои ночи">
          {mine.map((m, i) => (
            <span key={`${m.at}-${i}`} className={cx('history__chip', m.won ? 'is-high' : 'is-low')} title={m.route.map((h) => house(h)?.name).join(' → ')}>
              {m.won ? mult(m.multiplier) : '✕'}
            </span>
          ))}
        </div>
      )}

      <section className="panel hw-top" aria-labelledby="ts-top-title">
        <h2 id="ts-top-title" className="panel__title">
          {active ? 'Самые сладкие ночи' : 'Итоги'}
        </h2>
        {top.length === 0 ? (
          <p className="hint hint--left">Пока никто не собрал полный мешок. Будь первым!</p>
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
                      {t.route.length} {t.route.length === 1 ? 'дверь' : 'двери'} · {mult(t.multiplier)}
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

      <StakeSheet open={sheet} onClose={() => setSheet(false)} picked={pickedItems.map((p) => p.item.id)} max={MAX_TRICK_ITEMS} onToggle={toggle} />
      {big && night && <Confetti key={night.key} count={70} />}
    </section>
  );
}
