import { navigate } from '../lib/router';
import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Avatar } from '../components/Avatar';
import { CaseArt } from '../components/CaseArt';
import { Coin } from '../components/Coin';
import { Glyph } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { Sheet } from '../components/Sheet';
import { Dock } from '../components/goo/Dock';
import { Scene } from '../components/goo/Scene';
import { SectionHead } from '../components/goo/SectionHead';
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
import { canShareStory, haptic, openTelegramLink, share, shareStory } from '../lib/telegram';
import { toast } from '../store/toast';
import '../styles/goo/friends.css';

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
 * «Друзья» (2027-01): the code as a big ticket with the link, the week's RevShare in a jar («Предварительный доход», with how
 * it is counted) and the referral balance under it, the friends, the big invites as a strongman's tower, own promo codes.
 */
export function Referrals() {
  const summary = useQuery({ queryKey: SUMMARY_KEY, queryFn: () => api<Summary>('/api/referrals'), staleTime: 15_000 });
  const s = summary.data;

  return (
    <section className="fr" aria-labelledby="refs-title">
      <Scene art="friends" krash={{ x: 806, y: 24, w: 124, mood: s && s.invited > 0 ? 'win' : 'idle' }}>
        <h1 id="refs-title">Друзья</h1>
        {s && (
          <span className="fr__nums">
            <span>
              <b>{formatCoins(s.invited)}</b>
              <small>{plural(s.invited, 'друг', 'друга', 'друзей')}</small>
            </span>
            <span data-private="balance">
              <b>{signed(s.earned)}</b>
              <small>заработано</small>
            </span>
          </span>
        )}
      </Scene>
      {!s ? (
        <p className="fr__say">{summary.isError ? errorMessage(summary.error) : 'Загружаем…'}</p>
      ) : (
        <>
          <CodeCard s={s} />
          <Income s={s} />
          <section aria-labelledby="refs-friends-title" className="fr__part">
            <SectionHead icon="friends" title="Твоя компания" id="refs-friends-title" />
            <p className="fr__hint">
              Переходов по ссылке: {formatCoins(s.clicks)} · пополнили: {formatCoins(s.active)}
            </p>
            <Friends percent={s.percent} />
          </section>
          <BigInvites s={s} />
          <details className="fr-press">
            <summary>
              <img src="/goo/rewards/press.svg" alt="" width={108} height={72} loading="lazy" decoding="async" />
              <span>
                <b>Свой промокод для друзей</b>
                <small>Монеты или открытие кейса за твой счёт</small>
              </span>
              <Icon name="chevronDown" size={20} />
            </summary>
            <div className="fr-press__in">
              <Promos />
            </div>
          </details>
          <Dock>
            <button type="button" className="btn btn--primary btn--lg" onClick={() => share(SHARE_TEXT, s.link)}>
              <Glyph name="send" size={28} /> Позвать друга
            </button>
          </Dock>
        </>
      )}
    </section>
  );
}

