import { useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { CaseArt } from '../components/CaseArt';
import { Coin } from '../components/Coin';
import { ConsolationSheet } from '../components/ConsolationSheet';
import { Glyph, type GooIcon } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { PromoForm } from '../components/PromoForm';
import { RankBadge } from '../components/RankBadge';
import { Dock } from '../components/goo/Dock';
import { FridayPoster } from '../components/goo/FridayPoster';
import { Scene } from '../components/goo/Scene';
import { SectionHead } from '../components/goo/SectionHead';
import { StartTrail } from '../components/goo/StartTrail';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe } from '../api/queries';
import type { bonusSummary } from '../../server/bonuses';
import { NICK_TAG, REF_REVSHARE_PERCENT } from '../../shared/bonuses';
import type { GiveawayCard } from '../../shared/giveaways';
import type { QuestView } from '../../shared/quests';
import { RANKS } from '../../shared/ranks';
import { FREE_CASE_COOLDOWN_MS, type CaseDef } from '../../shared/types';
import { cx, formatCoins, formatCountdown, plural } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { Countdown, useReached } from '../lib/useNow';
import { bfWindow, seasonOn } from '../lib/winter';
import { toast } from '../store/toast';
import '../styles/goo/bonuses.css';

type Summary = Awaited<ReturnType<typeof bonusSummary>>;
type Tone = 'lime' | 'sun' | 'orange' | 'pink' | 'red' | 'sky' | 'mint' | 'grape';

const shortDate = (at: number) => new Date(at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });

/**
 * «Бонусы» — the gift alley (2027-01, «Goo Park»): what can be taken right now first, then the three prize booths (open when a
 * case is ready, shuttered with a timer while it isn't), the signpost to every other place that gives something, the ticket
 * machine for codes and the cashback pig. The one best thing to take sits in the dock.
 */
