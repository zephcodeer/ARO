import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { copy, dayPlan, demoSeed, places, type Place, type SupportedCopy } from './data';
import { STORE, type ChatLine, type Screen, type Tab } from './types';
import { DesktopTopBar, MobileHeader, MobileNav } from './components/Navigation';
import { WelcomeView } from './components/WelcomeView';
import { HomeView } from './components/HomeView';
import { CategoryView } from './components/CategoryView';
import { MapView } from './components/MapView';
import { GuideView } from './components/GuideView';
import { WalletView } from './components/WalletView';
import { ProfileView } from './components/ProfileView';
import { DetailView } from './components/DetailView';
import {
  EmptySecondaryView,
  ItineraryView,
  LanguageView,
  PassportView,
  PhrasebookView,
  SearchView,
  SettingsView,
  TicketsView,
} from './components/SecondaryViews';

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : (JSON.parse(value) as T);
  } catch {
    return fallback;
  }
}

function readDemoList(key: string, fallback: string[]) {
  const stored = readStored<string[] | null>(key, null);
  const sampleInitialized = readStored(STORE.demoSeedLoaded, false);
  if (!Array.isArray(stored) || (!sampleInitialized && stored.length === 0)) return fallback;
  return stored;
}

function persist(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be disabled */
  }
}