function CodeCard({ s }: { s: Summary }) {
  const [partner, setPartner] = useState(false);
  return (
    <div className="fr-code" data-tour="refs">
      <div className="fr-code__top">
        <small>Твой код</small>
        <button type="button" className="fr-code__big" aria-label={`Скопировать код ${s.code}`} onClick={() => copy(s.code, 'Код')}>
          <b>{s.code}</b>
          <Icon name="copy" size={22} />
        </button>
        <span className="fr-code__gives">
          <span>
            <b>+{PARTNER_DEPOSIT_PERCENT}%</b> другу к каждому пополнению звёздами с твоим кодом
          </span>
          <span>
            <b>{s.percent}%</b> тебе от его проигрышей каждую неделю
          </span>
        </span>
      </div>
      <div className="fr-code__stub">
        <button type="button" className="fr-code__link" onClick={() => copy(s.link, 'Ссылка')} aria-label="Скопировать ссылку">
          <code>{s.link.replace('https://', '')}</code>
          <Icon name="copy" size={18} />
        </button>
        {canShareStory() && (
          <button
            type="button"
            className="btn btn--sm"
            data-tone="pink"
            onClick={() => {
              if (shareStory(s.storyPhoto, SHARE_TEXT, s.link)) haptic('success');
              else share(SHARE_TEXT, s.link);
            }}
          >
            <Glyph name="sparkle" size={22} /> В историю
          </button>
        )}
      </div>
      <button type="button" className="fr-code__partner" onClick={() => setPartner(true)}>
        Как стать партнёром? <Icon name="chevronRight" size={16} />
      </button>
      <Sheet open={partner} onClose={() => setPartner(false)} title="Как стать партнёром?" className="fr-sheet">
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
    <div className={cx('fr-jar', p.amount < 0 && 'is-minus')}>
      <img className="fr-jar__art" src="/goo/rewards/jar.svg" alt="" width={130} height={150} loading="lazy" decoding="async" />
      <div className="fr-jar__copy">
        <span className="fr-jar__head">
          Предварительный доход
          <button type="button" className="fr-q" aria-label="Как считается доход" onClick={() => setHelp(true)}>
            ?
          </button>
        </span>
        <strong className="fr-jar__sum" data-private="balance">
          {signed(p.amount)} <Coin size={26} />
        </strong>
        <small>{creditText(p.at)}</small>
      </div>
      {s.weeks.length > 0 && (
        <ul className="fr-jar__weeks" aria-label="Прошлые недели" data-private="balance">
          {s.weeks.map((w) => (
            <li key={w.at} className={cx(w.amount < 0 && 'is-minus')}>
              <span>{shortDay.format(w.at)}</span>
              <b>{signed(w.amount)}</b>
            </li>
          ))}
        </ul>
      )}
      <Balance s={s} />
      <Sheet open={help} onClose={() => setHelp(false)} title="Как считается доход" className="fr-sheet">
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
        <p className="fr-sheet__small">Демо-игры и бесплатные кейсы не считаются. Переведённые монеты перед выводом отыгрываются, как любой бонус.</p>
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
    <div className={cx('fr-balance', s.balance < 0 && 'is-minus')} data-private="balance">
      <span>
        <small>Реферальный баланс</small>
        <b>
          {s.balance < 0 ? signed(s.balance) : formatCoins(s.balance)} <Coin size={20} />
        </b>
      </span>
      <button type="button" className={cx('btn btn--sm', s.movable > 0 && 'btn--primary')} disabled={busy || s.movable <= 0} onClick={() => void transfer()}>
        Перевести на баланс
      </button>
      <small>{note}</small>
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
    <section className="fr-tower" aria-labelledby="refs-big-title">
      <div className="fr-tower__head">
        <h2 id="refs-big-title">Крупные приглашения</h2>
        {s.milestones > 0 && (
          <span className="g-tag" data-tone="lime">
            +{formatCoins(s.milestones)} <Coin size={15} />
          </span>
        )}
        <p>
          Друг пополнил на {formatCoins(REF_MILESTONES[0].from)} — тебе +{formatCoins(REF_MILESTONES[0].reward)} B, на {formatCoins(REF_MILESTONES[1].from)} — ещё +{formatCoins(REF_MILESTONES[1].reward)} B, и так дальше. Это сверх дохода с
          проигрышей друзей.
        </p>
      </div>
      <div className="fr-tower__game">
        <span className="fr-tower__pole" aria-hidden="true">
          <Glyph name="bell" size={58} />
        </span>
        <ol reversed>
          {[...REF_MILESTONES].reverse().map((m) => (
            <li key={m.step}>
              <b>
                +{formatCoins(m.reward)} <Coin size={19} />
              </b>
              <small>друг пополнил {formatCoins(m.from)} B</small>
            </li>
          ))}
        </ol>
      </div>
      <p className="fr-tower__rule">
        Каждый порог — один раз за друга. Считаются пополнения минус выводы, и друг должен сыграть в кейсах и батлах на сумму в {REF_MILESTONE_TURNOVER} раза больше порога — так бонус не накрутить.
      </p>
      {running.map((g) => (
        <a key={g.id} className="fr-tower__race" href={routeHref('giveaways', String(g.id))}>
          <Glyph name="trophy" size={36} />
          <span>
            <b>{g.title}</b>
            <small>Гонка приглашений идёт — приводи друзей и забирай призы</small>
          </span>
          <Icon name="chevronRight" size={18} />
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
  if (list.isPending) return <p className="fr__say">Загружаем…</p>;
  if (list.isError) return <p className="fr__say">{errorMessage(list.error)}</p>;
  if (!list.data?.length)
    return (
      <div className="fr-empty">
        <img src="/goo/rewards/show-referral.svg" alt="" width={120} height={113} decoding="async" />
        <b>Друзей пока нет</b>
        <p>
          Отправь ссылку — друг получит реферальный кейс (и ты тоже, если он у тебя ещё не был: один на аккаунт), а ты — {percent}% от его проигрышей каждую
          неделю.
        </p>
      </div>
    );
  return (
    <ul className="fr-list">
      {list.data.map((f, i) => (
        <li key={i} className="fr-pal">
          <Avatar user={{ name: f.name, photoUrl: f.photo, username: f.name.startsWith('@') ? f.name.slice(1) : null }} size={48} />
          <span className="fr-pal__who">
            <b>{f.name}</b>
            <small>
              с {f.since ? day.format(f.since) : '—'} · пополнил {formatCoins(f.deposits)}
            </small>
            {f.week && <small className={cx('fr-pal__week', f.week.amount > 0 && 'is-plus', f.week.amount < 0 && 'is-minus')}>{weekLine(f.week)}</small>}
            {f.nextMilestone && (
              <span className="fr-pal__goal" title="До следующего бонуса за крупное приглашение">
                <span className="fr-pal__bar">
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
          <span className={cx('fr-pal__brought', f.brought > 0 && 'is-plus', f.brought < 0 && 'is-minus')} data-private="balance">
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
        <div className="fr-block" role="alert">
          <span className="fr-block__icon" aria-hidden>⊘</span>
          <p className="fr-block__title">Создание промокодов заблокировано</p>
          <p className="fr-block__text">{twink.data.message}</p>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('rules')}>
            Открыть Правила
          </button>
          <p className="fr-block__hint">Считаешь, что это ошибка, — напиши в поддержку</p>
        </div>
      ) : (
      <form className="fr-form" onSubmit={create}>
        <p className="fr-form__title">Свой промокод для друзей</p>
        <p className="fr-form__text">Оплачиваешь из своего баланса сразу, доступно после первого пополнения. Кто активирует и ещё ни к кому не привязан — станет твоим рефералом.</p>
        <div className="fr-seg" role="radiogroup" aria-label="Награда">
          {(['coins', 'case'] as const).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={type === t} className={cx('fr-seg__opt', type === t && 'is-on')} onClick={() => setType(t)}>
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
            <div className="fr-form__cases" role="radiogroup" aria-label="Кейс">
              {paid.map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={caseId === c.id} className={cx('fr-form__case', caseId === c.id && 'is-on')} onClick={() => setCaseId(c.id)}>
                  <CaseArt kase={c} lazy />
                  <span>{c.name}</span>
                  <small>{formatCoins(c.price)} B</small>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="fr-form__row">
          <label className="field">
            <span className="field__label">Активаций</span>
            <span className="field__control">
              <input inputMode="numeric" value={uses} onChange={(e) => setUses(e.target.value.replace(/\D/g, '').slice(0, 3))} />
            </span>
          </label>
        </div>
        <p className="fr-form__cost">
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
        <ul className="fr-codes">
          {list.data.map((p) => (
            <li key={p.id} className="fr-codes__row">
              <button type="button" className="fr-codes__code" onClick={() => copy(p.code, 'Промокод')}>
                {p.code} <Icon name="copy" size={14} />
              </button>
              <span className="fr-codes__what">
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
