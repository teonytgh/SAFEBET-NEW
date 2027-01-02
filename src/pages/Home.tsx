import { useQuery } from '@tanstack/react-query';
import { useRef, useState, type CSSProperties } from 'react';
import { Glyph, type GooIcon } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { ChannelStrip } from '../components/ChannelStrip';
import { CaseCard } from '../components/goo/CaseCard';
import { Footer } from '../components/goo/Footer';
import { Krash } from '../components/goo/Krash';
import { Coupon, ParkGate } from '../components/goo/ParkGate';
import { Poster } from '../components/goo/Poster';
import { SectionHead } from '../components/goo/SectionHead';
import { QuickStrip } from '../components/HomeHero';
import { LiveDrops, TopDrop } from '../components/LiveDrops';
import { LiveMediaStrip } from '../components/LiveMediaStrip';
import { ITEM_GLYPH, useGames, type Tone } from '../components/SideMenu';
import { WinterBanner } from '../components/WinterBanner';
import { api } from '../api/client';
import { useCatalog, useMe } from '../api/queries';
import { GIVEAWAY_KIND_NAMES, type GiveawayCard } from '../../shared/giveaways';
import { cx, formatCoins, formatCountdown } from '../lib/format';
import { timeLeft } from '../lib/halloween';
import { luckIcon } from '../lib/luck';
import { routeHref, type RouteName } from '../lib/router';
import { Countdown, useNow, useReached } from '../lib/useNow';
import { useBlackFriday } from '../lib/winter';
import '../styles/goo/home.css';
import '../styles/goo/home-blocks.css';

/** A stall's colour and sign by its theme's words; themes the owner adds later take the next free colour. */
const LOOKS: [RegExp, Tone, GooIcon][] = [
  [/ч[её]рн/i, 'stone', 'sell'],
  [/беспл|подар|бонус/i, 'lime', 'bonus'],
  [/тикет/i, 'sun', 'ticket'],
  [/all|олл|алл|элит|топ/i, 'red', 'bolt'],
  [/деш[её]в|эконом/i, 'mint', 'tag'],
  [/мем/i, 'pink', 'mask'],
  [/тематич/i, 'sky', 'palette'],
  [/ивент|событ/i, 'grape', 'star'],
  [/партн|медиа/i, 'red', 'friends'],
  [/лимит/i, 'grape', 'limit'],
  [/нов/i, 'lime', 'sparkle'],
  [/^кейс/i, 'orange', 'cases'],
];
const SPARE: Tone[] = ['sky', 'pink', 'orange', 'mint', 'grape'];
function lookOf(title: string, i: number): { tone: Tone; icon: GooIcon } {
  const hit = LOOKS.find(([re]) => re.test(title));
  return hit ? { tone: hit[1], icon: hit[2] } : { tone: SPARE[i % SPARE.length]!, icon: 'cases' };
}

/** The rides' order on the cable: the favourites first. */
const FIRST: RouteName[] = ['upgrader', 'machines', 'crash', 'battle'];

