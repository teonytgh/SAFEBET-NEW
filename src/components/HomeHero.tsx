import { useQuery } from '@tanstack/react-query';
import type { CaseDef } from '../../shared/types';
import { FIRST_DEPOSIT_MAX, FIRST_DEPOSIT_MIN, FIRST_DEPOSIT_PERCENT } from '../../shared/firstDeposit';
import { REF_REVSHARE_PERCENT } from '../../shared/bonuses';
import { api } from '../api/client';
import { useMe } from '../api/queries';
import { cx, formatCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { canShareStory, haptic, share, shareStory } from '../lib/telegram';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';
import { useHat } from './goo/hat';
import { Krash } from './goo/Krash';
import { StreakChip } from './goo/Streak';
import { Glyph } from './Glyph';
import { Icon } from './Icon';
import { Ticket } from './Ticket';
import '../styles/goo/home-blocks.css';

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
    <section className="spath" aria-labelledby="start-title">
      <header className="spath__head">
        <h2 id="start-title">Три шага — и ты в игре</h2>
        <span className="g-tag" data-tone="sun" aria-label={`Сделано ${doneCount} из ${steps.length}`}>
          {doneCount}/{steps.length}
        </span>
      </header>
      <ol className="spath__steps">
        {steps.map((s, i) => {
          const active = i === current;
          const body = (
            <>
              <span className="spath__node" aria-hidden="true">
                {s.done ? <Icon name="check" size={18} /> : i + 1}
              </span>
              <span className="spath__body">
                {s.title}
                {active && <small>{s.text}</small>}
              </span>
              {active && (
                <span className="spath__cta">
                  {s.cta} <Icon name="arrowRight" size={14} />
                </span>
              )}
            </>
          );
          return (
            <li key={s.key} className={cx('spath__step', s.done && 'is-done', active && 'is-active')}>
              {s.done ? (
                <span className="spath__row">{body}</span>
              ) : s.sheet ? (
                <button type="button" className="spath__row" onClick={() => openSheet('deposit')}>
                  {body}
                </button>
              ) : (
                <a className="spath__row" href={s.href}>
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

/** What a regular comes back for, in one row: quests with the tickets held, the bonuses, the day streak. */
export function QuickStrip() {
  const me = useMe();
  return (
    <nav className="qstrip" aria-label="Быстрые действия">
      <a className="qstrip__tab" data-tone="sky" href={routeHref('quests')}>
        <Glyph name="quests" size={40} />
        <span>
          <b>Квесты</b>
          <small>
            <Ticket size={16} /> {formatCoins(me.user.tickets)}
          </small>
        </span>
      </a>
      <a className="qstrip__tab" data-tone="orange" href={routeHref('bonuses')}>
        <Glyph name="bonus" size={40} />
        <span>
          <b>Бонусы</b>
          <small>Кэшбэк, коды</small>
        </span>
      </a>
      <StreakChip />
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
export function InviteCard({ onRefs = false }: { onRefs?: boolean }) {
  const hat = useHat();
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
    <section className="pals" aria-labelledby="invite-title">
      <span className="pals__krash" aria-hidden="true">
        <Krash pose="peek" mood="win" hat={hat} />
      </span>
      <span className="pals__percent" aria-hidden="true">
        {REF_REVSHARE_PERCENT}%
      </span>
      <h2 id="invite-title">Зови друзей — доход каждую пятницу</h2>
      <p className="pals__text">Другу по твоей ссылке — реферальный кейс. Тебе — {REF_REVSHARE_PERCENT}% того, что игра заработала на друзьях за неделю.</p>
      {!onRefs && (
        <a className="pals__stats" href={routeHref('referrals')}>
          <span>
            <small>Друзей</small>
            <b>{s ? s.invited : '—'}</b>
          </span>
          <span>
            <small>Эта неделя</small>
            <b>{s ? `${s.pending.amount > 0 ? '+' : s.pending.amount < 0 ? '−' : ''}${formatCoins(Math.abs(s.pending.amount))} B` : '—'}</b>
          </span>
          <Icon name="chevronRight" size={18} />
        </a>
      )}
      <div className="pals__actions">
        <button type="button" className="btn btn--primary" disabled={!link} onClick={() => link && share(INVITE_TEXT, link)}>
          <Icon name="send" size={17} /> Позвать друга
        </button>
        {canShareStory() && (
          <button type="button" className="btn btn--ghost" disabled={!link} onClick={story}>
            <Icon name="sparkle" size={17} /> В историю
          </button>
        )}
        <button type="button" className="btn btn--ghost pals__copy" disabled={!link} onClick={() => void copy()} aria-label="Скопировать ссылку">
          <Icon name="copy" size={19} />
        </button>
      </div>
    </section>
  );
}
