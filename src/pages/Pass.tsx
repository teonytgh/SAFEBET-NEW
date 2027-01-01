import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Coin } from '../components/Coin';
import { Glyph } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { Ticket } from '../components/Ticket';
import { Dock } from '../components/goo/Dock';
import { Krash } from '../components/goo/Krash';
import { Scene } from '../components/goo/Scene';
import { useHat } from '../components/goo/hat';
import { api, errorMessage } from '../api/client';
import { act, setMe, useCatalog } from '../api/queries';
import type { PassState } from '../../server/pass';
import { PASS_LEVELS, PASS_QUEST_XP, passCaseFor, type PassReward, type PassTrack } from '../../shared/pass';
import { payoutFor } from '../../shared/payout';
import { cx, formatCoins, plural } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic, openInvoice } from '../lib/telegram';
import { useNow } from '../lib/useNow';
import { toast } from '../store/toast';
import '../styles/goo/pass.css';

const PASS_KEY = ['pass'] as const;

const daysLeft = (ms: number) => {
  const d = Math.max(0, Math.ceil(ms / 86_400_000));
  return d === 1 ? 'последний день' : `ещё ${d} ${plural(d, 'день', 'дня', 'дней')}`;
};

/**
 * «Батл пасс» — a rollercoaster (2027-01): the season's 30 levels are stops on one rail, FREE rewards above it, BPlus ones
 * below, Крашик's cart stands where the player is. Experience comes from real stakes and claimed quests; a reached reward is
 * claimed with a tap, or all at once from the dock.
 */
