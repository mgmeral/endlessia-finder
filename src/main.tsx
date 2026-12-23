import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { I18nContext, initLang, t } from './i18n';
import { AccountDelete } from './pages/AccountDelete';
import { Landing } from './pages/Landing';
import { WorldPage } from './pages/WorldPage';
import './styles.css';

// No browser context menu anywhere on the site (keeps "save image" etc. away from the world).
document.addEventListener('contextmenu', (e) => e.preventDefault());

// the language is settled before the first paint (device language, else the visitor's country)
void initLang().then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <I18nContext.Provider value={t}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/age" element={<Navigate to="/world" replace />} />
            <Route path="/world" element={<WorldPage key="endless" mode="endless" />} />
            <Route path="/map" element={<WorldPage key="map" mode="map" />} />
            <Route path="/game" element={<WorldPage key="game" mode="game" />} />
            <Route path="/iso" element={<Navigate to="/world" replace />} />
            <Route path="/account/delete" element={<AccountDelete />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </I18nContext.Provider>
    </StrictMode>,
  ),
);
