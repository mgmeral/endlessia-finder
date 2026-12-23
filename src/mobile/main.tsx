import { createRoot } from 'react-dom/client';
import { I18nContext, initLang, t } from '../i18n';
import { App } from './App';
import { loadSettings } from './settings';
import './styles/mobile.css';

// Mobile entry (mobile.html, Capacitor). No StrictMode here: its doubled effects in development
// would create and tear down a second engine (and a second guest session) on every start, which
// gets in the way of measuring the single-engine lifecycle this spike is about.
// settings (haptics) are read before the first render, so the first tap already follows them
void Promise.all([initLang(), loadSettings()]).then(() =>
  createRoot(document.getElementById('root')!).render(
    <I18nContext.Provider value={t}>
      <App />
    </I18nContext.Provider>,
  ),
);
