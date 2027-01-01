import { Glyph } from '../components/Glyph';
import { useGames, type Tone } from '../components/SideMenu';
import { Krash } from '../components/goo/Krash';
import { useHat } from '../components/goo/hat';
import { useCatalog } from '../api/queries';
import { routeHref, type RouteName } from '../lib/router';
import { useLayout } from '../store/layout';
import '../styles/goo/games.css';

interface Stop {
  route: RouteName;
  label: string;
  hint: string;
  tone: Tone;
  /** The picture in public/goo/games1; a game without one gets its icon on a lawn. */
  art: string | null;
  w: number;
  h: number;
}

/** What each attraction looks like on the map: [art width, its line on the sign (the menu's hint is longer)]. */
const LOOK: Partial<Record<RouteName, [number, string]>> = {
  upgrader: [184, 'Подними брейнрота в цене'],
  crash: [172, 'Забери до взрыва ракеты'],
  machines: [152, 'Вытяни свою капсулу'],
  mines: [162, 'Обойди все мины'],
  battle: [162, 'Кейс на кейс: кто кого'],
  dice: [152, 'Угадай цвет — ×2 или ×3'],
  button: [150, 'Жми и поднимай множитель'],
  bottle: [152, 'Крути — куда укажет'],
  fuse: [152, 'Сплавь трёх в одного'],
  home: [152, 'Сундуки с брейнротами'],
};
const SIGN_H = 46;

/**
 * «Игры» = the park's map (2027-01, «Goo Park»): a path winds past every attraction, each drawn for its game and tapped as a
 * whole. The stops go into two columns (four on a PC), each new one into the shorter column, so any number of games lies
 * down by itself and the path is computed from where they stand.
 */
