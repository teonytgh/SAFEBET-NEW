import { useEffect } from 'react';
import { DepositSheet } from './components/DepositSheet';
import { Header } from './components/Header';
import { PromoSheet } from './components/PromoSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { SideMenu } from './components/SideMenu';
import { Toaster } from './components/Toaster';
import { navigate, useRoute, type Route } from './lib/router';
import { bindBackButton } from './lib/telegram';
import { ComingSoon } from './pages/ComingSoon';
import { Crash } from './pages/Crash';
import { Dice } from './pages/Dice';
import { Home } from './pages/Home';
import { Upgrader } from './pages/Upgrader';

function Page({ route }: { route: Route }) {
  switch (route) {
    case 'home':
      return <Home />;
    case 'upgrader':
      return <Upgrader />;
    case 'dice':
      return <Dice />;
    case 'crash':
      return <Crash />;
    case 'battle':
      return <ComingSoon title="Батл" icon="shield" text="Сражения брейнротов один на один. Правила появятся в следующем обновлении." />;
    case 'quests':
      return <ComingSoon title="Квесты" icon="quests" text="Задания с наградами скоро будут здесь." />;
    case 'giveaways':
      return <ComingSoon title="Розыгрыши" icon="trophy" text="Розыгрыши брейнротов скоро будут здесь." />;
    case 'bonuses':
      return <ComingSoon title="Бонусы" icon="gift" text="Ежедневные бонусы скоро будут здесь." />;
    case 'faq':
      return <ComingSoon title="FAQ" icon="help" text="Ответы на частые вопросы скоро будут здесь." />;
  }
}

export function App() {
  const route = useRoute();

  useEffect(() => {
    window.scrollTo(0, 0);
    return bindBackButton(route !== 'home', () => navigate('home'));
  }, [route]);

  return (
    <>
      <Header />
      <main className="page">
        <Page key={route} route={route} />
      </main>
      <SideMenu />
      <DepositSheet />
      <PromoSheet />
      <SettingsSheet />
      <Toaster />
    </>
  );
}
