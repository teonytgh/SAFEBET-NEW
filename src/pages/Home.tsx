import { useState } from 'react';
import { CaseArt } from '../components/CaseArt';
import { Coin } from '../components/Coin';
import { NightSky } from '../components/HalloweenArt';
import { Icon, type IconName } from '../components/Icon';
import { useCatalog, useMe } from '../api/queries';
import { FREE_CASE_COOLDOWN_MS } from '../../shared/types';
import { cx, formatCoins, formatCountdown } from '../lib/format';
import { routeHref, type RouteName } from '../lib/router';
import { timeLeft } from '../lib/halloween';
import { useNow } from '../lib/useNow';
import { toast } from '../store/toast';
import { openPlayer, openSheet } from '../store/ui';
import { LiveDrops, PlayerDot } from '../components/LiveDrops';
import { tierOf } from '../lib/tier';

/** `event`: the Halloween event card; `tacos`: the Raining Tacos party — each shown only while it runs. */
const GAMES: { route: RouteName; title: string; short: string; text: string; icon: IconName; art: string; tone: string; soon?: boolean; event?: boolean; tacos?: boolean; fresh?: boolean }[] = [
  { route: 'event', title: 'Хеллоуин-ивент', short: 'Ивент', text: 'Ночной забег и «Сладость или гадость»', icon: 'pumpkin', art: '/brainrots/la-casa-boo.webp', tone: 'pumpkin', event: true },
  { route: 'tacos', title: 'Raining Tacos', short: 'Тако', text: 'Тако-дискотека — лови монеты из облаков', icon: 'bolt', art: '/brainrots/rubiko-and-kubiko.webp', tone: 'gold', tacos: true },
  { route: 'fuse', title: 'Haunted Fuse', short: 'Fuse', text: '3–4 брейнрота → один случайный', icon: 'fuse', art: '/fuse/card.webp', tone: 'pumpkin', fresh: true },
  { route: 'upgrader', title: 'Апгрейдер', short: 'Апгрейд', text: 'Прокачай брейнрота до дорогого', icon: 'gauge', art: '/brainrots/capitano-moby.webp', tone: 'blue' },
  { route: 'crash', title: 'Краш', short: 'Краш', text: 'Забери до взрыва ракеты', icon: 'rocket', art: '/brainrots/dragon-cannelloni.webp', tone: 'red' },
  { route: 'dice', title: 'Колор дайс', short: 'Дайсы', text: 'Угадай цвет — x2 и x3', icon: 'dice', art: '/brainrots/rubiko-and-kubiko.webp', tone: 'gold' },
  { route: 'battle', title: 'Батлы', short: 'Батлы', text: 'Кейс против кейса — дороже дроп забирает всё', icon: 'shield', art: '/brainrots/cerberus.webp', tone: 'blue' },
];