export function Pass() {
  const now = useNow(60_000);
  const state = useQuery({ queryKey: PASS_KEY, queryFn: () => api<PassState>('/api/pass'), staleTime: 15_000 });
  const [busy, setBusy] = useState<string | null>(null);
  const [waiting, setWaiting] = useState<number | null>(null);
  const s = state.data;

  // After paying, the bot's webhook opens BPlus a moment later: poll the order until it is paid.
  useEffect(() => {
    if (waiting === null) return;
    let stop = false;
    const started = Date.now();
    const poll = async () => {
      while (!stop && Date.now() - started < 90_000) {
        try {
          const o = await api<{ status: string }>(`/api/pass/orders/${waiting}`);
          if (o.status === 'paid') {
            sfx.bigWin();
            haptic('success');
            toast('BPlus открыт — забирай награды!', 'success');
            await state.refetch();
            break;
          }
        } catch {
          // Try again.
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (!stop) setWaiting(null);
    };
    void poll();
    return () => {
      stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting]);

  async function claim(level?: number, track?: PassTrack) {
    const key = level ? `${track}:${level}` : 'all';
    setBusy(key);
    try {
      const r = await act<{ rewards: unknown[]; total: number }>('/api/pass/claim', level ? { level, track } : {});
      setMe(r.me);
      sfx.win();
      haptic('success');
      toast(`Получено наград: ${r.result.rewards.length} · ≈ ${formatCoins(r.result.total)} B`, 'success');
      await state.refetch();
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(null);
    }
  }

  async function buy() {
    setBusy('buy');
    try {
      const inv = await api<{ orderId: number; link: string }>('/api/pass/buy', { method: 'POST' });
      haptic('tap');
      const status = await openInvoice(inv.link);
      if (status === 'paid' || status === 'pending') setWaiting(inv.orderId);
      else if (status === 'failed') toast('Оплата не прошла — попробуй ещё раз', 'error');
      else toast('Оплата отменена');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(null);
    }
  }

  if (!s) return <div className="page-loading" aria-busy="true" />;
  const claimed = new Set(s.claimed);
  const claimable = Array.from({ length: s.level }, (_, i) => i + 1).reduce(
    (n, level) => n + (s.free[level - 1] && !claimed.has(`free:${level}`) ? 1 : 0) + (s.plus && s.plusTrack[level - 1] && !claimed.has(`plus:${level}`) ? 1 : 0),
    0,
  );
  const pct = s.level >= PASS_LEVELS ? 100 : Math.round((s.into / Math.max(1, s.need)) * 100);

  const done = s.level >= PASS_LEVELS;
  return (
    <div className="bp">
      <Scene art="pass" krash={{ x: 806, y: 154, w: 88, pose: 'peek', mood: claimable > 0 ? 'wow' : 'win' }} over={<img className="bp__ride" src="/goo/rewards/cart.svg" alt="" />}>
        <h1>Батл пасс</h1>
        <span className="g-tag" data-tone="sun">
          Сезон {s.season.name}
        </span>
        <span className="g-tag">
          <Icon name="clock" size={14} /> {daysLeft(s.season.endsAt - now)}
        </span>
      </Scene>

      <section className="bp-level" aria-label="Твой уровень">
        <span className="bp-level__num" aria-label={`Уровень ${s.level}`}>
          <small>ур.</small>
          {s.level}
        </span>
        <div className="bp-level__way">
          <b>{done ? 'Все 30 уровней пройдены!' : `До уровня ${s.level + 1}: ${formatCoins(s.into)} / ${formatCoins(s.need)} опыта`}</b>
          <span className="g-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Опыт до следующего уровня">
            <i style={{ ['--f' as string]: pct / 100 }} />
          </span>
          <small>
            {formatCoins(s.fromPlay)} за ставки · {formatCoins(s.fromQuests)} за задания
          </small>
        </div>
      </section>

      <Track state={s} claimed={claimed} busy={busy} onClaim={(level, track) => void claim(level, track)} />

      {s.plus ? (
        <p className="bp-on">
          <Glyph name="crown" size={34} />
          <span>
            <b>BPlus</b> активен — награды нижней дорожки твои.
          </span>
        </p>
      ) : (
        <section className="bp-gold" aria-label="BPlus">
          <span className="bp-gold__stub" aria-hidden="true">
            <Glyph name="crown" size={46} />
            <b>{s.plusStars} ⭐</b>
          </span>
          <div className="bp-gold__copy">
            <h2>BPlus</h2>
            <p>
              Крупные монеты и бесплатные открытия кейсов на 30 уровнях, лучший кейс — на 30-м: <b>≈ {formatCoins(s.plusValue)} B</b>, в 2,5 раза больше цены ({formatCoins(s.plusPrice)} B по курсу звёзд). Открывается сразу за все пройденные уровни.
            </p>
            {claimable > 0 && (
              <button type="button" className="btn btn--sm btn--block" disabled={busy !== null || waiting !== null} onClick={() => void buy()}>
                {waiting !== null ? 'Ждём оплату…' : `Купить за ${s.plusStars} ⭐`}
              </button>
            )}
          </div>
        </section>
      )}

      <section className="bp-how">
        <h2>Как получать опыт</h2>
        <ul>
          <li>1 опыт за каждую 1 B ставок в кейсах, батлах, автоматах, бутылочке, FUSE и дайсах; 0,5 — в минах, краше и кнопке. Апгрейды опыта не дают.</li>
          <li>
            +{PASS_QUEST_XP.daily} за дневное задание, +{PASS_QUEST_XP.weekly} за недельное.
          </li>
          <li>Сезон — календарный месяц. Что не забрал до конца сезона — сгорает, опыт начинается заново.</li>
          <li>BPlus: открытие кейса на каждом пятом уровне, на остальных — монеты. Кейс берётся самый дорогой, что влезает в награду, остаток приходит монетами.</li>
          <li>Награды — бонус: монеты и то, что выпадет из кейсов, перед выводом нужно отыграть, как любой бонус.</li>
        </ul>
      </section>

      {claimable > 0 ? (
        <Dock>
          <button type="button" className="btn btn--primary btn--lg" disabled={busy !== null} onClick={() => void claim()}>
            <Glyph name="bonus" size={28} /> {busy === 'all' ? 'Забираем…' : `Забрать всё · ${claimable}`}
          </button>
        </Dock>
      ) : !s.plus ? (
        <Dock>
          <button type="button" className="btn btn--gold btn--lg" disabled={busy !== null || waiting !== null} onClick={() => void buy()}>
            <Glyph name="crown" size={28} /> {waiting !== null ? 'Ждём оплату…' : <>Купить BPlus за {s.plusStars} <Glyph name="star" size={24} /><span className="visually-hidden">звёзд</span></>}
          </button>
        </Dock>
      ) : (
        <Dock>
          <a className="btn btn--lg" data-tone="mint" href={routeHref('quests')}>
            <Glyph name="quests" size={28} /> За опытом — к заданиям
          </a>
        </Dock>
      )}
    </div>
  );
}

function Track({ state: s, claimed, busy, onClaim }: { state: PassState; claimed: Set<string>; busy: string | null; onClaim: (level: number, track: PassTrack) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const hat = useHat();
  // Each level stands where the rail really is under it: crests on odd stops, dips on even ones.
  const at = Math.min(PASS_LEVELS, s.level);
  // Scroll so the current level is in view.
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('.bp-stop.is-here') ?? ref.current?.querySelector<HTMLElement>('.bp-stop');
    // Only the track scrolls (scrollIntoView also nudged the page and forced a full layout on open), after the
    // first paint so the page shows at once.
    const track = ref.current;
    if (!el || !track) return;
    const id = requestAnimationFrame(() => {
      track.scrollLeft = el.offsetLeft - (track.clientWidth - el.clientWidth) / 2;
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div className="bp-ride">
      <div className="bp-ride__names" aria-hidden="true">
        <span>FREE</span>
        <span>BPlus</span>
      </div>
      <div className="bp-track" ref={ref} tabIndex={0} role="group" aria-label="Награды по уровням">
        <div className={cx('bp-stop bp-stop--start', at === 0 && 'is-here')} aria-hidden="true">
          <span className="bp-rail is-on">{at === 0 && <Cart hat={hat} />}</span>
        </div>
        {Array.from({ length: PASS_LEVELS }, (_, i) => {
          const level = i + 1;
          const reached = level <= s.level;
          return (
            <div key={level} className={cx('bp-stop', level % 2 ? 'is-dip' : 'is-crest', level === at && 'is-here')}>
              <Reward
                reward={s.free[i] ?? null}
                state={claimed.has(`free:${level}`) ? 'claimed' : reached ? 'ready' : 'locked'}
                busy={busy === `free:${level}`}
                onClaim={() => onClaim(level, 'free')}
              />
              <span className={cx('bp-rail', reached && 'is-on')}>
                {level === at ? <Cart hat={hat} /> : null}
                <b className="bp-node">{level}</b>
              </span>
              <Reward
                reward={s.plusTrack[i] ?? null}
                plus
                state={!s.plus ? 'plus' : claimed.has(`plus:${level}`) ? 'claimed' : reached ? 'ready' : 'locked'}
                busy={busy === `plus:${level}`}
                onClaim={() => onClaim(level, 'plus')}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Cart({ hat }: { hat: ReturnType<typeof useHat> }) {
  return (
    <span className="bp-cart" aria-label="Ты здесь">
      <Krash pose="peek" mood="win" hat={hat} />
      <img src="/goo/rewards/cart.svg" alt="" width={74} height={45} decoding="async" />
    </span>
  );
}

function Reward({ reward, state, plus, busy, onClaim }: { reward: PassReward | null; state: 'claimed' | 'ready' | 'locked' | 'plus'; plus?: boolean; busy: boolean; onClaim: () => void }) {
  const catalog = useCatalog();
  // What it would be right now: the brainrot or the case that fits the value (the rest comes as coins).
  const preview = useMemo(() => {
    if (reward?.kind === 'brainrot') return payoutFor(reward.value, catalog.active).brainrot;
    if (reward?.kind === 'case') return passCaseFor(reward.value, catalog.cases).case;
    return null;
  }, [reward, catalog.active, catalog.cases]);
  // A FREE level without a reward: an empty slot keeps the track's rhythm.
  if (!reward) return <span className={cx('bp-gift', 'bp-gift--empty', plus && 'bp-gift--plus')} aria-hidden="true" />;
  const ready = state === 'ready';
  const label =
    reward.kind === 'tickets'
      ? `${reward.amount} тикетов`
      : reward.kind === 'coins'
        ? `${reward.amount} B монетами`
        : reward.kind === 'case'
          ? `Открытие кейса ${preview ? `«${preview.name}»` : ''} на ${reward.value} B`
          : `Брейнрот на ${reward.value} B`;
  return (
    <button type="button" className={cx('bp-gift', plus && 'bp-gift--plus', reward.kind === 'case' && 'bp-gift--case', `is-${state}`)} disabled={!ready || busy} onClick={onClaim} aria-label={label} title={label}>
      <span className="bp-gift__art">
        {reward.kind === 'tickets' ? <Ticket size={38} /> : preview ? <img src={preview.image} alt="" /> : <Coin size={38} />}
      </span>
      <span className="bp-gift__value">
        {reward.kind === 'tickets' ? (
          `×${reward.amount}`
        ) : reward.kind === 'coins' ? (
          <>
            +{formatCoins(reward.amount)} <Coin size={14} />
          </>
        ) : (
          <>
            {formatCoins(reward.value)} <Coin size={14} />
          </>
        )}
      </span>
      {reward.kind === 'case' && <span className="bp-gift__tag">кейс</span>}
      {ready && <span className="bp-gift__take">Забрать</span>}
      {state === 'claimed' && (
        <span className="bp-gift__badge">
          <Icon name="check" size={12} />
        </span>
      )}
      {state === 'plus' && (
        <span className="bp-gift__badge bp-gift__badge--lock">
          <Icon name="lock" size={12} />
        </span>
      )}
    </button>
  );
}
