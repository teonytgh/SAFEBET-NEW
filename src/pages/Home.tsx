import { Coin } from '../components/Coin';
import { Icon, type IconName } from '../components/Icon';
import { brainrotImage } from '../data/brainrots';
import { cx, formatCoins, formatCountdown } from '../lib/format';
import { currentPromo } from '../lib/promo';
import { routeHref, type Route } from '../lib/router';
import { useNow } from '../lib/useNow';
import { activePromo, topDrop, useGame } from '../store/game';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';

const GAMES: { route: Route; title: string; text: string; icon: IconName; art: string; tone: string; soon?: boolean }[] = [
  { route: 'upgrader', title: 'Апгрейдер', text: 'Прокачай брейнрота до дорогого', icon: 'gauge', art: 'capitano-moby', tone: 'blue' },
  { route: 'crash', title: 'Краш', text: 'Забери до взрыва ракеты', icon: 'rocket', art: 'dragon-cannelloni', tone: 'red' },
  { route: 'dice', title: 'Колор дайс', text: 'Угадай цвет — x2 и x3', icon: 'dice', art: 'rubiko-and-kubiko', tone: 'gold' },
  { route: 'battle', title: 'Батл', text: 'Скоро', icon: 'shield', art: 'cerberus', tone: 'muted', soon: true },
];

export function Home() {
  const state = useGame();
  const now = useNow(1000);
  const promo = currentPromo(now);
  const active = activePromo(state, now);
  const used = state.usedPromoWindows.includes(promo.windowIndex);
  const drop = topDrop(state, now);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(promo.code);
      toast(`Промокод ${promo.code} скопирован`, 'success');
    } catch {
      toast(`Промокод: ${promo.code}`);
    }
  }

  return (
    <div className="home">
      {drop ? (
        <a className="topdrop" href={routeHref('upgrader')}>
          <span className="topdrop__art">
            <img src={brainrotImage(drop.brainrot.id)} alt="" />
          </span>
          <span className="topdrop__body">
            <span className="topdrop__label">
              <Icon name="trophy" size={16} /> Топ дроп за 24 часа
            </span>
            <span className="topdrop__name">{drop.brainrot.name}</span>
          </span>
          <span className="topdrop__price">
            {formatCoins(drop.brainrot.price)} <Coin size={18} />
          </span>
        </a>
      ) : (
        <a className="topdrop topdrop--empty" href={routeHref('upgrader')}>
          <span className="topdrop__art topdrop__art--empty">
            <Icon name="trophy" size={28} />
          </span>
          <span className="topdrop__body">
            <span className="topdrop__label">
              <Icon name="trophy" size={16} /> Топ дроп за 24 часа
            </span>
            <span className="topdrop__name">Пока пусто — выбей первый</span>
          </span>
          <span className="topdrop__go" aria-hidden="true">
            <Icon name="arrowRight" size={20} />
          </span>
        </a>
      )}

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
              {active && <span className="pill pill--green">Активирован</span>}
              {used && <span className="pill">Использован</span>}
            </dd>
          </div>
        </dl>

        <div className="promo__actions">
          <button type="button" className="btn btn--ghost" onClick={() => openSheet('promo')} disabled={!!active || used}>
            <Icon name="tag" size={18} /> Промокод
          </button>
          <button type="button" className="btn btn--primary" onClick={() => openSheet('deposit')}>
            <Coin size={18} /> Пополнить
          </button>
        </div>
      </section>

      <section aria-labelledby="games-title">
        <h2 id="games-title" className="section-title">
          Игры
        </h2>
        <div className="games">
          {GAMES.map((g) => (
            <a key={g.route} href={routeHref(g.route)} className={cx('game-card', `game-card--${g.tone}`)}>
              <img className="game-card__art" src={brainrotImage(g.art)} alt="" loading="lazy" />
              <span className="game-card__icon">
                <Icon name={g.icon} size={20} />
              </span>
              <span className="game-card__title">{g.title}</span>
              <span className="game-card__text">{g.text}</span>
              {g.soon && <span className="game-card__soon">скоро</span>}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
