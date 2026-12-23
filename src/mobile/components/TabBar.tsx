import { NavLink } from 'react-router-dom';
import type { MobileStrings } from '../strings';
import { tapHaptic } from '../settings';

export const TABS = ['explore', 'inventory', 'journal', 'records', 'profile'] as const;
export type Tab = (typeof TABS)[number];

const LABEL: Record<Tab, keyof MobileStrings> = {
  explore: 'tabExplore',
  inventory: 'tabInventory',
  journal: 'tabJournal',
  records: 'tabRecords',
  profile: 'tabProfile',
};

/** 24×24 line icons, drawn in currentColor. */
const ICON: Record<Tab, string> = {
  explore: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm3.5 5.5-2 5-5 2 2-5 5-2Z',
  inventory: 'M8 8V6a4 4 0 0 1 8 0v2M5 8h14l-1 12H6L5 8Zm4 4h6',
  journal: 'M6 4h10a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2V4Zm0 14a2 2 0 0 1 2-2h10M10 8h5M10 11h5',
  records: 'M4 9 12 4l8 5M5 9h14M7 9v8M12 9v8M17 9v8M4 20h16',
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
};

export function TabBar({ s }: { s: MobileStrings }) {
  return (
    <nav className="m-tabs">
      {TABS.map((tab) => (
        <NavLink key={tab} to={`/${tab}`} className="m-tab" onClick={tapHaptic} replace>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d={ICON[tab]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{s[LABEL[tab]]}</span>
        </NavLink>
      ))}
    </nav>
  );
}
