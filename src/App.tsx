import { openSheet, useUi } from './store/ui';
import { useQuery } from '@tanstack/react-query';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import { BottomNav } from './components/BottomNav';
import { ShoutOverlay } from './components/ShoutOverlay';
import { RitualFx } from './components/ritual/RitualFx';
import { WhatsNew } from './components/WhatsNew';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { BannedScreen, ErrorScreen, MaintenanceScreen, SplashScreen, TelegramOnlyScreen } from './components/GateScreen';
import { Header } from './components/Header';
import { PromoSheet } from './components/PromoSheet';
import { NAV, SideMenu, Sidebar } from './components/SideMenu';
import { Toaster } from './components/Toaster';
import { EventsHud, SnapOverlay } from './components/Events';
import { ConsentScreen } from './components/Consent';
import { PinGate } from './components/PinGate';
import { TacosRain } from './components/TacosRain';
import { SquidInvite } from './components/SquidInvite';
import { WithdrawSheet, WithdrawalWatcher } from './components/WithdrawSheet';
import { ApiError, useGate } from './api/client';
import { catalogQuery, meQuery, queryClient, useCatalog, useMe } from './api/queries';
import { TestStrip } from './components/TestStrip';
import { useLiveUpdates } from './lib/live';
import { useBlackFriday } from './lib/winter';
import { SNOW_EVENT, WINTER_LOOK_UNTIL, snowOnDevice, winterThemeOn } from './lib/season';
import { navigate, useRoute, type RouteState } from './lib/router';
import { bindBackButton, getInitData, takePendingSheet } from './lib/telegram';
import { useLayout } from './store/layout';
import { closeGame, island, useIsland } from './store/island';
import { ARENA_MODES } from '../shared/arena';
import { CasePage } from './pages/CasePage';
import { Dice } from './pages/Dice';
import { bgMusic } from './lib/bgMusic';
import { Home } from './pages/Home';
import { Profile } from './pages/Profile';
import { Upgrader } from './pages/Upgrader';

/**
 * Speed: the bottom bar's pages (and a case) come with the app; every other page is its own chunk, so the first
 * download is smaller — and all of them are fetched as soon as the app is idle, so opening one is still instant.
 */