export default function App() {
  const [tab, setTab] = useState<Tab>(() => readStored(STORE.tab, 'home'));
  const [screen, setScreen] = useState<Screen>(() =>
    readStored(STORE.onboarding, false) ? readStored<Tab>(STORE.tab, 'home') : 'welcome',
  );
  const [previous, setPrevious] = useState<Screen>('home');
  const [selectedId, setSelectedId] = useState(places[0].id);
  const [language, setLanguage] = useState(() => readStored(STORE.lang, 'en'));
  const [theme, setTheme] = useState<'light' | 'dark'>(() => readStored(STORE.theme, 'light'));
  const [saved, setSaved] = useState<string[]>(() => readDemoList(STORE.saved, demoSeed.savedPlaceIds));
  const [visited, setVisited] = useState<string[]>(() => readDemoList(STORE.visited, demoSeed.visitedPlaceIds));
  const [itineraryIds, setItineraryIds] = useState<string[]>(() =>
    readDemoList(STORE.itineraryIds, readStored(STORE.itinerary, false) ? dayPlan : demoSeed.itineraryPlaceIds),
  );
  const itinerarySaved = itineraryIds.length > 0;
  const [personalization, setPersonalization] = useState(() => readStored(STORE.privacy, true));
  const [toast, setToast] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [recent, setRecent] = useState<string[]>(() => readStored(STORE.searches, []));
  const [chatInput, setChatInput] = useState('');
  const [chat, setChat] = useState<ChatLine[]>(() => readStored(STORE.chat, demoSeed.chat));
  const [budget, setBudget] = useState(() => readStored(STORE.walletBudget, demoSeed.budgetUZS));
  const [days, setDays] = useState(() => readStored(STORE.walletDays, demoSeed.tripDays));
  const toastTimer = useRef<number | undefined>(undefined);

  const t = copy[(language in copy ? language : 'en') as SupportedCopy];
  const place = places.find((item) => item.id === selectedId) ?? places[0];
  const showNav = screen !== 'welcome' && screen !== 'language';

  useEffect(() => {
    persist(STORE.tab, tab);
  }, [tab]);
  useEffect(() => {
    persist(STORE.lang, language);
  }, [language]);
  useEffect(() => {
    persist(STORE.theme, theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#070b11' : '#f2f4f8');
  }, [theme]);
  useEffect(() => {
    persist(STORE.saved, saved);
  }, [saved]);
  useEffect(() => {
    persist(STORE.visited, visited);
  }, [visited]);
  useEffect(() => {
    persist(STORE.itineraryIds, itineraryIds);
  }, [itineraryIds]);
  useEffect(() => {
    persist(STORE.privacy, personalization);
  }, [personalization]);
  useEffect(() => {
    persist(STORE.searches, recent.slice(0, 6));
  }, [recent]);
  useEffect(() => {
    persist(STORE.chat, chat);
  }, [chat]);
  useEffect(() => {
    persist(STORE.walletBudget, budget);
  }, [budget]);
  useEffect(() => {
    persist(STORE.walletDays, days);
  }, [days]);
  useEffect(() => {
    persist(STORE.demoSeedLoaded, true);
  }, []);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchQuery('');
        setPrevious(screen);
        setScreen('search');
      }
      if (event.key === 'Escape' && screen === 'search') {
        setScreen(previous);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [screen, previous]);

  function notify(text: string) {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2700);
  }

  function goTab(next: Tab) {
    setTab(next);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function open(next: Screen) {
    setPrevious(screen);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function back() {
    setScreen(previous === 'welcome' ? 'home' : previous);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function enter() {
    persist(STORE.onboarding, true);
    setTab('home');
    setScreen('home');
  }

  function toggleSaved(id: string) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    const item = places.find((candidate) => candidate.id === id);
    notify(next.includes(id) ? (item?.name ?? 'Place') + ' saved' : 'Removed from saved places');
  }

  function toggleVisited(id: string) {
    const next = visited.includes(id) ? visited.filter((item) => item !== id) : [...visited, id];
    setVisited(next);
    notify(next.includes(id) ? 'Added to your travel passport' : 'Removed from your travel passport');
  }

  function openPlace(id: string) {
    setSelectedId(id);
    open('detail');
  }

  function mapToPlace(item: Place) {
    setTab('map');
    setPrevious('map');
    setSelectedId(item.id);
    setScreen('map');
    if (!item.coordinates) notify('A precise map pin is not available for this place yet');
  }

  function launchSearch(query = searchQuery) {
    const cleaned = query.trim();
    if (cleaned) {
      setRecent((items) => [cleaned, ...items.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())]);
    }
    setSearchQuery(cleaned);
    if (screen !== 'search') open('search');
  }

  function saveDay(ids: string[] = dayPlan) {
    const next = [...new Set([...itineraryIds, ...ids])];
    setItineraryIds(next);
    notify('Places added to your trip');
  }

  function loadDemoData() {
    setSaved(demoSeed.savedPlaceIds);
    setVisited(demoSeed.visitedPlaceIds);
    setItineraryIds(demoSeed.itineraryPlaceIds);
    setChat(demoSeed.chat);
    setBudget(demoSeed.budgetUZS);
    setDays(demoSeed.tripDays);
    notify('Sample Namangan trip loaded');
  }

  function clearDemoData() {
    setSaved([]);
    setVisited([]);
    setItineraryIds([]);
    notify('Saved places and trip selections cleared');
  }

  function resetChat() {
    setChat([demoSeed.chat[0]]);
    setChatInput('');
    notify('Started a fresh guide session');
  }

  async function sharePlace(item: Place) {
    try {
      if (navigator.share) {
        await navigator.share({ title: item.name, text: item.short, url: window.location.href });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(item.name + ' · ' + item.short);
        notify('Place details copied');
      } else {
        notify('Sharing is unavailable in this browser');
      }
    } catch {
      /* dismissing the system share sheet is expected */
    }
  }

  function askGuide(value = chatInput) {
    const prompt = value.trim();
    if (!prompt) return;
    const lower = prompt.toLowerCase();
    let answer =
      'This preview uses a small set of checked Namangan guide notes. Try asking about the city centre, the museum, or a day trip to Axsikent.';
    let ids: string[] = [];
    const namedPlace = places.find(
      (item) =>
        lower.includes(item.name.toLowerCase()) ||
        item.name
          .toLowerCase()
          .split(/\s+/)
          .some((token) => token.length > 4 && lower.includes(token)),
    );
    if (namedPlace) {
      answer = namedPlace.description + ' Please check local notices for current opening and access details.';
      ids = [namedPlace.id];
    } else if (/(extra|day trip|axsikent|outside|regional|chodak|chust)/.test(lower)) {
      answer =
        'For a slower regional day, consider Axsikent. This guide has a place note and map location, but no live transport, opening, or access information. Please check locally before setting out.';
      ids = ['axsikent'];
    } else if (/(history|museum|heritage|mausoleum|park|centre|center|nearby|near)/.test(lower)) {
      answer =
        'The tourism overview groups Babur Park, the Namangani Mausoleum, the National Library and the Museum of Local Lore in central Namangan. It describes the latter sites as across the road from the park. Current hours and visitor details are not verified here.';
      ids = ['babur-park', 'namangani-mausoleum', 'local-lore-museum'];
    } else if (/(plan|itinerary|walk|route|day)/.test(lower)) {
      answer =
        'A calm starting outline is Babur Park, followed by the nearby Namangani Mausoleum and Museum of Local Lore. The source places these across the road from one another; this preview does not calculate a walking route or travel time.';
      ids = dayPlan;
    }
    setChat((items) => [...items, { role: 'traveler', text: prompt }, { role: 'guide', text: answer, placeIds: ids }]);
    setChatInput('');
  }

  return (
    <div className={theme === 'dark' ? 'app theme-dark' : 'app'}>
      {screen === 'welcome' ? (
        <WelcomeView language={language} onContinue={enter} onLanguage={() => open('language')} />
      ) : (
        <>
          <DesktopTopBar
            screen={screen}
            labels={t}
            onTab={goTab}
            onSearch={() => launchSearch('')}
            onSettings={() => open('settings')}
          />
          <main className={screen === 'map' ? 'main-shell main-shell--map' : 'main-shell'}>
            <MobileHeader
              onHome={() => goTab('home')}
              onCityInfo={() => notify('Namangan is the current guide city')}
              onSearch={() => launchSearch('')}
              onSettings={() => open('settings')}
            />
            <div className="page-frame">
              {screen === 'home' && (
                <HomeView
                  t={t}
                  saved={saved}
                  visited={visited}
                  itineraryCount={itineraryIds.length}
                  itinerarySaved={itinerarySaved}
                  budget={budget}
                  days={days}
                  onSearch={() => launchSearch('')}
                  onPlace={openPlace}
                  onSave={toggleSaved}
                  onTab={goTab}
                  onCategories={() => open('categories')}
                  onItinerary={() => open('itinerary')}
                  onPassport={() => open('passport')}
                  onPhrasebook={() => open('phrasebook')}
                  onGuide={() => goTab('guide')}
                />
              )}
              {screen === 'categories' && (
                <CategoryView saved={saved} onSave={toggleSaved} onPlace={openPlace} onBack={back} />
              )}
              {screen === 'phrasebook' && <PhrasebookView onBack={back} onToast={notify} />}
              {screen === 'map' && (
                <MapView
                  selectedId={selectedId}
                  saved={saved}
                  onSelect={setSelectedId}
                  onOpen={openPlace}
                  onSave={toggleSaved}
                  onToast={notify}
                />
              )}
              {screen === 'guide' && (
                <GuideView
                  chat={chat}
                  input={chatInput}
                  onInput={setChatInput}
                  onSend={askGuide}
                  onReset={resetChat}
                  onPlace={openPlace}
                  onSavePlan={saveDay}
                  tripIds={itineraryIds}
                  onToast={notify}
                />
              )}
              {screen === 'wallet' && (
                <WalletView
                  budget={budget}
                  days={days}
                  onBudget={setBudget}
                  onDays={setDays}
                  onTickets={() => open('tickets')}
                  onToast={notify}
                />
              )}
              {screen === 'profile' && (
                <ProfileView
                  saved={saved}
                  visited={visited}
                  itinerarySaved={itinerarySaved}
                  onLoadDemo={loadDemoData}
                  onClearDemo={clearDemoData}
                  onPhrasebook={() => open('phrasebook')}
                  onSettings={() => open('settings')}
                  onPassport={() => open('passport')}
                  onItinerary={() => open('itinerary')}
                  onTickets={() => open('tickets')}
                  onHelp={() => open('help')}
                  onNotifications={() => open('notifications')}
                  onPlace={openPlace}
                />
              )}
              {screen === 'detail' && (
                <DetailView
                  place={place}
                  isSaved={saved.includes(place.id)}
                  isVisited={visited.includes(place.id)}
                  onBack={back}
                  onSave={() => toggleSaved(place.id)}
                  onVisited={() => toggleVisited(place.id)}
                  onShare={() => sharePlace(place)}
                  onMap={() => mapToPlace(place)}
                  onGuide={() => {
                    setPrevious('detail');
                    setScreen('guide');
                    setChatInput('Tell me about ' + place.name);
                  }}
                />
              )}
              {screen === 'search' && (
                <SearchView
                  query={searchQuery}
                  onQuery={setSearchQuery}
                  recent={recent}
                  onSearch={launchSearch}
                  onPlace={openPlace}
                  onBack={back}
                  onClear={() => setRecent([])}
                />
              )}
              {screen === 'settings' && (
                <SettingsView
                  theme={theme}
                  onTheme={setTheme}
                  language={language}
                  onLanguage={() => open('language')}
                  personalization={personalization}
                  onPersonalization={setPersonalization}
                  onBack={back}
                  onToast={notify}
                />
              )}
              {screen === 'passport' && (
                <PassportView visited={visited} saved={saved} onPlace={openPlace} onBack={back} />
              )}
              {screen === 'itinerary' && (
                <ItineraryView
                  saved={itinerarySaved}
                  placeIds={itineraryIds}
                  onSave={() => saveDay(dayPlan)}
                  onPlace={openPlace}
                  onMap={() => goTab('map')}
                  onBack={back}
                />
              )}
              {screen === 'tickets' && <TicketsView onBack={back} onExplore={() => goTab('home')} />}
              {screen === 'notifications' && <EmptySecondaryView kind="notifications" onBack={back} />}
              {screen === 'help' && <EmptySecondaryView kind="help" onBack={back} />}
              {screen === 'language' && <LanguageView language={language} onLanguage={setLanguage} onBack={back} />}
            </div>
          </main>
          {showNav && <MobileNav currentTab={tab} onTab={goTab} labels={t} />}
          {toast && (
            <div className="toast" role="status">
              <Check size={16} aria-hidden="true" />
              <span>{toast}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
