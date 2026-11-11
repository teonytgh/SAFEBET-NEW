import { PLACES, PLACE_BY_ROUTE } from '../lib/places';
import { routeHref, type RouteName } from '../lib/router';
import { Glyph } from './Glyph';

/** The strip on top of a game's page: which place of the city you are in. */
export function PlaceHeader({ route }: { route: RouteName }) {
  const p = PLACE_BY_ROUTE.get(route);
  if (!p) return null;
  return (
    <div className="place">
      <img className="place__art" src={p.art} alt="" width={64} height={64} decoding="async" />
      <span className="place__text">
        <small>Брейнрот-Сити</small>
        <b>{p.place}</b>
      </span>
      <span className="place__game">{p.game}</span>
    </div>
  );
}

/** Home: the city's districts — every game as a place you walk into. */
export function CityMap() {
  return (
    <section className="city" aria-labelledby="city-title">
      <h2 id="city-title" className="city__title">
        <span className="city__mark">
          <Glyph name="flame" size={18} />
        </span>
        Брейнрот-Сити
        <small>{PLACES.length} мест</small>
      </h2>
      <div className="city__grid">
        {PLACES.map((p) => (
          <a key={p.route} className="district" href={routeHref(p.route)}>
            <img className="district__art" src={p.art} alt="" width={220} height={220} loading="lazy" decoding="async" />
            <span className="district__text">
              <small>{p.place}</small>
              <b>{p.game}</b>
              <i>{p.hint}</i>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
