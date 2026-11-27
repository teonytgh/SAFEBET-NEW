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
        <h1 id="games-title" className="page-title">Игры</h1>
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
      <div className="games__grid">
        {games.map((g) => (
          <a key={g.route} className="gtile" data-g={g.route} href={routeHref(g.route)}>
            <span className="gtile__ico"><Glyph name={ITEM_GLYPH[g.route] ?? 'dice'} size={26} /></span>
            <b>{g.label}</b>
            <small>{g.hint}</small>
          </a>
        ))}
      </div>
    </section>
  );
}
