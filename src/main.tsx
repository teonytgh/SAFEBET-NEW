import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { installI18n } from './lib/i18n';
import { QueryClientProvider } from '@tanstack/react-query';
import '@fontsource-variable/unbounded';
import '@fontsource-variable/manrope';
import '@fontsource-variable/onest';
import '@fontsource/rubik-wet-paint/cyrillic-400.css';
import '@fontsource/rubik-wet-paint/latin-400.css';
import './styles/tokens.css';
import './styles/palette-classic.css';
import './styles/palette-halloween.css';
import './styles/palette-crash.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/cases.css';
import './styles/halloween.css';
import './styles/fuse.css';
import './styles/tacos.css';
import './styles/road.css';
import './styles/mines.css';
import './styles/events.css';
import './styles/giveaways.css';
import './styles/growth.css';
import './styles/meowl.css';
import './styles/streamer.css';
import './styles/halloween-theme.css';
import './styles/season-halloween.css';
import './styles/season-autumn.css';
import './styles/autumn.css';
import './styles/crash-theme.css';
import './styles/skin-steel.css';
import './styles/desktop.css';
import './styles/mutations.css';
import './styles/achievements.css';
import './styles/motion.css';
import './styles/perf.css';
import './styles/brand-neon.css';
import './styles/rocket.css';
import './styles/nova.css';
import './styles/home2.css';
import './styles/mail.css';
import './styles/motion2.css';
import './styles/v3.css';
import './styles/sky.css';
import './styles/fit.css';
import { App } from './App';
import { queryClient } from './api/queries';
import { unlockAudioOnFirstTap } from './lib/sound';
import { initTelegram } from './lib/telegram';
import { installPressFeedback } from './lib/feedback';
import { installMotion } from './lib/motion';
import { initLayout } from './store/layout';

initTelegram();
initLayout();
unlockAudioOnFirstTap();
installPressFeedback();
installMotion();
installI18n();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
