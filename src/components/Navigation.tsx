import {
  ChevronDown,
  Compass,
  Map as MapGlyph,
  MapPin,
  Search,
  Settings,
  Sparkles,
  UserRound,
  WalletCards,
} from 'lucide-react';
import { copy } from '../data';
import type { Screen, Tab } from '../types';
import { Brand } from './Brand';

const navTabs: { id: Tab; labelKey: keyof typeof copy.en; Icon: typeof Compass }[] = [
  { id: 'home', labelKey: 'explore', Icon: Compass },
  { id: 'map', labelKey: 'map', Icon: MapGlyph },
  { id: 'guide', labelKey: 'guide', Icon: Sparkles },
  { id: 'wallet', labelKey: 'wallet', Icon: WalletCards },
  { id: 'profile', labelKey: 'profile', Icon: UserRound },
];

export function DesktopTopBar({
  screen,
  labels,
  onTab,
  onSearch,
  onSettings,
}: {
  screen: Screen;
  labels: typeof copy.en;
  onTab: (tab: Tab) => void;
  onSearch: () => void;
  onSettings: () => void;
}) {
  return (
    <header className="desktop-rail">
      <div className="rail-brand">
        <button className="brand-button glass-orb-pill" onClick={() => onTab('home')} aria-label="ARO home">
          <Brand />
        </button>
      </div>
      <nav className="rail-nav" aria-label="Primary navigation">
        {navTabs.map(({ id, labelKey, Icon }) => (
          <button
            key={id}
            className={screen === id ? 'rail-link is-active' : 'rail-link'}
            onClick={() => onTab(id)}
            aria-current={screen === id ? 'page' : undefined}
          >
            <Icon size={17} strokeWidth={screen === id ? 2.2 : 1.75} aria-hidden="true" />
            <span>{labels[labelKey]}</span>
          </button>
        ))}
      </nav>
      <div className="desktop-utility">
        <button className="icon-button glass-orb" onClick={onSearch} aria-label="Search destinations and local guide">
          <Search size={18} />
        </button>
        <button className="icon-button glass-orb" onClick={onSettings} aria-label="Settings">
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
}

export function MobileHeader({
  onHome,
  onCityInfo,
  onSearch,
  onSettings,
}: {
  onHome: () => void;
  onCityInfo: () => void;
  onSearch: () => void;
  onSettings: () => void;
}) {
  return (
    <header className="mobile-header">
      <button className="brand-button glass-orb-pill" onClick={onHome} aria-label="ARO home">
        <Brand compact />
      </button>
      <button className="city-switch" onClick={onCityInfo} aria-label="Current city: Namangan">
        <MapPin size={14} aria-hidden="true" />
        <span>Namangan</span>
        <ChevronDown size={13} aria-hidden="true" />
      </button>
      <div className="mobile-header-actions">
        <button className="icon-button glass-orb" aria-label="Search" onClick={onSearch}>
          <Search size={17} />
        </button>
        <button className="icon-button glass-orb" aria-label="Settings" onClick={onSettings}>
          <Settings size={17} />
        </button>
      </div>
    </header>
  );
}

export function MobileNav({
  currentTab,
  onTab,
  labels,
}: {
  currentTab: Tab;
  onTab: (tab: Tab) => void;
  labels: typeof copy.en;
}) {
  return (
    <nav className="mobile-nav" aria-label="Primary navigation">
      {navTabs.map(({ id, labelKey, Icon }) => {
        const active = currentTab === id;
        return (
          <button
            key={id}
            className={active ? 'mobile-nav-item mobile-nav-item--active' : 'mobile-nav-item'}
            onClick={() => onTab(id)}
            aria-current={active ? 'page' : undefined}
            aria-label={labels[labelKey]}
          >
            <span className="mobile-nav-icon">
              <Icon size={19} strokeWidth={active ? 2.2 : 1.75} aria-hidden="true" />
            </span>
            <span>{labels[labelKey]}</span>
          </button>
        );
      })}
    </nav>
  );
}
