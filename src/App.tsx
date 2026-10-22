import { useQuery } from '@tanstack/react-query';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import { BottomNav } from './components/BottomNav';
import { SpookyLayer } from './components/HalloweenArt';
import { Spiders } from './components/Spiders';
import { useEffect } from 'react';
import { DepositSheet } from './components/DepositSheet';
import { BannedScreen, ErrorScreen, MaintenanceScreen, SplashScreen, TelegramOnlyScreen } from './components/GateScreen';
import { Header } from './components/Header';
import { PlayerSheet } from './components/PlayerSheet';
import { PromoSheet } from './components/PromoSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { SideMenu, Sidebar } from './components/SideMenu';
import { Toaster } from './components/Toaster';
import { WithdrawSheet, WithdrawalWatcher } from './components/WithdrawSheet';
import { ApiError, useGate } from './api/client';
import { catalogQuery, meQuery, useMe } from './api/queries';
import { useLiveUpdates } from './lib/live';
import { navigate, useRoute, type RouteState } from './lib/router';
import { bindBackButton, getInitData } from './lib/telegram';
import { useLayout } from './store/layout';
import { Admin } from './pages/admin/Admin';
import { Battles } from './pages/Battles';
import { CasePage } from './pages/CasePage';
import { Bonuses } from './pages/Bonuses';
import { Faq } from './pages/Faq';
import { Referrals } from './pages/Referrals';
import { ComingSoon } from './pages/ComingSoon';
import { Crash } from './pages/Crash';
import { Halloween } from './pages/Halloween';
import { Trick } from './pages/Trick';
import { Road } from './pages/Road';
import { Giveaways } from './pages/Giveaways';
import { Dice } from './pages/Dice';
import { Fuse } from './pages/Fuse';
import { HalloweenEvent } from './pages/HalloweenEvent';
import { Home } from './pages/Home';
import { TacosEvent } from './pages/TacosEvent';
import { Profile } from './pages/Profile';
import { Upgrader } from './pages/Upgrader';

function Page({ route }: { route: RouteState }) {
  const me = useMe();
  switch (route.name) {
    case 'home':
      return <Home />;
    case 'upgrader':
      return <Upgrader />;
    case 'dice':
      return <Dice />;
    case 'crash':
      return <Crash />;
    case 'event':
      return <HalloweenEvent />;
    case 'fuse':
      return <Fuse />;
    case 'halloween':
      return <Halloween />;
    case 'trick':
      return <Trick />;
    case 'road':
      return <Road />;
    case 'tacos':
      return <TacosEvent />;
    case 'profile':
      return <Profile />;
    case 'case':
      return route.param ? <CasePage id={route.param} /> : <Home />;
    case 'admin':
      return me.user.isAdmin ? <Admin section={route.param} /> : <Home />;
    case 'battle':
      return <Battles key={route.param ?? 'lobby'} id={route.param} />;
    case 'quests':
      return <ComingSoon title="Квесты" icon="quests" text="Задания с наградами скоро будут здесь." />;
    case 'giveaways':
      return <Giveaways key={route.param ?? 'list'} id={route.param} />;
    case 'bonuses':
      return <Bonuses />;
    case 'referrals':
      return <Referrals />;
    case 'faq':
      return <Faq />;
  }
}

function backTarget(route: RouteState): (() => void) | null {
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

  useEffect(() => {
    window.scrollTo(0, 0);
    const back = backTarget(route);
    return bindBackButton(!!back, back ?? (() => {}));
  }, [route]);

  return (
    <>
      <SpookyLayer />
      <Header />
      <AnnouncementBanner />
      <div className="shell">
        {mode === 'pc' && <Sidebar />}
        <main className="page">
          <Page key={`${route.name}/${route.param ?? ''}`} route={route} />
        </main>
      </div>
      {mode === 'phone' && <BottomNav />}
      <Spiders />
      <SideMenu />
      <DepositSheet />
      <PromoSheet />
      <SettingsSheet />
      <PlayerSheet />
      <WithdrawSheet />
      <WithdrawalWatcher />
      <Toaster />
    </>
  );
}

export function App() {
  const inTelegram = !!getInitData();
  const gate = useGate();
  const me = useQuery({ ...meQuery, enabled: inTelegram });
  const catalog = useQuery({ ...catalogQuery, enabled: inTelegram && me.isSuccess });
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
  return <Shell />;
}