const LOADERS = {
  admin: () => import('./pages/admin/Admin'),
  battles: () => import('./pages/Battles'),
  bonuses: () => import('./pages/Bonuses'),
  faq: () => import('./pages/Faq'),
  referrals: () => import('./pages/Referrals'),
  media: () => import('./pages/Media'),
  crash: () => import('./pages/Crash'),
  mines: () => import('./pages/Mines'),
  button: () => import('./pages/ButtonGame'),
  bottle: () => import('./pages/Bottle'),
  machines: () => import('./pages/Machines'),
  ritual: () => import('./pages/Ritual'),
  trial: () => import('./pages/Trial'),
  sky: () => import('./pages/Sky'),
  squid: () => import('./pages/Squid'),
  arena: () => import('./pages/Arena'),
  island: () => import('./components/Island'),
  giveaways: () => import('./pages/Giveaways'),
  fuse: () => import('./pages/Fuse'),
  quests: () => import('./pages/Quests'),
  mail: () => import('./pages/Mail'),
  pass: () => import('./pages/Pass'),
  ranks: () => import('./pages/Ranks'),
  legal: () => import('./pages/Legal'),
  winter: () => import('./pages/Winter'),
  // Sheets (2026-11-15, speed): loaded on first open and prefetched when idle, not in the first bundle.
  deposit: () => import('./components/DepositSheet'),
  settings: () => import('./components/SettingsSheet'),
  player: () => import('./components/PlayerSheet'),
};
const Games = lazy(() => import('./pages/Games').then((m) => ({ default: m.Games })));
const Leaders = lazy(() => import('./pages/Leaders').then((m) => ({ default: m.Leaders })));
const Winter = lazy(() => LOADERS.winter().then((m) => ({ default: m.Winter })));
const Admin = lazy(() => LOADERS.admin().then((m) => ({ default: m.Admin })));
const Battles = lazy(() => LOADERS.battles().then((m) => ({ default: m.Battles })));
const Bonuses = lazy(() => LOADERS.bonuses().then((m) => ({ default: m.Bonuses })));
const Faq = lazy(() => LOADERS.faq().then((m) => ({ default: m.Faq })));
const Referrals = lazy(() => LOADERS.referrals().then((m) => ({ default: m.Referrals })));
const Media = lazy(() => LOADERS.media().then((m) => ({ default: m.Media })));
/** The Meowl tour: only new players (and replays from Настройки) load it. */
const Crash = lazy(() => LOADERS.crash().then((m) => ({ default: m.Crash })));
const Mines = lazy(() => LOADERS.mines().then((m) => ({ default: m.Mines })));
const ButtonGame = lazy(() => LOADERS.button().then((m) => ({ default: m.ButtonGame })));
const Bottle = lazy(() => LOADERS.bottle().then((m) => ({ default: m.Bottle })));
const Machines = lazy(() => LOADERS.machines().then((m) => ({ default: m.Machines })));
const Ritual = lazy(() => LOADERS.ritual().then((m) => ({ default: m.Ritual })));
const Trial = lazy(() => LOADERS.trial().then((m) => ({ default: m.Trial })));
const Sky = lazy(() => LOADERS.sky().then((m) => ({ default: m.Sky })));
const Squid = lazy(() => LOADERS.squid().then((m) => ({ default: m.Squid })));
const Arena = lazy(() => LOADERS.arena().then((m) => ({ default: m.Arena })));
const Island = lazy(() => LOADERS.island().then((m) => ({ default: m.Island })));
const Giveaways = lazy(() => LOADERS.giveaways().then((m) => ({ default: m.Giveaways })));
const Fuse = lazy(() => LOADERS.fuse().then((m) => ({ default: m.Fuse })));
const Quests = lazy(() => LOADERS.quests().then((m) => ({ default: m.Quests })));
const Mail = lazy(() => LOADERS.mail().then((m) => ({ default: m.Mail })));
const Pass = lazy(() => LOADERS.pass().then((m) => ({ default: m.Pass })));
const Ranks = lazy(() => LOADERS.ranks().then((m) => ({ default: m.Ranks })));
const DepositSheet = lazy(() => LOADERS.deposit().then((m) => ({ default: m.DepositSheet })));
const SettingsSheet = lazy(() => LOADERS.settings().then((m) => ({ default: m.SettingsSheet })));
const FairSheet = lazy(() => LOADERS.settings().then((m) => ({ default: m.FairSheet })));
const PlayerSheet = lazy(() => LOADERS.player().then((m) => ({ default: m.PlayerSheet })));

/** Mounts a lazy sheet the first time it is wanted and keeps it (its close animation and state stay as before). */
function Later({ when, children }: { when: boolean; children: React.ReactNode }) {
  const [on, setOn] = useState(when);
  useEffect(() => {
    if (when) setOn(true);
  }, [when]);
  return on ? <Suspense fallback={null}>{children}</Suspense> : null;
}

const Legal = lazy(() => LOADERS.legal().then((m) => ({ default: m.Legal })));

function prefetchPages() {
  const all = () => Object.values(LOADERS).forEach((load) => void load().catch(() => {}));
  const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
  if (idle) idle(all, { timeout: 3000 });
  else setTimeout(all, 1500);
}

