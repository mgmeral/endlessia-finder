import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useEffect, useRef } from 'react';
import { MemoryRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { HAS_API } from '../core/config';
import { back } from './back';
import { TabBar, TABS, type Tab } from './components/TabBar';
import { ChapterScreen } from './chapter/ChapterScreen';
import { ChapterProvider, useChapter } from './chapter/useChapter';
import { InventoryScreen, JournalScreen, RecordsScreen } from './screens/ChapterTabs';
import { ExploreScreen } from './screens/ExploreScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { mobileStrings } from './strings';

/**
 * MOB-002.1 shell: five tabs in a MemoryRouter (an app has no address bar). Explore shows the chapter
 * being played (VS-006) and stays mounted under the other tabs so the scene is not rebuilt on every
 * switch; choosing another chapter builds it anew. The
 * MOB-001 world preview (and the debug guest world) lives on at /world, opened from Profile; it needs
 * a server.
 */
function Shell() {
  const s = mobileStrings();
  const { chapter } = useChapter();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const world = pathname === '/world';
  const tab = (world ? 'profile' : TABS.find((t) => pathname === `/${t}`) ?? 'explore') as Tab;
  const tabRef = useRef(tab);
  tabRef.current = tab;
  const worldRef = useRef(world);
  worldRef.current = world;

  // Android back: open layer → Explore tab → leave the app (03 §3). Escape does the same in a browser.
  useEffect(() => {
    const press = () =>
      back.press(() => {
        if (worldRef.current) {
          nav('/profile', { replace: true });
          return 'tab';
        }
        if (tabRef.current !== 'explore') {
          nav('/explore', { replace: true });
          return 'tab';
        }
        if (Capacitor.isNativePlatform()) void CapApp.exitApp();
        return 'exit';
      });
    const handle = Capacitor.isNativePlatform() ? CapApp.addListener('backButton', press) : null;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && press();
    window.addEventListener('keydown', key);
    return () => {
      void handle?.then((h) => h.remove());
      window.removeEventListener('keydown', key);
    };
  }, [nav]);

  return (
    <div className="m-app">
      <ChapterScreen key={chapter.content.id} s={s} visible={tab === 'explore'} onRecords={() => nav('/records', { replace: true })} />
      {HAS_API && world && <ExploreScreen s={s} visible onBack={() => nav('/profile', { replace: true })} />}
      <Routes>
        <Route path="/explore" element={null} />
        <Route path="/inventory" element={<InventoryScreen s={s} />} />
        <Route path="/journal" element={<JournalScreen s={s} />} />
        <Route path="/records" element={<RecordsScreen s={s} />} />
        <Route path="/profile" element={<ProfileScreen s={s} active={tab === 'profile' && !world} />} />
        <Route path="/world" element={null} />
        <Route path="*" element={<Navigate to="/explore" replace />} />
      </Routes>
      <TabBar s={s} />
    </div>
  );
}

export function App() {
  return (
    <MemoryRouter initialEntries={['/explore']}>
      <ChapterProvider>
        <Shell />
      </ChapterProvider>
    </MemoryRouter>
  );
}
