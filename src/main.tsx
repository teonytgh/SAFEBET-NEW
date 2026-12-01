import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { installI18n } from './lib/i18n';
import { QueryClientProvider } from '@tanstack/react-query';
import '@fontsource-variable/onest';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/cases.css';
import './styles/fuse.css';
import './styles/tacos.css';
import './styles/road.css';
import './styles/mines.css';
import './styles/events.css';
import './styles/giveaways.css';
import './styles/growth.css';
import './styles/meowl.css';
import './styles/streamer.css';
import './styles/desktop.css';
import './styles/mutations.css';
import './styles/home2.css';
import './styles/mail.css';
import './styles/ui-blocks.css';
import './styles/ui.css';
import './styles/glass.css';
import './styles/winter.css';
import './styles/motion3.css';
import './styles/pixel.css';
import { App } from './App';
import { queryClient } from './api/queries';
import { unlockAudioOnFirstTap } from './lib/sound';
import { initTelegram } from './lib/telegram';
import { installPressFeedback } from './lib/feedback';
import { initLayout } from './store/layout';

initTelegram();
initLayout();
unlockAudioOnFirstTap();
installPressFeedback();
installI18n();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
