import { navigate } from '../lib/router';
import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Avatar } from '../components/Avatar';
import { CaseArt } from '../components/CaseArt';
import { Coin } from '../components/Coin';
import { Icon } from '../components/Icon';
import { Sheet } from '../components/Sheet';
import { PromoAnnounce, promoAnnouncement, promoRewardText } from '../components/PromoAnnounce';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe, type Me } from '../api/queries';
import type { referralFriends, referralSummary, userPromos } from '../../server/referrals';
import { MEDIA_PROMO_PERCENT, PARTNER_DEPOSIT_PERCENT, REF_MILESTONE_TURNOVER, REF_MILESTONES } from '../../shared/bonuses';
import type { GiveawayCard } from '../../shared/giveaways';
import { SUPPORT_URL } from '../../shared/links';
import { round2 } from '../../shared/money';
import { cx, formatCoins, plural } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic, openTelegramLink, share } from '../lib/telegram';
import { toast } from '../store/toast';
import { InviteCard } from '../components/HomeHero';

type Summary = Awaited<ReturnType<typeof referralSummary>>;
type Friend = Awaited<ReturnType<typeof referralFriends>>[number];
type MyPromo = Awaited<ReturnType<typeof userPromos>>[number];

const day = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
/** «13 ноября» in Moscow time — the crediting moment is always a Friday at 17:00 MSK. */
const dayMonth = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });
const shortDay = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', timeZone: 'Europe/Moscow' });

const SUMMARY_KEY = ['referrals'] as const;
const SHARE_TEXT = '🎁 Залетай в BrainrotCrash: бесплатный кейс каждые 12 часов, а по моей ссылке — ещё и реферальный кейс!';

/** «+12,5» / «−3» / «0»: the sign is part of the number here (a week can go either way). */
const signed = (n: number) => (n > 0 ? `+${formatCoins(n)}` : n < 0 ? `−${formatCoins(-n)}` : '0');

function copy(text: string, what: string) {
  void navigator.clipboard?.writeText(text).then(
    () => toast(`${what} скопирован${what === 'Ссылка' ? 'а' : ''}`, 'success'),
    () => toast(text),
  );
  haptic('tap');
}

/**
 * «Рефералы» (2026-11-06, the owner's reference): the code and the link, the running week's RevShare («Предварительный
 * доход», with how it is counted), the referral balance, friends, big invites and own promo codes.
 */
export function Referrals() {
  const summary = useQuery({ queryKey: SUMMARY_KEY, queryFn: () => api<Summary>('/api/referrals'), staleTime: 15_000 });
  const s = summary.data;

  return (
    <section className="refs" aria-labelledby="refs-title">
      <a className="back-link" href={routeHref('bonuses')}>
        <Icon name="chevronRight" size={18} className="back-link__icon" /> Бонусы
      </a>
      <h1 id="refs-title" className="page-title">
        Рефералы
      </h1>
      {!s ? (
        <p className="hint">{summary.isError ? errorMessage(summary.error) : 'Загружаем…'}</p>
      ) : (
        <>
          <InviteCard onRefs />
          <CodeCard s={s} />
          <Income s={s} />
          <Balance s={s} />
          <div className="refs-nums">
            <div className="refs-num">
              <strong>{formatCoins(s.invited)}</strong>
              <span>{plural(s.invited, 'друг', 'друга', 'друзей')}</span>
            </div>
            <div className="refs-num" data-private="balance">
              <strong>
                {signed(s.earned)} <Coin size={18} />
              </strong>
              <span>заработано</span>
            </div>
          </div>
          <p className="refs-nums__more">
            Переходов по ссылке: {formatCoins(s.clicks)} · пополнили: {formatCoins(s.active)}
          </p>
          <section className="refs-section" aria-labelledby="refs-friends-title">
            <h2 id="refs-friends-title" className="section-title">
              Друзья
            </h2>
            <Friends percent={s.percent} />
          </section>
          <BigInvites s={s} />
          <details className="refs-more">
            <summary>
              <Icon name="tag" size={18} />
              <span>
                <b>Свой промокод для друзей</b>
                <small>Монеты или открытие кейса за твой счёт</small>
              </span>
              <Icon name="chevronDown" size={18} className="refs-more__chev" />
            </summary>
            <Promos />
          </details>
        </>
      )}
    </section>
  );
}