export function Home() {
  const me = useMe();
  const catalog = useCatalog();
  // Coarse: which posters show. The countdowns tick on their own (Countdown).
  const now = useNow(15_000);
  const [search, setSearch] = useState('');
  const [searching, setSearching] = useState(false);
  /** The theme chip: 'all' shows every theme as its own stall. */
  const [theme, setTheme] = useState('all');
  const stalls = useRef<HTMLDivElement>(null);
  const freeCase = catalog.cases.find((c) => c.kind === 'free');
  const query = search.trim().toLowerCase();
  const bf = useBlackFriday(catalog.winter);
  // Ticket cases sit in their own theme next to the paid ones.
  const paid = catalog.cases.filter(
    (c) => (c.kind === 'paid' || c.kind === 'tickets') && (c.bonus !== 'black' || !!bf) && (!query || c.name.toLowerCase().includes(query)),
  );
  // One stall per theme (admin «Темы»); cases without one go to the first theme.
  const sections = catalog.sections.length ? catalog.sections : [{ id: -1, title: 'Кейсы', sort: 0 }];
  // On a Black Friday its own theme («Чёрная пятница», the black case) goes first.
  const ordered = bf ? [...sections].sort((a, b) => Number(b.title === 'Чёрная пятница') - Number(a.title === 'Чёрная пятница')) : sections;
  const groups = ordered
    .map((s, i) => ({
      key: String(s.id),
      title: s.title,
      ...lookOf(s.title, i),
      cases: paid.filter((c) => c.sectionId === s.id || (s.id === sections[0]!.id && !sections.some((x) => x.id === c.sectionId))),
    }))
    .filter((g) => g.cases.length);
  const picked = theme === 'all' || query ? groups : groups.filter((g) => g.key === theme);
  const shown = picked.length ? picked : groups;

  const giveaways = useQuery({ queryKey: ['giveaways'], queryFn: () => api<{ active: GiveawayCard[]; finished: GiveawayCard[] }>('/api/giveaways'), staleTime: 60_000 });
  // The running giveaway closest to its results.
  const giveaway = giveaways.data?.active.find((g) => g.status === 'active' && g.endsAt > now) ?? null;
  const prize = giveaway?.prizes[0] ? catalog.byId.get(giveaway.prizes[0].brainrotId) : null;

  const luck = me.luck;
  const luckOn = !useReached(luck?.until ?? 0);
  const squidLobby = !useReached(catalog.squid?.lobbyUntil ?? 0);

  const games = useGames();
  const rank = (r: RouteName) => (FIRST.includes(r) ? FIRST.indexOf(r) : 9);
  const rides = [...games].sort((a, b) => rank(a.route) - rank(b.route));

  function pick(key: string) {
    setTheme(key);
    // The bar sticks to the header: a new choice starts from the top of the stalls, not from the middle of them.
    const el = stalls.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  }

  return (
    <div className="home2">
      <div className="home2__top">
        <ParkGate freeCase={freeCase} />
        <div className="home2__side">
          <Coupon />
          <QuickStrip />
        </div>
      </div>

      <div className="posters">
        {luck && luckOn && (
          <Poster
            kind="luck"
            tone="lime"
            kicker="Идёт сейчас"
            title={`Удача ×${luck.x}`}
            text={`Шанс окупа в кейсах и батлах ${luck.x === 2 ? 'удвоен' : `×${luck.x}`}`}
            time={<Countdown to={luck.until} format={formatCountdown} />}
            art={<img src={luckIcon(luck.x)} alt="" decoding="async" />}
          />
        )}
        {catalog.squid && (
          <Poster
            kind="squid"
            tone="pink"
            kicker="Ивент в прямом эфире"
            title="Игра Кальмара"
            text={squidLobby ? '4 испытания, призы за первые места — успей войти' : 'Игра идёт — можно посмотреть'}
            time={squidLobby ? <Countdown to={catalog.squid.lobbyUntil} format={formatCountdown} /> : undefined}
            go={squidLobby ? 'Войти' : 'Смотреть'}
            href={routeHref('squid')}
            art={<img src="/squid/watcher-red.webp" alt="" decoding="async" />}
          />
        )}
        {(catalog.arena?.open || (me.user.isAdmin && catalog.arena)) && (
          <Poster
            kind="arena"
            tone="sun"
            kicker={catalog.arena.open ? 'Остров открыт' : 'Вход закрыт — видят админы'}
            title="Остров Admin Abuse"
            text="3D-остров с ведущими: испытания, чат и автоматы"
            go="На остров"
            href={routeHref('arena')}
            art={<img src="/arena/poster.webp" alt="" decoding="async" />}
          />
        )}
        {catalog.sky && catalog.sky.endsAt > now && (
          <Poster
            kind="sky"
            tone="sky"
            kicker="Ивент в прямом эфире"
            title="Небо Meowl"
            text={`Лети и собирай монеты — до ${formatCoins(catalog.sky.max)} B, яйцо 10 B`}
            time={<Countdown to={catalog.sky.endsAt} format={formatCountdown} />}
            go="Взлететь"
            href={routeHref('sky')}
            art={<img src="/sky/meowl-face.webp" alt="" decoding="async" />}
          />
        )}
        <WinterBanner bf={bf} snow={me.user.snow} />
        {giveaway && (
          <Poster
            kind="giveaway"
            tone="mint"
            kicker={GIVEAWAY_KIND_NAMES[giveaway.kind]}
            title={giveaway.title}
            time={
              <>
                до итогов <Countdown to={giveaway.endsAt} format={timeLeft} />
              </>
            }
            href={routeHref('giveaways', String(giveaway.id))}
            art={prize ? <img src={prize.image} alt="" decoding="async" /> : <Glyph name="trophy" size={78} />}
          />
        )}
        <LiveMediaStrip />
        <ChannelStrip />
      </div>

      <nav className="cable" aria-label="Игры">
        <div className="cable__run">
          {rides.map((g) => (
            <a key={g.route} className="cabin" data-tone={g.tone} href={routeHref(g.route)} title={g.hint}>
              <span className="cabin__window">
                <Glyph name={ITEM_GLYPH[g.route] ?? 'dice'} size={62} />
              </span>
              <span className="cabin__name">{g.label}</span>
            </a>
          ))}
          <a className="cabin cabin--all" data-tone="stone" href={routeHref('games')}>
            <span className="cabin__window">
              <Glyph name="world" size={62} />
            </span>
            <span className="cabin__name">Все игры</span>
          </a>
        </div>
      </nav>

      <section className="live" aria-label="Дропы игроков в реальном времени">
        <span className="live__lamp" aria-hidden="true">
          <i /> LIVE
        </span>
        <TopDrop />
        <LiveDrops />
      </section>

      <div className="stalls" ref={stalls}>
        <div className={cx('picker', searching && 'is-search')}>
          {searching ? (
            <label className="search picker__field">
              <Glyph name="search" size={24} />
              <input type="search" autoFocus placeholder="Название кейса" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Поиск кейса" />
            </label>
          ) : (
            <div className="picker__chips" role="tablist" aria-label="Темы кейсов">
              {[{ key: 'all', title: 'Все' }, ...groups].map((g) => (
                <button key={g.key} type="button" role="tab" aria-selected={theme === g.key} className={cx('chip', theme === g.key && 'is-active')} onClick={() => pick(g.key)}>
                  {g.title}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            className="icon-btn picker__btn"
            aria-label={searching ? 'Закрыть поиск' : 'Найти кейс'}
            onClick={() => {
              setSearching(!searching);
              setSearch('');
            }}
          >
            {searching ? <Icon name="close" size={18} /> : <Glyph name="search" size={26} />}
          </button>
        </div>

        {groups.length === 0 && (
          <div className="stalls__none">
            <Krash pose="stand" mood="sad" />
            <b>Такого кейса нет</b>
            <p>Попробуй другое слово или загляни в темы</p>
          </div>
        )}
        <div className="stalls__rows">
          {shown.map((g, gi) => (
            <section
              key={g.key}
              className="stall"
              data-tone={g.tone}
              style={{ '--n': Math.min(5, Math.max(2, g.cases.length)), '--awning': `url(/goo/home/awning-${g.tone}.svg)`, containIntrinsicSize: `auto ${96 + Math.ceil(g.cases.length / 2) * 262}px` } as CSSProperties}
              aria-labelledby={`cases-${g.key}`}
            >
              <div className="stall__roof">
                <div className="stall__sign">
                  <SectionHead icon={g.icon} title={g.title} count={g.cases.length} id={`cases-${g.key}`} />
                </div>
              </div>
              <div className="stall__grid">
                {g.cases.map((c, i) => (
                  <CaseCard key={c.id} kase={c} tone={g.tone} tour={i === 0 && gi === 0 ? 'case-grid' : undefined} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