export function Home() {
  const me = useMe();
  const catalog = useCatalog();
  const now = useNow(1000);
  const [search, setSearch] = useState('');
  /** The theme chip: 'all' shows every theme as its own block. */
  const [theme, setTheme] = useState('all');
  const promo = me.promo;
  const drop = catalog.topDrop ? { ...catalog.topDrop, brainrot: catalog.byId.get(catalog.topDrop.brainrotId) } : null;
  const freeCase = catalog.cases.find((c) => c.kind === 'free');
  const freeAt = me.user.freeCaseAt ? me.user.freeCaseAt + FREE_CASE_COOLDOWN_MS : 0;
  const freeReady = freeAt <= now;
  const query = search.trim().toLowerCase();
  const paid = catalog.cases.filter((c) => c.kind === 'paid' && (!query || c.name.toLowerCase().includes(query)));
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
  const games = GAMES.filter((g) => (!g.event || (me.halloween && me.halloween.endsAt > now)) && (!g.tacos || (me.tacos && me.tacos.endsAt > now)));

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(promo.code);
      toast(`Промокод ${promo.code} скопирован`, 'success');
    } catch {
      toast(`Промокод: ${promo.code}`);
    }
  }

  const luckLeft = me.luckUntil ? me.luckUntil - now : 0;
  const halloweenLeft = me.halloween ? me.halloween.endsAt - now : 0;

  return (
    <div className="home">
      {halloweenLeft > 0 && (
        <section className="pk-scene hw-hero" aria-labelledby="hw-hero-title">
          <NightSky />
          <div className="hw-hero__body">
            <span className="hw-hero__kicker">
              <Icon name="pumpkin" size={14} /> Хэллоуин на BrainrotCrash
            </span>
            <h2 id="hw-hero-title" className="hw-hero__title">
              Страшно выгодная ночь
            </h2>
            <p className="hw-hero__time">
              до конца <b>{timeLeft(halloweenLeft)}</b>
            </p>
            <div className="hw-hero__actions">
              <a className="btn btn--primary btn--sm" href={routeHref('event')}>
                Открыть ивент <Icon name="chevronRight" size={16} />
              </a>
            </div>
          </div>
          <img className="hw-hero__art" src="/brainrots/spooky-and-pumpky.webp" alt="" />
        </section>
      )}
      {luckLeft > 0 && (
        <div className="luck-banner" role="status">
          <img src="/luck-clover.webp" alt="" />
          <span>
            <span className="luck-banner__title">x2 УДАЧА</span>
            <span className="luck-banner__text">Шанс окупа в кейсах и батлах удвоен</span>
          </span>
          <span className="luck-banner__time">{formatCountdown(luckLeft)}</span>
        </div>
      )}
      <div className="home__top">
        {freeCase && (
          <a className={cx('free-hero', freeReady && 'is-ready')} href={routeHref('case', freeCase.id)}>
            <CaseArt kase={freeCase} className="free-hero__art" />
            <span className="free-hero__body">
              <span className="free-hero__label">
                <Icon name="gift" size={14} /> Бесплатный кейс
              </span>
              <span className="free-hero__title">{freeReady ? 'Готов — забирай!' : 'Следующий через'}</span>
              {!freeReady && <span className="free-hero__time">{formatCountdown(freeAt - now)}</span>}
              <span className="free-hero__cta">
                {freeReady ? 'Открыть' : 'Что внутри'} <Icon name="arrowRight" size={16} />
              </span>
            </span>
          </a>
        )}

        <section className="promo-strip" aria-labelledby="promo-title">
          <span className="promo-strip__bonus">+{promo.percent}%</span>
          <span className="promo-strip__body">
            <span id="promo-title" className="promo-strip__title">
              к пополнению по коду
            </span>
            <span className="promo-strip__row">
              <button type="button" className="promo-strip__code" onClick={copyCode} aria-label={`Скопировать промокод ${promo.code}`}>
                {promo.code}
                <Icon name="copy" size={14} />
              </button>
              <time className="promo-strip__time" dateTime={new Date(promo.endsAt).toISOString()} aria-label="До смены кода">
                <Icon name="clock" size={13} /> {formatCountdown(promo.endsAt - now)}
              </time>
              {promo.bonus?.status === 'active' && <span className="pill pill--green">Активирован</span>}
              {promo.bonus?.status === 'used' && <span className="pill">Использован</span>}
            </span>
          </span>
          <button type="button" className="btn btn--primary btn--sm promo-strip__go" onClick={() => openSheet('deposit')}>
            <Icon name="plus" size={16} /> Пополнить
          </button>
        </section>

        <nav className="quick-games" aria-label="Игры">
          {games.map((g) => (
            <a key={g.route} href={routeHref(g.route)} className={cx('quick-game', `quick-game--${g.tone}`)} title={g.text}>
              <span className="quick-game__art">
                <img src={g.art} alt="" loading="lazy" />
                <span className="quick-game__icon">
                  <Icon name={g.icon} size={14} />
                </span>
              </span>
              <span className="quick-game__title">{g.short}</span>
              {g.event && me.halloween && <span className="quick-game__flag">{Math.max(1, Math.ceil((me.halloween.endsAt - now) / 86_400_000))} д</span>}
              {g.tacos && me.tacos && <span className="quick-game__flag">ивент</span>}
              {g.fresh && <span className="quick-game__flag">new</span>}
            </a>
          ))}
        </nav>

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
                    <span>{drop.player}</span>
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
      </div>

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
      {shown.map((g) => (
        <section key={g.key} className="home__cases" aria-labelledby={`cases-${g.key}`}>
          <h2 id={`cases-${g.key}`} className="section-title">
            {g.title}
          </h2>
          <div className="cases">
            {g.cases.map((c, i) => (
              <a key={c.id} className="case-card" href={routeHref('case', c.id)} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                {(me.caseKeys[c.id] ?? 0) > 0 && <span className="case-card__gift">🎁 ×{me.caseKeys[c.id]}</span>}
                <span className="case-card__count">{c.items.length} предм.</span>
                <span className="case-card__stage">
                  <CaseArt kase={c} className="case-card__art" lazy />
                </span>
                <span className="case-card__name">{c.name}</span>
                <span className="case-card__price">
                  <Coin size={16} /> {formatCoins(c.price)}
                </span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