function CodeCard({ s }: { s: Summary }) {
  const [partner, setPartner] = useState(false);
  return (
    <div className="refs-hero" data-tour="refs">
      <span className="refs-hero__kicker">Твой код</span>
      <div className="refs-hero__code">
        <strong>{s.code}</strong>
        <button type="button" className="icon-btn" aria-label="Скопировать код" onClick={() => copy(s.code, 'Код')}>
          <Icon name="copy" size={18} />
        </button>
      </div>
      <p className="refs-hero__rules">
        Друг получает <b>+{PARTNER_DEPOSIT_PERCENT}%</b> к каждому пополнению звёздами с твоим кодом. Ты получаешь <b>{s.percent}%</b> от его проигрышей каждую
        неделю.
      </p>
      <div className="refs-hero__link">
        <code>{s.link.replace('https://', '')}</code>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => copy(s.link, 'Ссылка')}>
          <Icon name="copy" size={16} /> Копировать
        </button>
      </div>
      <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => share(SHARE_TEXT, s.link)}>
        <Icon name="send" size={18} /> Отправить ссылку друзьям
      </button>
      <button type="button" className="refs-hero__partner" onClick={() => setPartner(true)}>
        Как стать партнёром? <Icon name="chevronRight" size={14} />
      </button>
      <Sheet open={partner} onClose={() => setPartner(false)} title="Как стать партнёром?" className="refs-sheet">
        <p>Ведёшь YouTube, TikTok, Twitch или Telegram-канал? Стань медиа-партнёром BrainrotCrash:</p>
        <ul>
          <li>
            свой код — зрителям <b>+{MEDIA_PROMO_PERCENT}%</b> к пополнениям звёздами и брейнротами;
          </li>
          <li>медиа-панель со статистикой и уровнями;</li>
          <li>медиа-коины за ролики и стримы, которые одобрил админ.</li>
        </ul>
        <p>Напиши в поддержку: ссылка на канал и пара слов о себе.</p>
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => openTelegramLink(SUPPORT_URL)}>
          <Icon name="chat" size={18} /> Написать в поддержку
        </button>
      </Sheet>
    </div>
  );
}

/** When the running week is credited: «в пятницу, 13 ноября, в 17:00 МСК» (or «прямо сейчас» while the tick catches up). */
function creditText(at: number) {
  if (at <= Date.now()) return 'Начисляется прямо сейчас — загляни через минуту';
  return `Начислится в пятницу, ${dayMonth.format(at)}, в 17:00 МСК`;
}

function Income({ s }: { s: Summary }) {
  const [help, setHelp] = useState(false);
  const p = s.pending;
  return (
    <div className={cx('refs-income', p.amount < 0 && 'is-minus')}>
      <div className="refs-income__head">
        <span>Предварительный доход</span>
        <button type="button" className="refs-q" aria-label="Как считается доход" onClick={() => setHelp(true)}>
          ?
        </button>
      </div>
      <strong className="refs-income__value" data-private="balance">
        {signed(p.amount)} <Coin size={24} />
      </strong>
      <small className="refs-income__when">{creditText(p.at)}</small>
      {s.weeks.length > 0 && (
        <ul className="refs-weeks" aria-label="Прошлые недели" data-private="balance">
          {s.weeks.map((w) => (
            <li key={w.at} className={cx(w.amount < 0 && 'is-minus')}>
              <span>{shortDay.format(w.at)}</span>
              <b>{signed(w.amount)}</b>
            </li>
          ))}
        </ul>
      )}
      <Sheet open={help} onClose={() => setHelp(false)} title="Как считается доход" className="refs-sheet">
        <p>
          Каждую неделю ты получаешь <b>{s.percent}%</b> от того, сколько проиграли приглашённые тобой друзья: сколько они потратили на кейсы и батлы
          минус стоимость того, что им выпало.
        </p>
        <p>Засчитывается не больше, чем друг пополнил за эту неделю. Если он играет без пополнений, на доход это не влияет.</p>
        <p>
          Если друг выиграл, его выигрыш (тоже не больше его пополнений) уменьшает доход. Если за неделю друзья в плюсе, реферальный баланс уходит в минус, и
          этот минус гасится доходом следующих недель.
        </p>
        <p>
          Каждую пятницу в 17:00 МСК доход за неделю переходит на реферальный баланс. Оттуда его можно перевести на основной баланс в любой момент.
        </p>
        <p className="refs-sheet__small">Демо-игры и бесплатные кейсы не считаются. Переведённые монеты перед выводом отыгрываются, как любой бонус.</p>
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => setHelp(false)}>
          Понятно
        </button>
      </Sheet>
    </div>
  );
}

