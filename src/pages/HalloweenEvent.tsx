import { NightSky, PumpkinDefs } from '../components/HalloweenArt';
import { Icon } from '../components/Icon';
import { useMe } from '../api/queries';
import { MAX_TRICK_MULT } from '../../shared/trick';
import { timeLeft } from '../lib/halloween';
import { routeHref, type RouteName } from '../lib/router';
import { useNow } from '../lib/useNow';

/** The games of the «Хеллоуин-ивент» section. */
const EVENT_GAMES: { route: RouteName; title: string; text: string; art: string; badge: string }[] = [
  {
    route: 'halloween',
    title: 'Ночной забег',
    text: 'Шесть брейнротов бегут по кладбищу. Ставишь на одного: «Победит» или «В тройке» — коэффициенты видны до старта.',
    art: '/brainrots/headless-horseman.webp',
    badge: '6 бегунов',
  },
  {
    route: 'trick',
    title: 'Сладость или гадость',
    text: 'Строишь маршрут по домам и стучишь в двери. Чем страшнее дом, тем выше множитель — сладости до конца забирают куш.',
    art: '/brainrots/la-casa-boo.webp',
    badge: `до x${MAX_TRICK_MULT}`,
  },
];

/** «Хеллоуин-ивент»: one section for all the temporary Halloween games. */
export function HalloweenEvent() {
  const me = useMe();
  const now = useNow(1000);
  const left = me.halloween ? me.halloween.endsAt - now : 0;

  return (
    <section className="game hw-event-page" aria-labelledby="event-title">
      <PumpkinDefs />
      <h1 id="event-title" className="page-title">
        Хеллоуин-ивент
      </h1>
      <section className="pk-scene hw-hero" aria-label="Ивент">
        <NightSky />
        <div className="hw-hero__body">
          <span className="hw-hero__kicker">
            <Icon name="pumpkin" size={14} /> Только до конца Хэллоуина
          </span>
          <p className="hw-hero__title">Страшно выгодная ночь</p>
          <p className="hw-hero__time">{left > 0 ? <>до конца <b>{timeLeft(left)}</b></> : 'ивент завершён'}</p>
        </div>
        <img className="hw-hero__art" src="/brainrots/spooky-and-pumpky.webp" alt="" />
      </section>

      {left > 0 ? (
        <div className="hw-games">
          {EVENT_GAMES.map((g) => (
            <a key={g.route} className="hw-game" href={routeHref(g.route)}>
              <img className="hw-game__art" src={g.art} alt="" loading="lazy" />
              <span className="hw-game__badge">{g.badge}</span>
              <span className="hw-game__title">{g.title}</span>
              <span className="hw-game__text">{g.text}</span>
              <span className="btn btn--primary btn--sm hw-game__go">
                Играть <Icon name="chevronRight" size={16} />
              </span>
            </a>
          ))}
        </div>
      ) : (
        <p className="hint">Хэллоуин-ивент завершён — спасибо, что играли!</p>
      )}

      <ul className="hw-rules">
        <li>
          <Icon name="clock" size={16} /> Игры временные: исчезнут, когда закончится таймер.
        </li>
        <li>
          <Icon name="gift" size={16} /> Ставка — только брейнроты. Выигрыш — брейнрот и сдача монетами.
        </li>
        <li>
          <Icon name="shield" size={16} /> Честно: хэш ключа каждой игры виден заранее, после игры ключ раскрывается.
        </li>
      </ul>
    </section>
  );
}
