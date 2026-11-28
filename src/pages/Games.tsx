import { Glyph } from '../components/Glyph';
import { ITEM_GLYPH, useGames } from '../components/SideMenu';
import { useCatalog } from '../api/queries';
import { routeHref } from '../lib/router';

/** «Игры» (2026-11-27 rework): every game on one screen, a tile each with one line on how it plays. */
export function Games() {
  const games = useGames();
  const { sky, squid } = useCatalog();
  return (
    <section className="games" aria-labelledby="games-title">
      <header className="page-head">
        <h1 id="games-title" className="page-title">Выбери режим игры</h1>
        <p className="page-lead">Ставка — твои брейнроты. Шансы на экране — настоящие.</p>
      </header>
      {(sky && sky.endsAt > Date.now()) || squid ? (
        <div className="games__live">
          {sky && sky.endsAt > Date.now() && (
            <a className="gtile gtile--live" href={routeHref('sky')}>
              <span className="gtile__ico"><Glyph name="live" size={26} /></span>
              <b>Небо Meowl</b>
              <small>Ивент идёт — лови монеты</small>
            </a>
          )}
          {squid && (
            <a className="gtile gtile--live" href={routeHref('squid')}>
              <span className="gtile__ico"><Glyph name="live" size={26} /></span>
              <b>Игра Кальмара</b>
              <small>Ивент идёт — заходи</small>
            </a>
          )}
        </div>
      ) : null}
      {/* «BC Glass» (2026-11-28): the week's leaders on top, then every game as a colourful poster (its own gradient,
          a big 3D icon that floats in once and tilts on a press). */}
      <a className="lead-banner" href={routeHref('leaders')}>
        <Glyph name="crown" size={44} />
        <span>
          <b>Лидеры недели</b>
          <small>Подними оборот — займи пьедестал</small>
        </span>
        <Glyph name="chevron" size={18} flat />
      </a>
      <div className="games__grid">
        {games.map((g, i) => (
          <a key={g.route} className={i < 2 ? 'gposter gposter--wide' : 'gposter'} data-g={g.route} href={routeHref(g.route)} style={{ ['--i' as string]: i }}>
            <span className="gposter__art" aria-hidden="true"><Glyph name={ITEM_GLYPH[g.route] ?? 'dice'} size={96} /></span>
            <span className="gposter__text">
              <b>{g.label}</b>
              <small>{g.hint}</small>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