function Balance({ s }: { s: Summary }) {
  const [busy, setBusy] = useState(false);
  async function transfer() {
    setBusy(true);
    try {
      const r = await act<{ moved: number }>('/api/referrals/transfer');
      setMe(r.me);
      sfx.win();
      haptic('success');
      toast(`+${formatCoins(r.result.moved)} B на основной баланс`, 'success');
      await queryClient.invalidateQueries({ queryKey: SUMMARY_KEY });
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }
  const note =
    s.balance < 0 ? 'Минус погасится доходом следующих недель' : s.movable <= 0 ? 'Пока пусто — доход приходит по пятницам' : 'Можно перевести в любой момент';
  return (
    <div className={cx('refs-balance', s.balance < 0 && 'is-minus')} data-private="balance">
      <div className="refs-balance__copy">
        <span>Реферальный баланс</span>
        <strong>
          {s.balance < 0 ? signed(s.balance) : formatCoins(s.balance)} <Coin size={20} />
        </strong>
        <small>{note}</small>
      </div>
      <button type="button" className="btn btn--green" disabled={busy || s.movable <= 0} onClick={() => void transfer()}>
        Перевести на баланс
      </button>
    </div>
  );
}

/**
 * «Крупные приглашения»: a friend whose net deposits pass a threshold pays the referrer once per threshold, on top of
 * RevShare; running invite races are one tap away.
 */
function BigInvites({ s }: { s: Summary }) {
  const races = useQuery({ queryKey: ['giveaways'], queryFn: () => api<{ active: GiveawayCard[]; finished: GiveawayCard[] }>('/api/giveaways'), staleTime: 30_000 });
  const running = (races.data?.active ?? []).filter((g) => g.kind === 'referral_race');
  return (
    <section className="refs-big" aria-labelledby="refs-big-title">
      <div className="refs-big__head">
        <h2 id="refs-big-title" className="section-title">
          Крупные приглашения
        </h2>
        {s.milestones > 0 && (
          <span className="refs-big__earned">
            +{formatCoins(s.milestones)} <Coin size={13} />
          </span>
        )}
      </div>
      <p className="refs-big__text">
        Друг пополнил на {formatCoins(REF_MILESTONES[0].from)} — тебе +{formatCoins(REF_MILESTONES[0].reward)} B, на {formatCoins(REF_MILESTONES[1].from)} — ещё +
        {formatCoins(REF_MILESTONES[1].reward)} B, и так дальше. Это сверх дохода с проигрышей друзей.
      </p>
      <ol className="refs-big__ladder">
        {REF_MILESTONES.map((m) => (
          <li key={m.step} className="refs-big__step">
            <span>
              +{formatCoins(m.reward)} <Coin size={16} />
            </span>
            <b>{formatCoins(m.from)} B</b>
            <small>пополнил друг</small>
          </li>
        ))}
      </ol>
      <p className="refs-big__rule">
        <Icon name="info" size={14} />
        <span>
          Каждый порог — один раз за друга. Считаются пополнения минус выводы, и друг должен сыграть в кейсах и батлах на
          сумму в {REF_MILESTONE_TURNOVER} раза больше порога — так бонус не накрутить.
        </span>
      </p>
      {running.map((g) => (
        <a key={g.id} className="refs-big__race" href={routeHref('giveaways', String(g.id))}>
          <Icon name="trophy" size={18} />
          <span>
            <b>{g.title}</b>
            <small>Гонка приглашений идёт — приводи друзей и забирай призы</small>
          </span>
          <Icon name="chevronRight" size={16} />
        </a>
      ))}
    </section>
  );
}

/** A friend's running week in words: what it adds (or takes), or why it doesn't count. */
function weekLine(w: NonNullable<Friend['week']>) {
  if (w.deposits <= 0) return 'за неделю без пополнений — не считается';
  if (w.amount === 0) return 'за неделю пока 0';
  return `за неделю ${signed(w.amount)} B`;
}

function Friends({ percent }: { percent: number }) {
  const list = useQuery({ queryKey: ['referrals', 'friends'], queryFn: () => api<Friend[]>('/api/referrals/friends'), staleTime: 30_000 });
  if (list.isPending) return <p className="hint">Загружаем…</p>;
  if (list.isError) return <p className="hint">{errorMessage(list.error)}</p>;
  if (!list.data?.length)
    return (
      <div className="refs-empty">
        <span className="refs-empty__icon" aria-hidden="true">
          <Icon name="users" size={26} />
        </span>
        <b>Друзей пока нет</b>
        <p>
          Отправь ссылку — друг получит реферальный кейс (и ты тоже, если он у тебя ещё не был: один на аккаунт), а ты — {percent}% от его проигрышей каждую
          неделю.
        </p>
      </div>
    );
  return (
    <ul className="refs-friends">
      {list.data.map((f, i) => (
        <li key={i} className="refs-friend">
          <Avatar user={{ name: f.name, photoUrl: f.photo, username: f.name.startsWith('@') ? f.name.slice(1) : null }} size={42} />
          <span className="refs-friend__who">
            <b>{f.name}</b>
            <small>
              с {f.since ? day.format(f.since) : '—'} · пополнил {formatCoins(f.deposits)}
            </small>
            {f.week && <small className={cx('refs-friend__week', f.week.amount > 0 && 'is-plus', f.week.amount < 0 && 'is-minus')}>{weekLine(f.week)}</small>}
            {f.nextMilestone && (
              <span className="refs-friend__goal" title="До следующего бонуса за крупное приглашение">
                <span className="refs-friend__bar">
                  <i style={{ transform: `scaleX(${Math.min(1, f.net / f.nextMilestone.from, f.played / f.nextMilestone.turnover)})` }} />
                </span>
                <small>
                  пополнил {formatCoins(Math.min(f.net, f.nextMilestone.from))} / {formatCoins(f.nextMilestone.from)} · сыграл{' '}
                  {formatCoins(Math.min(f.played, f.nextMilestone.turnover))} / {formatCoins(f.nextMilestone.turnover)} → +
                  {formatCoins(f.nextMilestone.reward)} B
                </small>
              </span>
            )}
          </span>
          <span className={cx('refs-friend__brought', f.brought > 0 && 'is-plus', f.brought < 0 && 'is-minus')} data-private="balance">
            {signed(f.brought)}
            <small>принёс</small>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Promos() {
  const me = useMe();
  const catalog = useCatalog();
  const list = useQuery({ queryKey: ['referrals', 'promos'], queryFn: () => api<MyPromo[]>('/api/referrals/promos'), staleTime: 15_000 });
  const twink = useQuery({ queryKey: ['twink'], queryFn: () => api<{ twink: boolean; message: string }>('/api/twink'), staleTime: 60_000 });
  const [type, setType] = useState<'coins' | 'case'>('coins');
  const [amount, setAmount] = useState('10');
  const [uses, setUses] = useState('10');
  const [caseId, setCaseId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<number | null>(null);
  const [made, setMade] = useState<string | null>(null);
  const paid = catalog.cases.filter((c) => c.kind === 'paid' && !c.limit);
  const usesN = Math.max(0, Math.floor(Number(uses) || 0));
  const unit = type === 'coins' ? Math.floor(Number(amount) || 0) : (catalog.caseById.get(caseId ?? '')?.price ?? 0);
  const cost = round2(unit * usesN);
  // Own coins only (iteration 35): demo coins never turn into codes other players can use.
  const own = round2(me.user.balance - me.user.demoBalance);

  async function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await act<{ code: string; cost: number }>('/api/referrals/promos', { type, amount: Number(amount) || 0, uses: usesN, caseId });
      setMe(r.me);
      sfx.coin();
      toast(`Промокод ${r.result.code} создан — списано ${formatCoins(r.result.cost)} B`, 'success');
      setMade(promoAnnouncement(r.result.code, usesN, promoRewardText({ type, amount: type === 'coins' ? Math.floor(Number(amount) || 0) : 1, name: catalog.caseById.get(caseId ?? '')?.name })));
      await queryClient.invalidateQueries({ queryKey: ['referrals'] });
    } catch (err) {
      sfx.error();
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove(p: MyPromo) {
    if (removing !== null) return;
    setRemoving(p.id);
    try {
      const r = await api<{ result: { refund: number }; me: Me }>(`/api/referrals/promos/${p.id}`, { method: 'DELETE' });
      setMe(r.me);
      toast(r.result.refund ? `Удалён — вернули ${formatCoins(r.result.refund)} B` : 'Промокод удалён', 'success');
      await queryClient.invalidateQueries({ queryKey: ['referrals'] });
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setRemoving(null);
    }
  }

  return (
    <>
      {twink.data?.twink ? (
        <div className="twink-block" role="alert">
          <span className="twink-block__icon" aria-hidden>⊘</span>
          <p className="twink-block__title">Создание промокодов заблокировано</p>
          <p className="twink-block__text">{twink.data.message}</p>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('rules')}>
            Открыть Правила
          </button>
          <p className="twink-block__hint">Считаешь, что это ошибка, — напиши в поддержку</p>
        </div>
      ) : (
      <form className="refs-promo" onSubmit={create}>
        <p className="refs-promo__title">Свой промокод для друзей</p>
        <p className="refs-promo__text">Оплачиваешь из своего баланса сразу, доступно после первого пополнения. Кто активирует и ещё ни к кому не привязан — станет твоим рефералом.</p>
        <div className="segmented" role="radiogroup" aria-label="Награда">
          {(['coins', 'case'] as const).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={type === t} className={cx('segmented__opt', type === t && 'is-on')} onClick={() => setType(t)}>
              {t === 'coins' ? 'Монеты' : 'Открытие кейса'}
            </button>
          ))}
        </div>
        {type === 'coins' ? (
          <label className="field">
            <span className="field__label">Монет за одну активацию</span>
            <span className="field__control">
              <Coin size={18} />
              <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 5))} />
            </span>
          </label>
        ) : (
          <div className="field">
            <span className="field__label">Кейс</span>
            <div className="refs-promo__cases" role="radiogroup" aria-label="Кейс">
              {paid.map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={caseId === c.id} className={cx('refs-promo__case', caseId === c.id && 'is-on')} onClick={() => setCaseId(c.id)}>
                  <CaseArt kase={c} lazy />
                  <span>{c.name}</span>
                  <small>{formatCoins(c.price)} B</small>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="refs-promo__row">
          <label className="field">
            <span className="field__label">Активаций</span>
            <span className="field__control">
              <input inputMode="numeric" value={uses} onChange={(e) => setUses(e.target.value.replace(/\D/g, '').slice(0, 3))} />
            </span>
          </label>
        </div>
        <p className="refs-promo__cost">
          Спишется: <b>{formatCoins(cost)} B</b> · своих монет {formatCoins(own)}
          {me.user.demoBalance > 0 && ' (демо-монеты на промокоды не идут)'}
        </p>
        <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy || cost <= 0 || cost > own || (type === 'case' && !caseId)}>
          {cost > own ? 'Не хватает монет' : 'Создать промокод'}
        </button>
      </form>
      )}
      {made && <PromoAnnounce text={made} onClose={() => setMade(null)} />}
      {!!list.data?.length && (
        <ul className="refs-mypromos">
          {list.data.map((p) => (
            <li key={p.id} className="refs-mypromo">
              <button type="button" className="refs-mypromo__code" onClick={() => copy(p.code, 'Промокод')}>
                {p.code} <Icon name="copy" size={14} />
              </button>
              <span className="refs-mypromo__what">
                {p.type === 'coins' ? `${formatCoins(p.amount)} B` : `кейс «${catalog.caseById.get(p.caseId ?? '')?.name ?? p.caseId}»`} · {p.uses}/{p.maxUses}
              </span>
              <button type="button" className="icon-btn icon-btn--ghost" aria-label={`Удалить ${p.code}`} onClick={() => void remove(p)} disabled={removing !== null}>
                <Icon name="close" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
