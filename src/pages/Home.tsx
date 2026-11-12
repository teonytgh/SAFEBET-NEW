import { useQuery } from '@tanstack/react-query';
import { useRef, useState, type CSSProperties } from 'react';
import { CaseArt } from '../components/CaseArt';
import { useOnscreen } from '../components/CaseWalkers';
import { Coin } from '../components/Coin';
import { Icon, type IconName } from '../components/Icon';
import { Ticket } from '../components/Ticket';
import { api } from '../api/client';
import { useCatalog, useMe } from '../api/queries';
import { GIVEAWAY_KIND_NAMES, type GiveawayCard } from '../../shared/giveaways';
import { FREE_CASE_COOLDOWN_MS } from '../../shared/types';
import { cx, formatCoins, formatCountdown } from '../lib/format';
import { PROMO_WINDOW_MS } from '../../shared/promo';
import { routeHref } from '../lib/router';
import { timeLeft } from '../lib/halloween';
import { Countdown, useNow, useReached } from '../lib/useNow';
import { luckIcon } from '../lib/luck';
import { PriceChart, PriceTrend } from '../components/PriceChart';
import { toast } from '../store/toast';
import { sfx } from '../lib/sound';
import { openPlayer, openSheet } from '../store/ui';
import { LiveDrops, PlayerDot } from '../components/LiveDrops';
import { atName, useWhois } from '../lib/whois';
import { AutumnMeowl } from '../components/AutumnMeowl';
import { autumnSeason } from '../lib/season';
import { tierOf } from '../lib/tier';
import { ChannelStrip } from '../components/ChannelStrip';
import { XmasCountdown } from '../components/XmasCountdown';
import { LiveMediaStrip } from '../components/LiveMediaStrip';


/** Theme headings as gradient pills (2026-11-08, the owner's reference): a tone per section in turn, an icon by its name. */
const SECTION_TONES = ['pink', 'fire', 'violet', 'ocean', 'lime', 'gold'] as const;
function sectionIcon(title: string): IconName {
  const t = title.toLowerCase();
  if (/беспл|подар|бонус|тикет/.test(t)) return 'gift';
  if (/all|олл|шторм|краш|молни|дорог|элит|топ/.test(t)) return 'bolt';
  if (/новин|нов/.test(t)) return 'star';
  if (/дешев|эконом|деш/.test(t)) return 'tag';
  return 'sparkle';
}

/**
 * The hidden way into «Ритуал» (2026-11-09, the owner gives players the hint): three quick taps on Sammyni in the coupon.
 */
let taps: number[] = [];
function secretTap() {
  const now = Date.now();
  taps = [...taps.filter((t) => now - t < 900), now];
  if (taps.length >= 3) {
    taps = [];
    sfx.charge(0.6);
    window.location.hash = '#/ritual';
  }
}

/** The coupon's bar: what is left of the 2-hour window, drained by ONE linear animation to the next code (no loop). */
function PromoBar({ endsAt }: { endsAt: number }) {
  const [left] = useState(() => Math.max(0, endsAt - Date.now()));
  return (
    <div className="apromo2__bar" aria-hidden="true">
      <i style={{ '--f': Math.min(1, left / PROMO_WINDOW_MS), animationDuration: `${left}ms` } as CSSProperties} />
    </div>
  );
}

/** «6ч 54м»: the free case's time left. */
const hm = (ms: number) => {
  const m = Math.max(0, Math.ceil(ms / 60_000));
  return `${Math.floor(m / 60)}ч ${m % 60}м`;
};

/** «1:02:12» — hours without padding, like a stopwatch. */
const hms = (ms: number) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