export function Bonuses() {
  const me = useMe();
  const catalog = useCatalog();
  const summary = useQuery({ queryKey: ['bonuses'], queryFn: () => api<Summary>('/api/bonuses'), staleTime: 10_000 });
  // The signs' counters: the same queries the quests page and the home page use, kept for five minutes here.
  const quests = useQuery({ queryKey: ['quests'], queryFn: () => api<{ tickets: number; quests: QuestView[] }>('/api/quests'), staleTime: 300_000 });
  const shows = useQuery({ queryKey: ['giveaways'], queryFn: () => api<{ active: GiveawayCard[]; finished: GiveawayCard[] }>('/api/giveaways'), staleTime: 300_000 });
  const [consolation, setConsolation] = useState<number | null>(null);
  const s = summary.data;
  const kase = (id: string) => catalog.caseById.get(id);

  const freeAt = me.user.freeCaseAt ? me.user.freeCaseAt + FREE_CASE_COOLDOWN_MS : 0;
  const nickAt = s?.nick.readyAt ?? 0;
  const freeReady = useReached(freeAt);
  const nickWaited = useReached(nickAt);
  const nickReady = nickWaited && !!s?.nick.tagged;
  const referralKeys = me.caseKeys.referral ?? 0;
  const gifts = me.mail?.gifts ?? 0;
  const unread = me.mail?.unread ?? 0;
  const pending = s?.consolations ?? me.consolations.map((id) => ({ id, stake: 0 }));
  const cash = s?.cashback?.today ? s.cashback.available : 0;
  const questsReady = (quests.data?.quests ?? []).filter((q) => q.progress >= q.target && !q.claimed);
  const ticketsReady = questsReady.reduce((n, q) => n + q.reward, 0);
  const running = (shows.data?.active ?? []).filter((g) => g.status === 'active').length;
  const winter = seasonOn(catalog.winter);

  const booths = [
    kase('free') && { id: 'free', order: freeReady ? 0 : 3 },
    kase('nick') && { id: 'nick', order: nickReady ? 1 : 4 },
    kase('referral') && { id: 'referral', order: referralKeys > 0 ? 2 : 5 },
  ]
    .filter((b): b is { id: string; order: number } => !!b)
    .sort((a, b) => a.order - b.order);

  const readyCount = Number(freeReady && !!kase('free')) + Number(nickReady) + Number(referralKeys > 0) + Number(gifts > 0) + Number(pending.length > 0) + Number(cash > 0) + Number(questsReady.length > 0);
  const claims = gifts > 0 || pending.length > 0 || cash > 0 || questsReady.length > 0;
  const openConsolation = () => pending[0] && setConsolation(pending[0].id);

  return (
    <section className="bon" aria-labelledby="bonuses-title">
      <Scene art="bonuses" krash={{ x: 788, y: 104, w: 150, pose: 'peek', mood: readyCount > 0 ? 'wow' : 'idle' }}>
        <h1 id="bonuses-title">Бонусы</h1>
        {readyCount > 0 ? (
          <span className="g-tag" data-tone="lime">
            {readyCount === 1 ? 'Подарок ждёт тебя' : `Можно забрать: ${readyCount}`}
          </span>
        ) : (
          <p>Всё забрал! Загляни, когда откроются будки.</p>
        )}
      </Scene>

      <StartTrail freeCase={catalog.cases.find((c) => c.kind === 'free')} />

      {claims && (
        <ul className="bon-now" aria-label="Забери сейчас">
          {gifts > 0 && <Claim href={routeHref('mail')} icon="mail" tone="pink" title={gifts > 1 ? `Подарки в почте: ${gifts}` : 'Подарок в почте'} text="Письмо от Sammyni Fatini" />}
          {pending.length > 0 && <Claim onClick={openConsolation} icon="bonus" tone="sky" title={`Утешительный кейс${pending.length > 1 ? ` ×${pending.length}` : ''}`} text="За крупный проигрыш в апгрейдере · монеты 1–30 B" cta="Крутить" />}
          {questsReady.length > 0 && <Claim href={routeHref('quests')} icon="quests" tone="mint" title={`Награды за задания: ${questsReady.length}`} text={`+${ticketsReady} ${plural(ticketsReady, 'тикет', 'тикета', 'тикетов')}`} />}
          {cash > 0 && <Claim href="#cashback" scroll icon="pig" tone="sun" title={`Кэшбэк ${formatCoins(cash)} B`} text="Сегодня пятница — можно забрать" />}
        </ul>
      )}

      <FridayPoster short active={bfWindow(catalog.winter)} next={null} percent={catalog.winter?.bf.depositPercent ?? 0} cap={catalog.winter?.bf.depositCap ?? 0} mult={catalog.winter?.bf.snowMult ?? 1} />

      <SectionHead icon="bonus" title="Бесплатные кейсы" />
      <div className="bon-booths">
        {booths.map(({ id }, i) =>
          id === 'free' ? (
            <Booth
              key={id}
              kase={kase('free')!}
              title="Бесплатный"
              tone="mint"
              wide={i === 2}
              ready={freeReady}
              until={freeAt}
              rule="Подписка на канал + «Поделиться с другом»"
              action="Открыть"
            />
          ) : id === 'nick' ? (
            <Booth
              key={id}
              kase={kase('nick')!}
              title="За ник"
              tone="grape"
              wide={i === 2}
              ready={nickReady}
              until={nickWaited ? 0 : nickAt}
              note={nickWaited && !nickReady ? 'нужен тег в имени' : undefined}
              rule={
                <>
                  Допиши <NickTag tag={s?.nick.tag ?? NICK_TAG} /> в конец имени в Telegram — и раз в 12 часов
                </>
              }
              action={nickReady ? 'Открыть' : 'Как получить'}
            />
          ) : (
            <Booth
              key={id}
              kase={kase('referral')!}
              title="Реферальный"
              tone="orange"
              wide={i === 2}
              ready={referralKeys > 0}
              note={referralKeys > 0 ? (referralKeys > 1 ? `открытий: ${referralKeys}` : undefined) : s?.referralHad ? 'уже получен' : 'приведи друга'}
              rule="Один раз на аккаунт: за вход по ссылке друга или за первого друга по твоей ссылке"
              action={referralKeys > 0 ? (referralKeys > 1 ? `Открыть ×${referralKeys}` : 'Открыть') : 'Пригласить друга'}
              href={referralKeys > 0 ? undefined : routeHref('referrals')}
            />
          ),
        )}
      </div>

      <div className="bon-duo">
        <CodeMachine />
        <PiggyBank data={s?.cashback} rank={me.user.rank} />
      </div>

      <SectionHead icon="world" title="Ещё по аллее" />
      <nav className="bon-signs" aria-label="Ещё по аллее">
        <Sign href={routeHref('quests')} tone="mint" icon="quests" title="Задания" text={`Тикеты на кейсы · у тебя ${formatCoins(me.user.tickets)}`} count={questsReady.length} />
        <Sign href={routeHref('pass')} tone="orange" icon="pass" title="Батл пасс" text="30 уровней наград за игру" />
        <Sign href={routeHref('mail')} tone="pink" icon="mail" title="Почта" text={gifts > 0 ? 'Тебя ждёт подарок' : unread > 0 ? 'Новые письма' : 'Письма и подарки'} count={Math.max(unread, gifts)} />
        <Sign href={routeHref('giveaways')} tone="red" icon="trophy" title="Розыгрыши" text={running > 0 ? `Идёт сейчас: ${running}` : 'Гонки и призы'} />
        <Sign href={routeHref('referrals')} tone="sky" icon="friends" title="Друзья" text={`${REF_REVSHARE_PERCENT}% с игры друзей`} />
        {winter && <Sign href={routeHref('winter')} tone="grape" icon="snow" title="Новый год" text={`Календарь и лавка · ${formatCoins(Math.floor(me.user.snow))} ❄`} />}
        <Sign href={routeHref('leaders')} tone="sun" icon="crown" title="Лидеры недели" text="Кто сыграл больше всех" />
      </nav>

      <ConsolationSheet
        id={consolation}
        onClose={() => {
          setConsolation(null);
          void queryClient.invalidateQueries({ queryKey: ['bonuses'] });
        }}
      />

      <Dock>
        {freeReady && kase('free') ? (
          <a className="btn btn--primary btn--lg" href={routeHref('case', 'free')}>
            <Glyph name="cases" size={28} /> Открыть бесплатный кейс
          </a>
        ) : gifts > 0 ? (
          <a className="btn btn--primary btn--lg" href={routeHref('mail')}>
            <Glyph name="bonus" size={28} /> Забрать подарок
          </a>
        ) : referralKeys > 0 ? (
          <a className="btn btn--primary btn--lg" href={routeHref('case', 'referral')}>
            <Glyph name="cases" size={28} /> Открыть реферальный кейс
          </a>
        ) : pending.length > 0 ? (
          <button type="button" className="btn btn--primary btn--lg" onClick={openConsolation}>
            <Glyph name="bonus" size={28} /> Крутить утешительный кейс
          </button>
        ) : nickReady ? (
          <a className="btn btn--primary btn--lg" href={routeHref('case', 'nick')}>
            <Glyph name="cases" size={28} /> Открыть кейс за ник
          </a>
        ) : questsReady.length > 0 ? (
          <a className="btn btn--primary btn--lg" href={routeHref('quests')}>
            <Glyph name="ticket" size={28} /> Забрать тикеты
          </a>
        ) : (
          <a className="btn btn--lg" data-tone="mint" href={routeHref('quests')}>
            <Glyph name="quests" size={28} /> К заданиям за тикетами
          </a>
        )}
      </Dock>
    </section>
  );
}

