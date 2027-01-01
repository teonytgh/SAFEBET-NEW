import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { installI18n } from './lib/i18n';
import { QueryClientProvider } from '@tanstack/react-query';
import './styles/legacy.css';
import './styles/goo/tokens.css';
import './styles/goo/base.css';
import './styles/goo/controls.css';
import './styles/goo/shell.css';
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