export function Games() {
  const games = useGames();
  const { sky, squid } = useCatalog();
  const pc = useLayout().mode === 'pc';
  const hat = useHat();
  const stops: Stop[] = [
    ...games.map((g) => stop(g.route, g.label, g.tone, g.hint, pc)),
    stop('home', 'Кейсы', 'orange', 'Открывай сундуки с брейнротами', pc),
  ];
  const podium: Stop = { route: 'leaders', label: 'Лидеры недели', hint: 'Чей оборот больше', tone: 'sun', art: 'podium', w: pc ? 190 : 152, h: pc ? 124 : 99 };
  stops.splice(1, 0, podium);
  const map = layOut(stops, pc ? 4 : 2, pc ? 26 : 12);
  const skyLive = !!sky && sky.endsAt > Date.now();

  return (
    <section className="pm" aria-labelledby="games-title">
      <header className="pm-head">
        <div>
          <h1 id="games-title" className="page-title">Карта парка</h1>
          <p>Ставка — твои брейнроты. Шансы на экране — настоящие.</p>
        </div>
        <Krash pose="stand" mood="idle" hat={hat} className="pm-head__krash" />
      </header>
      {(skyLive || squid) && (
        <div className="pm-live">
          {skyLive && <LiveFlag route="sky" title="Небо Meowl" text="Ивент идёт — лови монеты" />}
          {squid && <LiveFlag route="squid" title="Игра Кальмара" text="Ивент идёт — заходи" />}
        </div>
      )}
      <div className="pm-map" style={{ height: map.height }}>
        <Ground height={map.height} path={map.path} />
        {map.decor.map((d, i) => (
          <img key={i} className="pm-decor" src={`/goo/games1/${d.art}.svg`} alt="" width={d.w} height={Math.round(d.w * d.r)} loading="lazy" decoding="async" style={{ left: `${d.x}%`, top: d.y }} />
        ))}
        <ul className="pm-stops">
          {map.at.map(({ s, x, y }, i) => (
            <li key={s.route} style={{ left: `${x}%`, top: y, ['--d' as string]: `${Math.min(i, 9) * 0.035}s` }}>
              <a className="pm-stop" data-tone={s.tone} href={routeHref(s.route)} style={{ width: s.w }}>
                {s.art ? (
                  <img className="pm-stop__art" src={`/goo/games1/${s.art}.svg`} alt="" width={s.w} height={s.h} decoding="async" draggable={false} />
                ) : (
                  <span className="pm-stop__art pm-stop__art--icon" style={{ height: s.h }}><Glyph name="star" size={84} /></span>
                )}
                <span className="pm-sign">
                  <b>{s.label}</b>
                  <small>{s.hint}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function stop(route: RouteName, label: string, tone: Tone, hint: string, pc: boolean): Stop {
  const look = LOOK[route];
  const w = Math.round((look?.[0] ?? 150) * (pc ? 1.2 : 1));
  return { route, label, tone, hint: look?.[1] ?? hint, art: look ? route : null, w, h: Math.round((w * 236) / 240) };
}

function LiveFlag({ route, title, text }: { route: RouteName; title: string; text: string }) {
  return (
    <a className="pm-live__flag" href={routeHref(route)}>
      <Glyph name="live" size={34} />
      <span>
        <b>{title}</b>
        <small>{text}</small>
      </span>
      <Glyph name="chevron" size={16} />
    </a>
  );
}

interface Decor { art: string; x: number; y: number; w: number; r: number }

/** Masonry: every stop into the shortest column; then the path through the stops from top to bottom, and trees in the gaps. */
function layOut(stops: Stop[], cols: number, gap: number) {
  const tall = Array.from({ length: cols }, (_, i) => (cols > 2 ? [26, 70, 8, 56][i % 4]! : 10));
  const step = 100 / cols;
  const at = stops.map((s) => {
    const col = tall.indexOf(Math.min(...tall));
    const y = tall[col]!;
    tall[col] = y + s.h + SIGN_H - 14 + gap;
    return { s, col, x: step * (col + 0.5), y };
  });
  const height = Math.max(...tall) + 6;
  const doors = at.map((a) => ({ x: a.x, y: a.y + a.s.h - 10 })).sort((a, b) => a.y - b.y);
  let path = `M${cols > 2 ? 2 : 50} ${-20}`;
  let prev = { x: cols > 2 ? 2 : 50, y: -20 };
  for (const d of doors) {
    const k = Math.max(46, (d.y - prev.y) * 0.75);
    path += ` C${prev.x} ${prev.y + k} ${d.x} ${d.y - k} ${d.x} ${d.y}`;
    prev = d;
  }
  const KIND: [string, number, number][] = [['pine', 42, 1.375], ['lamp', 26, 2.6], ['tree', 46, 1.156], ['bush', 42, 0.548], ['pine', 34, 1.375], ['bush', 34, 0.548]];
  const decor: Decor[] = at.map((a, i) => {
    const [art, w, r] = KIND[i % KIND.length]!;
    // Next to the stop's outer edge, or in the middle of the map between two columns.
    const x = i % 2 ? (a.col < cols / 2 ? 5.5 : 94.5) : step * (a.col < cols / 2 ? a.col + 0.99 : a.col + 0.01);
    return { art, w, r, x, y: a.y + a.s.h * (i % 2 ? 0.18 : 0.42) };
  });
  return { at, height, path, decor };
}

/** The park's floor: terraces with an ink rim, and the sand path with its dashes. Stretched sideways, strokes stay as drawn. */
function Ground({ height, path }: { height: number; path: string }) {
  // Drawn past the map's end: the floor goes on under the bottom bar (the wrapper cuts it).
  const full = height + 200;
  const bands = Math.ceil(full / 210);
  return (
    <div className="pm-ground" aria-hidden="true">
    <svg viewBox={`0 0 100 ${full}`} style={{ height: full }} preserveAspectRatio="none">
      {Array.from({ length: bands }, (_, i) => {
        const y = i * 210 + 16;
        const a = i % 2 ? 26 : -22;
        return <path key={i} className={i % 2 ? 'is-b' : 'is-a'} d={`M-2 ${y} C18 ${y - a} 34 ${y - a} 52 ${y} S86 ${y + a} 102 ${y - 6} V${full + 10} H-2 Z`} vectorEffect="non-scaling-stroke" />;
      })}
      <g fill="none" strokeLinecap="round">
        <path className="pm-path pm-path--ink" d={path} vectorEffect="non-scaling-stroke" />
        <path className="pm-path pm-path--sand" d={path} vectorEffect="non-scaling-stroke" />
        <path className="pm-path pm-path--dash" d={path} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
    </div>
  );
}