/** One thing that can be taken right now: a lime stub with what it is and the way to it. */
function Claim({ icon, tone, title, text, cta = 'Забрать', href, scroll, onClick }: { icon: GooIcon; tone: Tone; title: string; text: string; cta?: string; href?: string; scroll?: boolean; onClick?: () => void }) {
  const body = (
    <>
      <span className="bon-now__ico" data-tone={tone}>
        {icon === 'mail' ? <img src="/goo/rewards/letter.svg" alt="" width={46} height={38} decoding="async" /> : <Glyph name={icon} size={38} />}
      </span>
      <span className="bon-now__what">
        <b>{title}</b>
        <small>{text}</small>
      </span>
      <span className="bon-now__go">{cta}</span>
    </>
  );
  const jump = () => document.getElementById('cashback')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  return (
    <li>
      {href && !scroll ? (
        <a className="bon-now__row" href={href}>
          {body}
        </a>
      ) : (
        <button type="button" className="bon-now__row" onClick={scroll ? jump : onClick}>
          {body}
        </button>
      )}
    </li>
  );
}

function NickTag({ tag }: { tag: string }) {
  return (
    <button
      type="button"
      className="bon-tag"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void navigator.clipboard?.writeText(` ${tag}`).then(
          () => toast(`«${tag}» скопирован — вставь в конец имени`, 'success'),
          () => toast(tag),
        );
      }}
    >
      {tag} <Icon name="copy" size={12} />
    </button>
  );
}

