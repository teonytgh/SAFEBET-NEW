import { caseScene } from '../lib/caseScene';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState, type CSSProperties } from 'react';
import { CaseArt } from '../components/CaseArt';
import { useOnscreen } from '../components/CaseWalkers';
import { Coin } from '../components/Coin';
import { Glyph, type GlyphName } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { Ticket } from '../components/Ticket';
import { api } from '../api/client';
import { useCatalog, useMe } from '../api/queries';
import { GIVEAWAY_KIND_NAMES, type GiveawayCard } from '../../shared/giveaways';
import { cx, formatCoins, formatCountdown } from '../lib/format';
import { PROMO_WINDOW_MS } from '../../shared/promo';
import { routeHref } from '../lib/router';
import { useBlackFriday } from '../lib/winter';
import { WinterBanner } from '../components/WinterBanner';
import { timeLeft } from '../lib/halloween';
import { Countdown, useNow, useReached } from '../lib/useNow';
import { luckIcon } from '../lib/luck';
import { PriceChart, PriceTrend } from '../components/PriceChart';
import { toast } from '../store/toast';
import { sfx } from '../lib/sound';
import { openPlayer, openSheet } from '../store/ui';
import { LiveDrops, PlayerDot } from '../components/LiveDrops';
import { atName, useWhois } from '../lib/whois';
import { tierOf } from '../lib/tier';
import { ChannelStrip } from '../components/ChannelStrip';
import { XmasCountdown } from '../components/XmasCountdown';
import { LiveMediaStrip } from '../components/LiveMediaStrip';
import { QuickTiles } from '../components/HomeHero';


/** Theme headings as gradient pills (2026-11-08, the owner's reference): a tone per section in turn, an icon by its name. */
const SECTION_TONES = ['pink', 'fire', 'violet', 'ocean', 'lime', 'gold'] as const;
function sectionIcon(title: string): GlyphName {
  const t = title.toLowerCase();
  if (/беспл|подар|бонус|тикет/.test(t)) return 'bonus';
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
  const query = search.trim().toLowerCase();
  // Ticket cases sit in their own theme («Бесплатные») next to the paid ones.
  const bf = useBlackFriday(catalog.winter);
  const paid = catalog.cases.filter(
    (c) => (c.kind === 'paid' || c.kind === 'tickets') && (c.bonus !== 'black' || !!bf) && (!query || c.name.toLowerCase().includes(query)),
  );
  // One block per theme (admin «Темы»); cases without one go to the first theme.
  const sections = catalog.sections.length ? catalog.sections : [{ id: -1, title: 'Кейсы', sort: 0 }];
  // On a Black Friday its own theme («Чёрная пятница», the black case) goes first.
  const ordered = bf ? [...sections].sort((a, b) => Number(b.title === 'Чёрная пятница') - Number(a.title === 'Чёрная пятница')) : sections;
  const groups = ordered
    .map((s) => ({
      key: String(s.id),
      title: s.title,
      cases: paid.filter((c) => c.sectionId === s.id || (s.id === sections[0]!.id && !sections.some((x) => x.id === c.sectionId))),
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
      <WinterBanner bf={bf} snow={me.user.snow} />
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
      {/* What a regular comes back for (free case · quests · bonuses); «Старт» moved to «Бонусы» and «Зови друзей» to
          «Рефералы» on 2026-11-16 (the owner: «эти места убери и перенеси»). */}
      <QuickTiles freeCase={freeCase} />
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

        <section className="live-panel" aria-label="Дропы игроков в реальном времени">
          <span className="live-panel__badge" aria-hidden="true">
            <i /> LIVE
          </span>
          {drop?.brainrot ? (
            <TopDrop
              key={`${drop.brainrotId}-${drop.at}`}
              name={drop.brainrot.name}
              image={drop.brainrot.image}
              price={drop.brainrot.price}
              player={{ publicId: drop.playerId, name: drop.player, photo: drop.photo ?? null }}
              nick={atName(who[drop.playerId ?? ''])}
            />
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
        {/* «Рождественская обнова» countdown to 1 December (2026-11-12). */}
        <XmasCountdown />
      </div>

      <ChannelStrip />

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
            <Glyph name={sectionIcon(g.title)} size={30} /> <span>{g.title}</span>
          </h2>
          <div className="cases">
            {g.cases.map((c, i) => (
              <a
                key={c.id}
                className={cx('case-card', c.kind === 'tickets' && 'case-card--tickets', c.badge && `case-card--${c.badge}`, c.priceCycle && 'case-card--floating')}
                href={routeHref('case', c.id)}
                data-scene={caseScene(c, g.title)}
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
                <CaseTop kase={c} byId={catalog.byId} />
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

/**
 * «Топ дроп дня» (2026-11-16, v3.1 — the owner's BrainrotFarm video: «обрати внимание на топ дроп дня и анимацию… свой
 * аналог, наши цвета»): a wide plate filled with the drop's rarity colour, our crash arrow and rays behind the brainrot,
 * the price in the corner. Every 4.5 s it turns between «who» (the player) and «what» (the brainrot) — one class
 * flip, transform/opacity only; a fresh top drop lands with one flash. Paused while the app is hidden.
 */
function TopDrop({ name, image, price, player, nick }: { name: string; image: string; price: number; player: { publicId: string | null; name: string; photo: string | null }; nick: string | null }) {
  // 2026-11-17 (the owner: «топ дроп поменяй, а то копия»): our own card — the brainrot on a lit pedestal on the left,
  // «Топ дроп дня» with a crown, the name, the price and who got it on the right. Nothing flips or loops.
  return (
    <button
      type="button"
      className={cx('tdrop', `tier-${tierOf(price)}`)}
      onClick={() => openPlayer(player.publicId)}
      aria-label={`Топ дроп дня: ${name} у ${player.name}. Открыть профиль`}
    >
      <span className="tdrop__stage" aria-hidden="true">
        <img src={image} alt="" decoding="async" />
      </span>
      <span className="tdrop__body">
        <span className="tdrop__kicker">
          <Glyph name="crown" size={22} /> Топ дроп дня
        </span>
        <b className="tdrop__name">{name}</b>
        <span className="tdrop__price">
          <Coin size={16} /> {formatCoins(price)}
        </span>
        <span className="tdrop__who">
          <PlayerDot player={player} className="tdrop__dot" />
          <span>
            {player.name}
            {nick ? ` · ${nick}` : ''}
          </span>
        </span>
      </span>
    </button>
  );
}

/** «до X»: the dearest brainrot the case can really drop (2026-11-30, the owner's reference: the card says how far it goes). */
function CaseTop({ kase, byId }: { kase: { items: { brainrotId: string }[]; mystery?: boolean }; byId: Map<string, { name: string; image: string; price: number }> }) {
  if (kase.mystery) return null;
  let top: { name: string; image: string; price: number } | undefined;
  for (const it of kase.items) {
    const b = byId.get(it.brainrotId);
    if (b && (!top || b.price > top.price)) top = b;
  }
  if (!top) return null;
  return (
    <span className="case-card__top" title={top.name}>
      <img src={top.image} alt="" loading="lazy" decoding="async" />
      до {formatCoins(top.price)}
    </span>
  );
}
