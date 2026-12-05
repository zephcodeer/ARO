import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import {
  ChevronDown,
  Compass,
  Home,
  MapPin,
  Search,
  Settings,
  UserRound,
  Wallet,
} from 'lucide-react';
import { copy } from '../data';
import type { Screen, Tab } from '../types';
import { Brand } from './Brand';

type PillTabItem = { id: Exclude<Tab, 'guide'>; labelKey: keyof typeof copy.en; Icon: typeof Home };

const PILL_TABS: PillTabItem[] = [
  { id: 'home', labelKey: 'explore', Icon: Home },
  { id: 'map', labelKey: 'map', Icon: Compass },
  { id: 'wallet', labelKey: 'wallet', Icon: Wallet },
  { id: 'profile', labelKey: 'profile', Icon: UserRound },
];

const SCREEN_TO_TAB: Partial<Record<Screen, Tab>> = {
  home: 'home',
  categories: 'home',
  detail: 'home',
  search: 'home',
  itinerary: 'home',
  map: 'map',
  guide: 'guide',
  phrasebook: 'guide',
  wallet: 'wallet',
  tickets: 'wallet',
  notifications: 'wallet',
  profile: 'profile',
  passport: 'profile',
  settings: 'profile',
  language: 'profile',
  help: 'profile',
};

function GuideNodesGlyph({ active }: { active?: boolean }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={active ? 'guide-nodes-glyph is-active' : 'guide-nodes-glyph'}
    >
      <path
        d="M8.1 15.9L15.9 8.1"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
      <circle cx="7.4" cy="16.6" r="2.75" fill="currentColor" />
      <circle cx="16.6" cy="7.4" r="2.75" fill="currentColor" />
      <circle cx="7.6" cy="7.6" r="2.2" fill="currentColor" opacity={active ? '0.95' : '0.82'} />
      <circle cx="16.4" cy="16.4" r="2.2" fill="currentColor" opacity={active ? '0.95' : '0.82'} />
    </svg>
  );
}

function useSlidingPill(
  containerRef: RefObject<HTMLDivElement | null>,
  activeIndex: number,
  depKey: string,
) {
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; visible: boolean }>({
    left: 4,
    width: 0,
    visible: false,
  });

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      if (activeIndex < 0) {
        setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const buttons = container.querySelectorAll<HTMLButtonElement>('[data-pill-item="true"]');
      const target = buttons[activeIndex];
      if (!target) return;
      setPillStyle({
        left: target.offsetLeft,
        width: target.offsetWidth,
        visible: true,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [containerRef, activeIndex, depKey]);

  return pillStyle;
}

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
  const pillRef = useRef<HTMLDivElement>(null);
  const resolvedTab: Tab = SCREEN_TO_TAB[screen] ?? 'home';
  const activeIndex = PILL_TABS.findIndex((item) => item.id === resolvedTab);
  const depKey = `${labels.explore}|${labels.map}|${labels.wallet}|${labels.profile}`;
  const slider = useSlidingPill(pillRef, activeIndex, depKey);
  const guideActive = resolvedTab === 'guide';

  return (
    <header className="desktop-rail">
      <div className="rail-brand">
        <button className="brand-button glass-orb-pill" onClick={() => onTab('home')} aria-label="ARO home">
          <Brand />
        </button>
      </div>

      <nav className="rail-nav" aria-label="Primary navigation">
        <div className="rail-pill-group" ref={pillRef}>
          <span
            className={slider.visible ? 'nav-sliding-pill is-visible' : 'nav-sliding-pill'}
            style={{
              width: slider.width > 0 ? `${slider.width}px` : undefined,
              transform: `translate3d(${slider.left}px, 0, 0)`,
            }}
            aria-hidden="true"
          />
          {PILL_TABS.map(({ id, labelKey, Icon }) => {
            const active = resolvedTab === id;
            return (
              <button
                key={id}
                type="button"
                data-pill-item="true"
                className={active ? 'rail-link is-active' : 'rail-link'}
                onClick={() => onTab(id)}
                aria-current={active ? 'page' : undefined}
              >
                <Icon
                  size={17}
                  strokeWidth={active ? 2.3 : 1.75}
                  className="nav-tab-icon"
                  aria-hidden="true"
                />
                <span>{labels[labelKey]}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={guideActive ? 'rail-guide-orb is-active' : 'rail-guide-orb'}
          onClick={() => onTab('guide')}
          aria-label={labels.guide}
          aria-current={guideActive ? 'page' : undefined}
          title={labels.guide}
        >
          <GuideNodesGlyph active={guideActive} />
          <span className="rail-orb-tooltip" aria-hidden="true">
            {labels.guide}
          </span>
        </button>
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
  const pillRef = useRef<HTMLDivElement>(null);
  const activeIndex = PILL_TABS.findIndex((item) => item.id === currentTab);
  const slider = useSlidingPill(pillRef, activeIndex, 'mobile');
  const guideActive = currentTab === 'guide';

  return (
    <nav className="mobile-nav" aria-label="Primary navigation">
      <div className="mobile-nav-pill" ref={pillRef}>
        <span
          className={slider.visible ? 'nav-sliding-pill is-visible' : 'nav-sliding-pill'}
          style={{
            width: slider.width > 0 ? `${slider.width}px` : undefined,
            transform: `translate3d(${slider.left}px, 0, 0)`,
          }}
          aria-hidden="true"
        />
        {PILL_TABS.map(({ id, labelKey, Icon }) => {
          const active = currentTab === id;
          return (
            <button
              key={id}
              type="button"
              data-pill-item="true"
              className={active ? 'mobile-nav-item mobile-nav-item--active' : 'mobile-nav-item'}
              onClick={() => onTab(id)}
              aria-current={active ? 'page' : undefined}
              aria-label={labels[labelKey]}
              title={labels[labelKey]}
            >
              <span className="mobile-nav-icon">
                <Icon
                  size={21}
                  strokeWidth={active ? 2.4 : 1.85}
                  aria-hidden="true"
                />
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={guideActive ? 'mobile-nav-orb is-active' : 'mobile-nav-orb'}
        onClick={() => onTab('guide')}
        aria-current={guideActive ? 'page' : undefined}
        aria-label={labels.guide}
        title={labels.guide}
      >
        <GuideNodesGlyph active={guideActive} />
      </button>
    </nav>
  );
}