/** A prize booth: awning, lit window with the case on the counter; while the case recharges the shutter is down with its timer. */
function Booth({ kase, title, tone, ready, until = 0, note, rule, action, href, wide }: { kase: CaseDef; title: string; tone: Tone; ready: boolean; until?: number; note?: string; rule: ReactNode; action: string; href?: string; wide?: boolean }) {
  const shut = until > 0 && !ready;
  return (
    <article className={cx('booth', ready && 'is-ready', shut && 'is-shut', wide && 'booth--wide')} data-tone={tone} data-tour={kase.kind === 'free' ? 'free-case' : undefined}>
      <span className="booth__roof" style={{ backgroundImage: `url(/goo/rewards/awning-${tone}.svg)` }} aria-hidden="true" />
      <div className="booth__window">
        <span className="booth__art" aria-hidden="true">
          <CaseArt kase={kase} lazy />
        </span>
        {shut && (
          <span className="booth__shutter">
            <span className="booth__plate">
              <small>Откроется через</small>
              <b>
                <Countdown to={until} format={formatCountdown} />
              </b>
            </span>
          </span>
        )}
        {ready && <span className="booth__lit">Готов!</span>}
      </div>
      <div className="booth__desk">
        <h3>{title}</h3>
        {note && <span className="booth__note">{note}</span>}
        <p>{rule}</p>
        <a className={cx('btn btn--sm btn--block', ready && 'btn--primary')} href={href ?? routeHref('case', kase.id)}>
          {shut ? 'Посмотреть' : action}
        </a>
      </div>
    </article>
  );
}

/** Codes: a robot of a ticket machine with a screen for the code and a strip of tickets coming out. */
function CodeMachine() {
  return (
    <article className="tmach" aria-labelledby="code-title">
      <img className="tmach__head" src="/goo/rewards/machine-top.svg" alt="" width={360} height={84} decoding="async" />
      <div className="tmach__body">
        <h2 id="code-title">Есть код? Вводи</h2>
        <PromoForm inline cta="Ввести" placeholder="Код сюда" onDone={() => void queryClient.invalidateQueries({ queryKey: ['bonuses'] })} />
        <p>Коды из канала, от партнёров и друзей. Код друга сделает тебя его рефералом — и даст реферальный кейс, если он у тебя ещё не был.</p>
        <span className="tmach__slot" aria-hidden="true">
          <img src="/goo/rewards/machine-tickets.svg" alt="" width={220} height={64} loading="lazy" decoding="async" />
        </span>
      </div>
    </article>
  );
}

