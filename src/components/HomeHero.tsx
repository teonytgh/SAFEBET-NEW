import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CaseDef } from '../../shared/types';
import { FREE_CASE_COOLDOWN_MS } from '../../shared/types';
import { FIRST_DEPOSIT_MAX, FIRST_DEPOSIT_MIN, FIRST_DEPOSIT_PERCENT } from '../../shared/firstDeposit';
import { REF_REVSHARE_PERCENT } from '../../shared/bonuses';
import { api, errorMessage } from '../api/client';
import { DAILY_REWARDS, dailyView } from '../../shared/daily';
import { act, setMe, useMe } from '../api/queries';
import { sfx } from '../lib/sound';
import { cx, formatCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { canShareStory, haptic, share, shareStory } from '../lib/telegram';
import { Countdown, useReached } from '../lib/useNow';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';
import { CaseArt } from './CaseArt';
import { Glyph } from './Glyph';
import { Icon } from './Icon';
import { Ticket } from './Ticket';

const hm = (ms: number) => {
  const m = Math.max(0, Math.ceil(ms / 60_000));
  return `${Math.floor(m / 60)} ч ${String(m % 60).padStart(2, '0')} м`;
};

/**
 * «Старт» (2026-11-12, the owner: «новичкам… лёгкий понимающий дизайн»): the first screen of a player who has not
 * deposited yet — three steps, each with what it REALLY gives (the free case, the first-deposit bonus, the upgrader).
 * No extra reward for finishing: every step's own benefit already exists, so the path costs the house nothing.
 * Gone for good once all three are done.
 */
export function StartPath({ freeCase }: { freeCase: CaseDef | undefined }) {
  const me = useMe();
  const u = me.user;
  const steps = [
    {
      key: 'free',
      done: u.stats.casesOpened > 0 || u.freeCaseAt !== null,
      title: 'Открой бесплатный кейс',
      text: 'Брейнрот в подарок — каждые 12 часов',
      cta: 'Открыть',
      href: freeCase ? routeHref('case', freeCase.id) : routeHref('bonuses'),
    },
    {
      key: 'deposit',
      done: u.deposited > 0,
      title: `Пополни — +${FIRST_DEPOSIT_PERCENT}% к первому депозиту`,
      text: `От ${FIRST_DEPOSIT_MIN} B, бонус до ${FIRST_DEPOSIT_MAX} B. Звёзды или брейнроты`,
      cta: 'Пополнить',
      sheet: true,
    },
    {
      key: 'upgrade',
      done: u.stats.upgrades > 0,
      title: 'Подними брейнрота в апгрейде',
      text: 'Ставишь своего — целишься в дороже. Шанс виден заранее',
      cta: 'В апгрейд',
      href: routeHref('upgrader'),
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;
  const current = steps.findIndex((s) => !s.done);
  return (
    <section className="start" aria-labelledby="start-title">
      <header className="start__head">
        <span className="start__eyebrow">Старт</span>
        <h2 id="start-title" className="start__title">
          Три шага — и ты в игре
        </h2>
        <span className="start__count" aria-label={`Сделано ${doneCount} из ${steps.length}`}>
          <b>{doneCount}</b>/{steps.length}
        </span>
      </header>
      <ol className="start__steps">
        {steps.map((s, i) => {
          const active = i === current;
          const body = (
            <>
              <span className="start__node" aria-hidden="true">
                {s.done ? <Icon name="check" size={16} /> : i + 1}
              </span>
              <span className="start__body">
                <b>{s.title}</b>
                {active && <small>{s.text}</small>}
              </span>
              {active && (
                <span className="start__cta">
                  {s.cta} <Icon name="arrowRight" size={14} />
                </span>
              )}
            </>
          );
          return (
            <li key={s.key} className={cx('start__step', s.done && 'is-done', active && 'is-active')}>
              {s.done ? (
                <span className="start__row">{body}</span>
              ) : s.sheet ? (
                <button type="button" className="start__row" onClick={() => openSheet('deposit')}>
                  {body}
                </button>
              ) : (
                <a className="start__row" href={s.href}>
                  {body}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/**
 * Three tiles a regular opens the app for: the free case (ready / time left), quests with the tickets held, friends.
 * The free case's art sits on the first tile, so the old free-case row under the promo is gone.
 */
export function QuickTiles({ freeCase }: { freeCase: CaseDef | undefined }) {
  const me = useMe();
  const freeAt = me.user.freeCaseAt ? me.user.freeCaseAt + FREE_CASE_COOLDOWN_MS : 0;
  const ready = useReached(freeAt);
  return (
    <nav className="quick" aria-label="Быстрые действия">
      {freeCase && (
        <a className={cx('quick__tile quick__tile--free', ready && 'is-ready')} href={routeHref('case', freeCase.id)} data-tour="free-case">
          <span className="quick__art">
            <CaseArt kase={freeCase} lazy />
          </span>
          <small>Бесплатный кейс</small>
          {ready ? (
            <b className="quick__go">
              Забрать <Icon name="arrowRight" size={13} />
            </b>
          ) : (
            <b>
              <Countdown to={freeAt} format={hm} />
            </b>
          )}
        </a>
      )}
      <a className="quick__tile quick__tile--quests" href={routeHref('quests')}>
        <span className="quick__icon">
          <Glyph name="quests" size={24} />
        </span>
        <small>Квесты</small>
        <b>
          <Ticket size={15} /> {formatCoins(me.user.tickets)}
        </b>
      </a>
      <a className="quick__tile quick__tile--bonus" href={routeHref('bonuses')}>
        <span className="quick__icon">
          <Glyph name="bonus" size={24} />
        </span>
        <small>Бонусы</small>
        <b>Кэшбэк и коды</b>
      </a>
    </nav>
  );
}

type Summary = { link: string; storyPhoto: string; invited: number; percent: number; pending: { amount: number; at: number; friends: number } };

const INVITE_TEXT = '🎁 Залетай в BrainrotCrash: бесплатный кейс каждые 12 часов, а по моей ссылке — ещё и реферальный кейс!';

/**
 * «Зови друзей» on the home page (2026-11-12, the owner: «клиенты рекламили сами… без дисбаланса»): the RevShare that
 * already exists, sold where everybody sees it — one tap sends the link, another posts it as a Telegram story. Nothing
 * new is paid: the income is the same 15 % of what the games kept from friends (shared/bonuses.ts).
 */
export function InviteCard() {
  const q = useQuery({ queryKey: ['referrals'], queryFn: () => api<Summary>('/api/referrals'), staleTime: 300_000 });
  const s = q.data;
  const link = s?.link;

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      toast('Ссылка скопирована', 'success');
    } catch {
      toast(link);
    }
  }
  function story() {
    if (!s) return;
    if (shareStory(s.storyPhoto, INVITE_TEXT, s.link)) haptic('success');
    else share(INVITE_TEXT, s.link);
  }

  return (
    <section className="invite" aria-labelledby="invite-title">
      <span className="invite__percent" aria-hidden="true">
        {REF_REVSHARE_PERCENT}
        <i>%</i>
      </span>
      <div className="invite__body">
        <small className="invite__eyebrow">Зови друзей</small>
        <h2 id="invite-title" className="invite__title">
          Доход с игры друзей — каждую пятницу
        </h2>
        <p className="invite__text">Другу по твоей ссылке — реферальный кейс. Тебе — {REF_REVSHARE_PERCENT}% того, что игра заработала на друзьях за неделю.</p>
      </div>
      <a className="invite__stats" href={routeHref('referrals')}>
        <span>
          <small>Друзей</small>
          <b>{s ? s.invited : '—'}</b>
        </span>
        <span>
          <small>Эта неделя</small>
          <b className={cx(s && s.pending.amount > 0 && 'is-plus')}>{s ? `${s.pending.amount > 0 ? '+' : s.pending.amount < 0 ? '−' : ''}${formatCoins(Math.abs(s.pending.amount))} B` : '—'}</b>
        </span>
        <Icon name="chevronRight" size={18} />
      </a>
      <div className="invite__actions">
        <button type="button" className="btn btn--primary invite__send" disabled={!link} onClick={() => link && share(INVITE_TEXT, link)}>
          <Icon name="send" size={17} /> Позвать друга
        </button>
        {canShareStory() && (
          <button type="button" className="btn btn--ghost" disabled={!link} onClick={story}>
            <Icon name="sparkle" size={17} /> В историю
          </button>
        )}
        <button type="button" className="btn btn--ghost btn--icon invite__copy" disabled={!link} onClick={() => void copy()} aria-label="Скопировать ссылку">
          <Icon name="copy" size={17} />
        </button>
      </div>
    </section>
  );
}

/**
 * «Ежедневный вход» (2026-11-14, shared/daily.ts): seven days in a row, the tickets grow; a missed day starts over.
 * Opens after the first deposit and counts a day once the player has really played that day (no twink farming).
 */
export function DailyStreak() {
  const me = useMe();
  const [busy, setBusy] = useState(false);
  const { streak, day: lastDay } = me.user.daily;
  const view = dailyView(streak, lastDay);
  const deposited = me.user.deposited > 0;

  async function claim() {
    if (busy) return;
    if (!deposited) return openSheet('deposit');
    setBusy(true);
    try {
      const r = await act<{ reward: number }>('/api/daily/claim');
      setMe(r.me);
      sfx.cashout();
      haptic('success');
      toast(`День ${view.day}: +${r.result.reward} билетов`, 'success');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="daily" aria-labelledby="daily-title">
      <div className="daily__head">
        <h2 id="daily-title">Ежедневный вход</h2>
        <small>{view.claimed ? 'Завтра — следующий день' : `День ${view.day} из ${DAILY_REWARDS.length}`}</small>
      </div>
      <ol className="daily__days">
        {DAILY_REWARDS.map((r, i) => {
          const n = i + 1;
          const done = view.claimed ? n <= view.day : n < view.day;
          const here = !view.claimed && n === view.day;
          return (
            <li key={n} className={cx('daily__day', done && 'is-done', here && 'is-here', n === DAILY_REWARDS.length && 'is-big')}>
              <small>{n}</small>
              <b>
                <Ticket size={13} /> {r}
              </b>
            </li>
          );
        })}
      </ol>
      <button type="button" className={cx('btn btn--block', view.claimed ? 'btn--ghost' : 'btn--primary')} disabled={busy || view.claimed} onClick={claim}>
        {view.claimed ? 'Награда дня получена' : deposited ? `Забрать ${view.reward} билетов` : 'Открывается после первого пополнения'}
      </button>
      <p className="daily__note">Сыграй сегодня хоть раз — и забирай. Пропустил день — серия начнётся заново.</p>
    </section>
  );
}