function Page({ route }: { route: RouteState }) {
  const me = useMe();
  switch (route.name) {
    case 'games':
      return <Games />;
    case 'leaders':
      return <Leaders />;
    case 'winter':
      return <Winter />;
    case 'home':
      return <Home />;
    case 'upgrader':
      return <Upgrader />;
    case 'dice':
      return <Dice />;
    case 'crash':
      return <Crash />;
    case 'fuse':
      return <Fuse />;
    case 'mines':
      return <Mines />;
    case 'button':
      return <ButtonGame />;
    case 'bottle':
      return <Bottle />;
    case 'machines':
      return <Machines />;
    case 'ritual':
      return <Ritual />;
    case 'trial':
      return route.param ? <Trial id={route.param} /> : <Ritual />;
    case 'sky':
      return <Sky />;
    case 'squid':
      return <Squid />;
    case 'arena':
      return <Arena />;
    case 'tacos':
      // Raining Tacos has no page any more: it rains over every page while it runs. Old links land home.
      return <Home />;
    case 'profile':
      return <Profile />;
    case 'case':
      return route.param ? <CasePage id={route.param} /> : <Home />;
    case 'admin':
      return me.user.isAdmin ? (
        <PinGate needed>
          <Admin section={route.param} />
        </PinGate>
      ) : (
        <Home />
      );
    case 'battle':
      return <Battles key={route.param ?? 'lobby'} id={route.param} />;
    case 'quests':
      return <Quests />;
    case 'mail':
      return <Mail />;
    case 'pass':
      return <Pass />;
    case 'ranks':
      return <Ranks />;
    case 'terms':
    case 'rules':
    case 'privacy':
      return <Legal which={route.name} />;
    case 'giveaways':
      return <Giveaways key={route.param ?? 'list'} id={route.param} />;
    case 'bonuses':
      return <Bonuses />;
    case 'referrals':
      return <Referrals />;
    case 'media':
      return (
        <PinGate needed>
          <Media />
        </PinGate>
      );
    case 'faq':
      return <Faq />;
  }
}

function backTarget(route: RouteState): (() => void) | null {
  // A game opened from the island: a case leads back to the cases, everything else to the island.
  const game = island.get().game;
  if (game) return route.name === 'case' && game === 'cases' ? () => navigate(ARENA_MODES.cases.route) : closeGame;
  if (route.name === 'home') return null;
  if (route.name === 'admin' && route.param) return () => navigate('admin');
  if (route.name === 'battle' && route.param) return () => navigate('battle');
  if (route.name === 'giveaways' && route.param) return () => navigate('giveaways');
  if (route.name === 'referrals') return () => navigate('bonuses');
  return () => navigate('home');
}