/** Cashback: the pig saves a part of the week's loss; she is opened on Fridays. */
function PiggyBank({ data, rank }: { data: Summary['cashback'] | undefined; rank: number }) {
  const [busy, setBusy] = useState(false);
  const available = data?.available ?? 0;
  const percent = data?.percent ?? 3;
  const today = !!data?.today;
  const r = RANKS[rank] ?? RANKS[0]!;
  // This week's cashback is collected on the first Friday after it ends.
  const thisWeekDay = data ? data.weekEndsAt + 4 * 86_400_000 : 0;

  async function claim() {
    setBusy(true);
    try {
      const res = await act<{ amount: number }>('/api/bonuses/cashback');
      setMe(res.me);
      sfx.win();
      haptic('success');
      toast(`Кэшбэк +${formatCoins(res.result.amount)} B на баланс`, 'success');
      await queryClient.invalidateQueries({ queryKey: ['bonuses'] });
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <article id="cashback" className={cx('pigb', today && available > 0 && 'is-ready')} aria-labelledby="cash-title">
      <img className="pigb__pig" src="/goo/rewards/pig.svg" alt="" width={220} height={190} loading="lazy" decoding="async" />
      <span className="pigb__percent" aria-hidden="true">
        {percent}%
      </span>
      <div className="pigb__copy">
        <h2 id="cash-title">Кэшбэк {percent}%</h2>
        <span>{today ? 'Можно забрать сегодня' : 'Ждёт пятницы'}</span>
        <strong className="pigb__sum" data-private="balance">
          {formatCoins(available)} <Coin size={26} />
        </strong>
      </div>
      <button type="button" className={cx('btn btn--block', today && available > 0 && 'btn--primary')} onClick={() => void claim()} disabled={busy || !today || available <= 0}>
        {today ? (available > 0 ? 'Забрать кэшбэк' : 'Пока пусто') : data ? `В пятницу, ${shortDate(data.nextDayAt)}` : 'В пятницу'}
      </button>
      <p className="pigb__next">
        Копится за эту неделю: <b data-private="balance">{formatCoins(data?.accruing ?? 0)} B</b>
        {data && Date.now() < thisWeekDay ? ` · заберёшь ${shortDate(thisWeekDay)}` : ''}
      </p>
      <details className="pigb__how">
        <summary>Как считается</summary>
        <p>
          {percent}% от того, что ушло в минус на платных кейсах и батлах за неделю (пн–вс, МСК). Забрать можно только по пятницам — сразу за все прошлые недели.
        </p>
      </details>
      <a className="pigb__rank" href={routeHref('ranks')}>
        <RankBadge rank={r} size={38} />
        <span>
          <b>Ранг: {r.name}</b>
          <small>Выше ранг — больше кэшбэк и подарки</small>
        </span>
        <Glyph name="chevron" size={16} />
      </a>
    </article>
  );
}

/** A plank of the alley's signpost: odd ones point right, even ones left. */
function Sign({ href, tone, icon, title, text, count = 0 }: { href: string; tone: Tone; icon: GooIcon; title: string; text: string; count?: number }) {
  return (
    <a className="sign" href={href} style={{ ['--plank' as string]: `url(/goo/rewards/plank-${tone}.svg)` }}>
      {icon === 'mail' ? <img className="sign__ico" src="/goo/rewards/letter.svg" alt="" width={52} height={52} decoding="async" /> : <Glyph name={icon} size={52} className="sign__ico" />}
      <span className="sign__what">
        <b>{title}</b>
        <small>{text}</small>
      </span>
      {count > 0 && (
        <span className="sign__count" aria-label={`Новое: ${count}`}>
          {count > 9 ? '9+' : count}
        </span>
      )}
    </a>
  );
}