export function Home() {
  const me = useMe();
  const catalog = useCatalog();
  // Coarse: which cards show. The countdowns tick on their own (Countdown), the free case flips once (useReached).
  const now = useNow(15_000);
  const [search, setSearch] = useState('');
  /** The theme chip: 'all' shows every theme as its own block. */
  const [theme, setTheme] = useState('all');
  const promo = me.promo;
  // The case cards' walkers move only while their card is on screen.
  const casesRef = useRef<HTMLDivElement>(null);
  const drop = catalog.topDrop ? { ...catalog.topDrop, brainrot: catalog.byId.get(catalog.topDrop.brainrotId) } : null;
  const who = useWhois(drop?.playerId ? [drop.playerId] : []);
  const freeCase = catalog.cases.find((c) => c.kind === 'free');
  const freeAt = me.user.freeCaseAt ? me.user.freeCaseAt + FREE_CASE_COOLDOWN_MS : 0;
  const freeReady = useReached(freeAt);
  const query = search.trim().toLowerCase();
  // Ticket cases sit in their own theme («Бесплатные») next to the paid ones.
  const paid = catalog.cases.filter((c) => (c.kind === 'paid' || c.kind === 'tickets') && (!query || c.name.toLowerCase().includes(query)));
  // One block per theme (admin «Темы»); cases without one go to the first theme.
  const sections = catalog.sections.length ? catalog.sections : [{ id: -1, title: 'Кейсы', sort: 0 }];
  const groups = sections
    .map((s, i) => ({
      key: String(s.id),
      title: s.title,
      cases: paid.filter((c) => c.sectionId === s.id || (i === 0 && !sections.some((x) => x.id === c.sectionId))),
    }))
    .filter((g) => g.cases.length);
  const shown = theme === 'all' || query ? groups : groups.filter((g) => g.key === theme);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(promo.code);
      toast(`Промокод ${promo.code} скопирован`, 'success');
    } catch {
      toast(`Промокод: ${promo.code}`);
    }
  }

  const giveaways = useQuery({ queryKey: ['giveaways'], queryFn: () => api<{ active: GiveawayCard[]; finished: GiveawayCard[] }>('/api/giveaways'), staleTime: 60_000 });
  // The running giveaway closest to its results.
  const giveaway = giveaways.data?.active.find((g) => g.status === 'active' && g.endsAt > now) ?? null;
  const giveawayPrize = giveaway?.prizes[0] ? catalog.byId.get(giveaway.prizes[0].brainrotId) : null;

  const luck = me.luck;
  const luckOn = !useReached(luck?.until ?? 0);
  const squidLobby = !useReached(catalog.squid?.lobbyUntil ?? 0);

  useOnscreen(casesRef, [shown.map((g) => g.key).join(), search]);
  return (
    <div className="home">
      {luck && luckOn && (
        <div className={cx('luck-banner', `luck-banner--x${luck.x}`)} role="status">
          <img src={luckIcon(luck.x)} alt="" />
          <span>
            <span className="luck-banner__title">x{luck.x} УДАЧА</span>
            <span className="luck-banner__text">Шанс окупа в кейсах и батлах {luck.x === 2 ? 'удвоен' : `×${luck.x}`}</span>
          </span>
          <span className="luck-banner__time">
            <Countdown to={luck.until} format={formatCountdown} />
          </span>
        </div>
      )}
      {catalog.squid && (
        <a className="sky-card squid-card" href={routeHref('squid')}>
          <img className="sky-card__meowl squid-card__watcher" src="/squid/watcher-red.webp" alt="" />
          <span className="sky-card__body">
            <span className="sky-card__live">LIVE · ивент</span>
            <span className="sky-card__title">Игра Кальмара</span>
            <span className="sky-card__text">{squidLobby ? '4 испытания, призы за первые места — успей войти' : 'Игра идёт — можно посмотреть'}</span>
          </span>
          <span className="sky-card__go">
            {squidLobby && (
              <span className="sky-card__time">
                <Countdown to={catalog.squid.lobbyUntil} format={formatCountdown} />
              </span>
            )}
            {squidLobby ? 'Войти' : 'Смотреть'} <Icon name="arrowRight" size={16} />
          </span>
        </a>
      )}
      {catalog.sky && catalog.sky.endsAt > now && (
        <a className="sky-card" href={routeHref('sky')}>
          <img className="sky-card__meowl" src="/sky/meowl-face.webp" alt="" />
          <span className="sky-card__body">
            <span className="sky-card__live">LIVE · ивент</span>
            <span className="sky-card__title">Небо Meowl</span>
            <span className="sky-card__text">
              Лети и собирай монеты — до {formatCoins(catalog.sky.max)} B, яйцо 10 B
            </span>
          </span>
          <span className="sky-card__go">
            <span className="sky-card__time">
              <Countdown to={catalog.sky.endsAt} format={formatCountdown} />
            </span>
            Взлететь <Icon name="arrowRight" size={16} />
          </span>
        </a>
      )}
      <div className="home__top">


        {giveaway && (
          <a className="gw-strip" href={routeHref('giveaways', String(giveaway.id))}>
            <span className="gw-strip__prize">{giveawayPrize ? <img src={giveawayPrize.image} alt="" /> : <Icon name="trophy" size={24} />}</span>
            <span className="gw-strip__body">
              <small>{GIVEAWAY_KIND_NAMES[giveaway.kind]}</small>
              <b>{giveaway.title}</b>
              <span className="gw-strip__time">
                <Icon name="clock" size={12} /> до итогов <Countdown to={giveaway.endsAt} format={timeLeft} />
              </span>
            </span>
            <Icon name="chevronRight" size={18} />
          </a>
        )}

        <LiveMediaStrip />
        <ChannelStrip />

        <section className="live-panel" aria-label="Дропы игроков в реальном времени">
          <span className="live-panel__badge" aria-hidden="true">
            <i /> LIVE
          </span>
          {drop?.brainrot ? (
            <button
              key={`${drop.brainrotId}-${drop.at}`}
              type="button"
              className={cx('topdrop', `tier-${tierOf(drop.brainrot.price)}`)}
              onClick={() => openPlayer(drop.playerId)}
              aria-label={`Топ дроп дня: ${drop.brainrot.name} у ${drop.player}. Открыть профиль`}
            >
              <span className="topdrop__art">
                <span className="topdrop__halo" aria-hidden="true" />
                <img src={drop.brainrot.image} alt="" />
              </span>
              <span className="topdrop__body">
                <span className="topdrop__label">
                  <Icon name="trophy" size={14} /> <span className="topdrop__label-text">Топ дроп дня</span>
                </span>
                <span className="topdrop__name">{drop.brainrot.name}</span>
                <span className="topdrop__meta">
                  <span className="topdrop__price">
                    <Coin size={16} /> {formatCoins(drop.brainrot.price)}
                  </span>
                  <span className="topdrop__who">
                    <PlayerDot player={{ publicId: drop.playerId, name: drop.player, photo: drop.photo ?? null }} className="topdrop__dot" />
                    <span>
                      {drop.player}
                      {atName(who[drop.playerId ?? '']) && <small className="topdrop__nick"> {atName(who[drop.playerId ?? ''])}</small>}
                    </span>
                  </span>
                </span>
              </span>
              <Icon name="chevronRight" size={20} className="topdrop__chev" />
            </button>
          ) : (
            <a className="topdrop topdrop--empty" href={routeHref('upgrader')}>
              <span className="topdrop__art topdrop__art--empty">
                <Icon name="trophy" size={28} />
              </span>
              <span className="topdrop__body">
                <span className="topdrop__label">
                  <Icon name="trophy" size={14} /> <span className="topdrop__label-text">Топ дроп дня</span>
                </span>
                <span className="topdrop__name">Пока пусто — выбей первый</span>
              </span>
              <span className="topdrop__go" aria-hidden="true">
                <Icon name="arrowRight" size={20} />
              </span>
            </a>
          )}
          <LiveDrops />
        </section>

        {/* The auto-promo right under LIVE — our own coupon (2026-11-09, the owner: «полностью измени, кастом, без часов»):
            Sammyni Fatini peeks over a ticket stub with the +N% stamp; the code tears off on the right with the time
            left and a bar that drains to the next code (one linear animation for the window, no loop). */}
        <section className="apromo2" aria-labelledby="apromo-title">
          <h2 id="apromo-title" className="visually-hidden">
            Промокод к пополнению
          </h2>
          <div className="apromo2__ticket">
            <div className="apromo2__stub">
              <img className="apromo2__mascot" src="/brainrots/sammyni-fatini.webp" alt="" width={140} height={140} aria-hidden="true" onClick={secretTap} />
              <span className="apromo2__stamp">
                <b>+{promo.percent}%</b>
                <small>к депу</small>
              </span>
            </div>
            <div className="apromo2__main">
              <small className="apromo2__label">Промокод на пополнение</small>
              <button type="button" className="apromo2__code" onClick={copyCode} aria-label={`Скопировать промокод ${promo.code}`}>
                <b>{promo.code}</b>
                <Icon name="copy" size={16} />
              </button>
              {promo.bonus?.status === 'active' && <span className="pill pill--green">Активирован</span>}
              {promo.bonus?.status === 'used' && <span className="pill">Использован</span>}
              <div className="apromo2__time">
                <Icon name="clock" size={13} />
                <span>смена кода</span>
                <b>
                  <Countdown to={promo.endsAt} format={hms} />
                </b>
              </div>
              <PromoBar key={promo.endsAt} endsAt={promo.endsAt} />
            </div>
          </div>
          <button type="button" className="btn btn--primary btn--block apromo2__go" onClick={() => openSheet('deposit')}>
            Пополнить с +{promo.percent}%
          </button>
        </section>
        {/* «Рождественская обнова» countdown to 1 December (2026-11-12), then the admin machine and the free case. */}
        <XmasCountdown />
        {/* «Ритуал» and «Админ-машина» (2026-11-09): what the circle needs and when the next hourly event rolls. */}
        <div className="rhome">
          {catalog.adminMachine?.enabled && catalog.adminMachine.next && (
            <div className="rhome__tile rhome__tile--machine">
              <Icon name="bolt" size={22} />
              <span>
                <b>Админ-машина</b>
                <small>
                  Ивент через <Countdown to={catalog.adminMachine.next} format={hms} />
                </small>
              </span>
            </div>
          )}
        </div>
      </div>

      {autumnSeason() && <AutumnMeowl />}

      {/* The free case right above the themes (2026-11-08, the owner's reference): a slim card — picture, «Бесплатно»,
          the name, «каждые 12 ч», then the time left or «Открыть». */}
      {freeCase && (
        <a className={cx('free-row', freeReady && 'is-ready')} href={routeHref('case', freeCase.id)} data-tour="free-case">
          <span className="free-row__art">
            <CaseArt kase={freeCase} lazy />
          </span>
          <span className="free-row__body">
            <small className="free-row__label">Бесплатно</small>
            <b className="free-row__name">{freeCase.name}</b>
            <span className="free-row__every">каждые {FREE_CASE_COOLDOWN_MS / 3_600_000} ч</span>
          </span>
          <span className="free-row__state">
            {freeReady ? (
              <span className="free-row__go">
                Открыть <Icon name="arrowRight" size={14} />
              </span>
            ) : (
              <>
                <small>Следующий через</small>
                <b>
                  <Countdown to={freeAt} format={hm} />
                </b>
              </>
            )}
          </span>
        </a>
      )}
      <div className="case-tools">
        <div className="chips" role="tablist" aria-label="Темы кейсов">
          {[{ key: 'all', title: 'Все' }, ...groups].map((g) => (
            <button key={g.key} type="button" role="tab" aria-selected={theme === g.key} className={cx('chip', theme === g.key && 'is-active')} onClick={() => setTheme(g.key)}>
              {g.title}
            </button>
          ))}
        </div>
        <label className="search home__search">
          <Icon name="sparkle" size={18} />
          <input type="search" placeholder="Поиск кейса" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Поиск кейса" />
        </label>
      </div>
      {groups.length === 0 && <p className="hint">Ничего не нашли</p>}
      <div ref={casesRef} className="home__grids">
        {shown.map((g) => (
          <section key={g.key} className="home__cases" aria-labelledby={`cases-${g.key}`}>
          <h2 id={`cases-${g.key}`} className={cx('sec-pill', `sec-pill--${SECTION_TONES[shown.indexOf(g) % SECTION_TONES.length]}`)}>
            <Icon name={sectionIcon(g.title)} size={20} /> {g.title}
          </h2>
          <div className="cases">
            {g.cases.map((c, i) => (
              <a
                key={c.id}
                className={cx('case-card', c.kind === 'tickets' && 'case-card--tickets', c.badge && `case-card--${c.badge}`, c.priceCycle && 'case-card--floating')}
                href={routeHref('case', c.id)}
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
                data-tour={i === 0 && g === shown[0] ? 'case-grid' : undefined}
              >
                {c.badge && <span className="case-card__badge">{c.badge === 'new' ? 'Новый' : 'Редизайн'}</span>}
                {(me.caseKeys[c.id] ?? 0) > 0 && <span className="case-card__gift">🎁 ×{me.caseKeys[c.id]}</span>}
                <span className="case-card__count">{c.items.length} предм.</span>
                <span className="case-card__stage">
                  <CaseArt kase={c} className="case-card__art" lazy />
                  {c.priceHistory && c.priceHistory.length > 1 && <PriceChart prices={c.priceHistory} className="case-card__chart" />}
                </span>
                <span className="case-card__name">{c.name}</span>
                {c.kind === 'tickets' ? (
                  <span className="case-card__price case-card__price--tickets">
                    <Ticket size={17} /> {formatCoins(c.ticketPrice ?? 0)}
                  </span>
                ) : (
                  <span className="case-card__price">
                    <Coin size={16} /> {formatCoins(c.price)}
                    {c.priceHistory && <PriceTrend prices={c.priceHistory} />}
                  </span>
                )}
              </a>
            ))}
          </div>
          </section>
        ))}
      </div>
    </div>
  );
}