function Shell() {
  const route = useRoute();
  const { mode } = useLayout();
  const ui = useUi();
  // «Admin Abuse»: the 3D island under (or instead of) the page.
  const { inside, game: islandGame } = useIsland();

  useEffect(prefetchPages, []);
  // Background music is back (2026-11-08, the owner): the first CC0 playlist, its own switch in Настройки.
  useEffect(() => bgMusic.start(), []);
  // PC: digits 1–9 open the menu's sections in order (1 — home, 2 — upgrader…), 0 — the profile; never while typing.
  useEffect(() => {
    if (mode !== 'pc') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !/^[0-9]$/.test(e.key)) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (document.querySelector('dialog[open]')) return;
      const item = e.key === '0' ? { route: 'profile' as const } : NAV[Number(e.key) - 1];
      if (item) navigate(item.route);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode]);
  // The bot's «💳 Пополнить» opens the app straight on the deposit sheet.
  useEffect(() => {
    if (takePendingSheet() === 'deposit') openSheet('deposit');
  }, []);

  // «BC Glass» (2026-11-28): every section has its own scene gradient behind the glass (glass.css, html[data-route]).
  useEffect(() => {
    document.documentElement.dataset.route = route.name;
  }, [route.name]);
  // «Новогодний сезон» (2026-11-28): the winter look (winter.css) while the season runs and until 15 January — the test
  // server shows it at once — unless Настройки → «Зимняя тема» is off on this device; the black-and-gold look while a
  // Black Friday runs.
  const catalog = useCatalog();
  const bf = useBlackFriday(catalog.winter);
  useEffect(() => {
    const root = document.documentElement;
    const w = catalog.winter;
    const on = !!w && Date.now() >= w.start - 3 * 86_400_000 && Date.now() < Math.max(w.end, WINTER_LOOK_UNTIL) && winterThemeOn();
    if (on || catalog.stage === 'test' && winterThemeOn()) root.dataset.season = 'winter';
    else if (root.dataset.season === 'winter') delete root.dataset.season;
    if (bf) root.dataset.bf = '';
    else delete root.dataset.bf;
  }, [catalog.winter, catalog.stage, bf]);

  // Admin «Музыка и снег» (2026-12-11): the track for everybody, «выключить у всех», the snowfall.
  const musicUrl = catalog.music?.url ?? null;
  useEffect(() => bgMusic.setTrack(musicUrl), [musicUrl]);
  const musicOff = catalog.musicOff === true;
  useEffect(() => bgMusic.hold(musicOff, 'admin'), [musicOff]);
  const snowAll = catalog.snow !== false;
  useEffect(() => {
    const apply = () => {
      if (snowAll && snowOnDevice()) document.documentElement.dataset.snow = '';
      else delete document.documentElement.dataset.snow;
    };
    apply();
    window.addEventListener(SNOW_EVENT, apply);
    return () => window.removeEventListener(SNOW_EVENT, apply);
  }, [snowAll]);

  useEffect(() => {
    window.scrollTo(0, 0);
    // On the island itself the button is the island's (components/Island.tsx).
    if (inside && !islandGame) return;
    const back = backTarget(route);
    return bindBackButton(!!back, back ?? (() => {}));
  }, [route, inside, islandGame]);

  return (
    <>
      <div className="snowfall" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <Header />
      <TestStrip />
      <AnnouncementBanner />
      <div className="shell">
        {mode === 'pc' && <Sidebar />}
        <main className="page">
          <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
            {inside && !islandGame ? null : <Page key={`${route.name}/${route.param ?? ''}`} route={route} />}
          </Suspense>
        </main>
      </div>
      <MailWatch />
      {inside && (
        <Suspense fallback={null}>
          <Island />
        </Suspense>
      )}
      {!inside && <TacosRain />}
      {!inside && <EventsHud phone={mode === 'phone'} />}
      {mode === 'phone' && <BottomNav />}
      <ShoutOverlay />
      {!inside && <RitualFx />}
      <SideMenu />
      <Later when={ui.sheet === 'deposit'}>
        <DepositSheet />
      </Later>
      <PromoSheet />
      <Later when={ui.sheet === 'settings'}>
        <SettingsSheet />
      </Later>
      <Later when={ui.sheet === 'fair'}>
        <FairSheet />
      </Later>
      <Later when={!!ui.player}>
        <PlayerSheet />
      </Later>
      <WithdrawSheet />
      <WithdrawalWatcher />
      {!inside && <SnapOverlay />}
      {!inside && <SquidInvite />}
      {!inside && <WhatsNew />}
      {/* The Meowl tour was removed (2026-11-03, the owner: «кота-обучальщика удали»). */}
      <Toaster />
    </>
  );
}

/** A letter to everyone reaches open apps with the catalog: the envelope and the mailbox refetch at once. */
function MailWatch() {
  const catalog = useCatalog();
  const last = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    const id = catalog.mailAll ?? null;
    if (last.current !== undefined && id !== last.current) {
      void queryClient.invalidateQueries({ queryKey: ['me'] });
      void queryClient.invalidateQueries({ queryKey: ['mail'] });
    }
    last.current = id;
  }, [catalog.mailAll]);
  return null;
}

export function App() {
  const inTelegram = !!getInitData();
  const gate = useGate();
  const me = useQuery({ ...meQuery, enabled: inTelegram });
  // Both at once (index.html has already started both): the catalog doesn't wait for the profile.
  const catalog = useQuery({ ...catalogQuery, enabled: inTelegram });
  useLiveUpdates(inTelegram && me.isSuccess);

  if (!inTelegram) return <TelegramOnlyScreen />;
  if (gate.kind === 'banned') return <BannedScreen until={gate.until} reason={gate.reason} />;
  if (gate.kind === 'maintenance') return <MaintenanceScreen message={gate.message} />;
  const error = me.error ?? catalog.error;
  if (error && !(me.data && catalog.data)) {
    return (
      <ErrorScreen
        message={error instanceof ApiError ? error.message : 'Сервер не отвечает'}
        onRetry={() => {
          void me.refetch();
          void catalog.refetch();
        }}
      />
    );
  }
  if (!me.data || !catalog.data) return <SplashScreen />;
  // 18+: confirm the age and accept the documents first (the server refuses to play without it too).
  if (!me.data.user.termsOk) return <ConsentScreen />;
  return <Shell />;
}
