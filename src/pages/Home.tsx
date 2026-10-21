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
const GAMES: { route: RouteName; title: string; text: string; icon: IconName; art: string; tone: string; soon?: boolean; event?: boolean; tacos?: boolean; fresh?: boolean }[] = [
  { route: 'event', title: 'Хеллоуин-ивент', text: 'Ночной забег и «Сладость или гадость»', icon: 'pumpkin', art: '/brainrots/la-casa-boo.webp', tone: 'pumpkin', event: true },
  { route: 'tacos', title: 'Raining Tacos', text: 'Тако-дискотека — лови монеты из облаков', icon: 'bolt', art: '/brainrots/rubiko-and-kubiko.webp', tone: 'gold', tacos: true },
  { route: 'fuse', title: 'Haunted Fuse', text: '3–4 брейнрота → один случайный', icon: 'fuse', art: '/fuse/card.webp', tone: 'pumpkin', fresh: true },
  { route: 'upgrader', title: 'Апгрейдер', text: 'Прокачай брейнрота до дорогого', icon: 'gauge', art: '/brainrots/capitano-moby.webp', tone: 'blue' },
  { route: 'crash', title: 'Краш', text: 'Забери до взрыва ракеты', icon: 'rocket', art: '/brainrots/dragon-cannelloni.webp', tone: 'red' },
  { route: 'dice', title: 'Колор дайс', text: 'Угадай цвет — x2 и x3', icon: 'dice', art: '/brainrots/rubiko-and-kubiko.webp', tone: 'gold' },
  { route: 'battle', title: 'Батлы', text: 'Кейс против кейса — дороже дроп забирает всё', icon: 'shield', art: '/brainrots/cerberus.webp', tone: 'blue' },
];

export function Home() {
  const me = useMe();
  const catalog = useCatalog();
  const now = useNow(1000);
  const [search, setSearch] = useState('');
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

      <section className="promo" aria-labelledby="promo-title">
        <span className="badge">Авто-промокод</span>
        <h1 id="promo-title" className="promo__title">
          Новый бонус к депозиту <span>каждые 2 часа</span>
        </h1>

        <dl className="promo__stats">
          <div className="promo__stat">
            <dt>Осталось</dt>
            <dd className="promo__timer">
              <time dateTime={new Date(promo.endsAt).toISOString()}>{formatCountdown(promo.endsAt - now)}</time>
            </dd>
          </div>
          <div className="promo__stat">
            <dt>Бонус</dt>
            <dd className="promo__bonus">+{promo.percent}%</dd>
          </div>
          <div className="promo__stat promo__stat--wide">
            <dt>Промокод</dt>
            <dd className="promo__code-row">
              <button type="button" className="promo__code" onClick={copyCode} aria-label={`Скопировать промокод ${promo.code}`}>
                {promo.code}
                <Icon name="copy" size={18} />
              </button>
              {promo.bonus?.status === 'active' && <span className="pill pill--green">Активирован</span>}
              {promo.bonus?.status === 'used' && <span className="pill">Использован</span>}
            </dd>
          </div>
        </dl>

        <div className="promo__actions">
          <button type="button" className="btn btn--primary" onClick={() => openSheet('deposit')}>
            <Coin size={18} /> Пополнить
          </button>
        </div>
      </section>

      {freeCase && (
        <a className={cx('free-banner', freeReady && 'is-ready')} href={routeHref('case', freeCase.id)}>
          <CaseArt kase={freeCase} className="free-banner__art" />
          <span className="free-banner__body">
            <span className="free-banner__label">Бесплатно</span>
            <span className="free-banner__name">{freeCase.name} кейс</span>
            <span className="free-banner__time">{freeReady ? 'Доступен — открывай!' : `Следующий через ${formatCountdown(freeAt - now)}`}</span>
          </span>
          <Icon name="chevronRight" />
        </a>
      )}

      <label className="search home__search">
        <Icon name="sparkle" size={18} />
        <input type="search" placeholder="Поиск кейса" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Поиск кейса" />
      </label>
      {groups.length === 0 && <p className="hint">Ничего не нашли</p>}
      {groups.map((g) => (
        <section key={g.key} className="home__cases" aria-labelledby={`cases-${g.key}`}>
          <h2 id={`cases-${g.key}`} className="section-title section-title--center">
            {g.title}
          </h2>
          <div className="cases">
            {g.cases.map((c, i) => (
              <a key={c.id} className="case-card" href={routeHref('case', c.id)} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                {(me.caseKeys[c.id] ?? 0) > 0 && <span className="case-card__gift">🎁 ×{me.caseKeys[c.id]}</span>}
                <CaseArt kase={c} className="case-card__art" lazy />
                <span className="case-card__name">{c.name}</span>
                <span className="case-card__foot">
                  <span>{c.items.length} предм.</span>
                  <span className="case-card__price">
                    {formatCoins(c.price)} <Coin size={16} />
                  </span>
                </span>
              </a>
            ))}
          </div>
        </section>
      ))}

      <section className="home__games" aria-labelledby="games-title">
        <h2 id="games-title" className="section-title">
          Игры
        </h2>
        <div className="games">
          {GAMES.filter((g) => (!g.event || (me.halloween && me.halloween.endsAt > now)) && (!g.tacos || (me.tacos && me.tacos.endsAt > now))).map((g) => (
            <a key={g.route} href={routeHref(g.route)} className={cx('game-card', `game-card--${g.tone}`)}>
              <img className="game-card__art" src={g.art} alt="" loading="lazy" />
              <span className="game-card__icon">
                <Icon name={g.icon} size={20} />
              </span>
              <span className="game-card__title">{g.title}</span>
              <span className="game-card__text">{g.text}</span>
              {g.soon && <span className="game-card__soon">скоро</span>}
              {g.event && me.halloween && <span className="game-card__new">ещё {Math.max(1, Math.ceil((me.halloween.endsAt - now) / 86_400_000))} д</span>}
              {g.tacos && me.tacos && <span className="game-card__new">🌮 ивент</span>}
              {g.fresh && <span className="game-card__new">new</span>}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
