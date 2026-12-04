import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, CalendarDays, Check, Copy,
  ChevronDown, ChevronRight, CircleHelp, Clock3, Compass, ExternalLink, Globe2,
  Info, LocateFixed, Map as MapGlyph, MapPin, Moon, Navigation, Search,
  Send, Settings, Share2, ShieldCheck, SlidersHorizontal, Sparkles, Sun, Ticket,
  WalletCards, UserRound, X,
} from 'lucide-react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { copy, dayPlan, demoSeed, languages, places, seasonalFestival, travelPhrases, type Place, type SupportedCopy } from './data';
import 'leaflet/dist/leaflet.css';

type Tab = 'home' | 'map' | 'guide' | 'wallet' | 'profile';
type Screen = Tab | 'welcome' | 'detail' | 'search' | 'settings' | 'passport' | 'itinerary' | 'tickets' | 'notifications' | 'help' | 'language' | 'categories' | 'phrasebook';
type ChatLine = { role: 'guide' | 'traveler'; text: string; placeIds?: string[] };
const STORE = {
  // Keep the existing storage namespace so the ARO rebrand preserves local demo data.
  onboarding: 'qadam.onboarding.v1', tab: 'qadam.tab.v1', lang: 'qadam.language.v1',
  theme: 'qadam.theme.v1', saved: 'qadam.saved.v1', visited: 'qadam.visited.v1',
  itinerary: 'qadam.itinerary.v1', itineraryIds: 'qadam.itineraryIds.v1', privacy: 'qadam.privacy.v1', searches: 'qadam.searches.v1',
  chat: 'qadam.chat.v1', walletBudget: 'qadam.walletBudget.v1', walletDays: 'qadam.walletDays.v1', demoSeedLoaded: 'qadam.demoSeedLoaded.v1',
};
const tabs: { id: Tab; labelKey: keyof typeof copy.en; Icon: typeof Compass }[] = [
  { id: 'home', labelKey: 'explore', Icon: Compass },
  { id: 'map', labelKey: 'map', Icon: MapGlyph },
  { id: 'guide', labelKey: 'guide', Icon: Sparkles },
  { id: 'wallet', labelKey: 'wallet', Icon: WalletCards },
  { id: 'profile', labelKey: 'profile', Icon: UserRound },
];
const homeStories = [
  { id: 'valley', placeId: 'babur-park', kicker: 'A PLACE TO BEGIN', location: 'FERGANA VALLEY · NAMANGAN', title: 'Let the valley\nset the pace.', action: 'Begin with the city', image: '/assets/editorial/fergana-spring.png', alt: 'Spring orchards and mountains in the Fergana Valley', artNote: 'FERGANA VALLEY · EDITORIAL LANDSCAPE', illustration: false },
  { id: 'heritage', placeId: 'mulla-qirgiz-madrasah', kicker: 'HISTORY IN EVERY TILE', location: 'NAMANGAN · OLD CITY', title: 'A story written\nin blue.', action: 'Explore the madrasah', image: '/assets/sayohat/namangan-architecture-illustration.jpg', alt: 'Illustrative architectural artwork inspired by Central Asian tilework', artNote: 'ILLUSTRATIVE ARTWORK · NOT A SITE PHOTOGRAPH', illustration: true },
  { id: 'festival', placeId: 'afsonalar-vodiysi', kicker: 'A CITY THAT BLOOMS', location: 'NAMANGAN · SPRING', title: 'Make room for\na little wonder.', action: 'Explore the festival', image: '/assets/sayohat/flower-park-illustration.jpg', alt: 'Illustrative flower park artwork', artNote: 'ILLUSTRATIVE ARTWORK · FESTIVAL DATES VARY', illustration: true },
];
const homeDiscoveryIds = ['mulla-qirgiz-madrasah', 'afsonalar-vodiysi', 'chust-craft-quarter', 'chodak-village'];
function readStored<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value) as T; }
  catch { return fallback; }
}
function readDemoList(key: string, fallback: string[]) {
  const stored = readStored<string[] | null>(key, null);
  const sampleInitialized = readStored(STORE.demoSeedLoaded, false);
  if (!Array.isArray(stored) || (!sampleInitialized && stored.length === 0)) return fallback;
  return stored;
}
function persist(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be disabled */ }
}
function cx(...parts: Array<string | false | undefined>) { return parts.filter(Boolean).join(' '); }

function Brand({ compact = false }: { compact?: boolean }) {
  return <span className={cx('brand', compact && 'brand--compact')} aria-label='ARO'>
    <span className='brand-mark' aria-hidden='true'><span>A</span></span>{!compact && <span className='brand-name'>ARO</span>}
  </span>;
}

export default function App() {
  const [tab, setTab] = useState<Tab>(() => readStored(STORE.tab, 'home'));
  const [screen, setScreen] = useState<Screen>(() => readStored(STORE.onboarding, false) ? readStored<Tab>(STORE.tab, 'home') : 'welcome');
  const [previous, setPrevious] = useState<Screen>('home');
  const [selectedId, setSelectedId] = useState(places[0].id);
  const [language, setLanguage] = useState(() => readStored(STORE.lang, 'en'));
  const [theme, setTheme] = useState<'light' | 'dark'>(() => readStored(STORE.theme, 'light'));
  const [saved, setSaved] = useState<string[]>(() => readDemoList(STORE.saved, demoSeed.savedPlaceIds));
  const [visited, setVisited] = useState<string[]>(() => readDemoList(STORE.visited, demoSeed.visitedPlaceIds));
  const [itineraryIds, setItineraryIds] = useState<string[]>(() => readDemoList(STORE.itineraryIds, readStored(STORE.itinerary, false) ? dayPlan : demoSeed.itineraryPlaceIds));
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

  useEffect(() => { persist(STORE.tab, tab); }, [tab]);
  useEffect(() => { persist(STORE.lang, language); }, [language]);
  useEffect(() => { persist(STORE.theme, theme); }, [theme]);
  useEffect(() => { persist(STORE.saved, saved); }, [saved]);
  useEffect(() => { persist(STORE.visited, visited); }, [visited]);
  useEffect(() => { persist(STORE.itineraryIds, itineraryIds); }, [itineraryIds]);
  useEffect(() => { persist(STORE.privacy, personalization); }, [personalization]);
  useEffect(() => { persist(STORE.searches, recent.slice(0, 6)); }, [recent]);
  useEffect(() => { persist(STORE.chat, chat); }, [chat]);
  useEffect(() => { persist(STORE.walletBudget, budget); }, [budget]);
  useEffect(() => { persist(STORE.walletDays, days); }, [days]);
  useEffect(() => { persist(STORE.demoSeedLoaded, true); }, []);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); setSearchQuery(''); setPrevious(screen); setScreen('search');
      }
      if (event.key === 'Escape' && screen === 'search') setScreen(previous);
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [screen, previous]);

  function notify(text: string) {
    setToast(text); window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2700);
  }
  function goTab(next: Tab) {
    setTab(next); setScreen(next); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function open(next: Screen) {
    setPrevious(screen); setScreen(next); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function back() {
    setScreen(previous === 'welcome' ? 'home' : previous);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function enter() {
    persist(STORE.onboarding, true); setTab('home'); setScreen('home');
  }
  function toggleSaved(id: string) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    const item = places.find((candidate) => candidate.id === id);
    notify(next.includes(id) ? (item?.name ?? 'Place') + ' saved' : 'Removed from saved places');
  }
  function toggleVisited(id: string) {
    const next = visited.includes(id) ? visited.filter((item) => item !== id) : [...visited, id];
    setVisited(next); notify(next.includes(id) ? 'Added to your travel passport' : 'Removed from your travel passport');
  }
  function openPlace(id: string) { setSelectedId(id); open('detail'); }
  function mapToPlace(item: Place) {
    setTab('map'); setPrevious('map'); setSelectedId(item.id); setScreen('map');
    if (!item.coordinates) notify('A precise map pin is not available for this place yet');
  }
  function launchSearch(query = searchQuery) {
    const cleaned = query.trim();
    if (cleaned) setRecent((items) => [cleaned, ...items.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())]);
    setSearchQuery(cleaned);
    if (screen !== 'search') open('search');
  }
  function saveDay(ids: string[] = dayPlan) {
    const next = [...new Set([...itineraryIds, ...ids])];
    setItineraryIds(next); notify('Places added to your trip');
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
  async function sharePlace(item: Place) {
    try {
      if (navigator.share) await navigator.share({ title: item.name, text: item.short, url: window.location.href });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(item.name + ' · ' + item.short); notify('Place details copied'); }
      else notify('Sharing is unavailable in this browser');
    } catch { /* dismissing the system share sheet is expected */ }
  }
  function askGuide(value = chatInput) {
    const prompt = value.trim();
    if (!prompt) return;
    const lower = prompt.toLowerCase();
    let answer = 'This preview uses a small set of checked Namangan guide notes. Try asking about the city centre, the museum, or a day trip to Axsikent.';
    let ids: string[] = [];
    const namedPlace = places.find((item) => lower.includes(item.name.toLowerCase()) || item.name.toLowerCase().split(/\s+/).some((token) => token.length > 4 && lower.includes(token)));
    if (namedPlace) {
      answer = namedPlace.description + ' Please check local notices for current opening and access details.';
      ids = [namedPlace.id];
    } else if (/(extra|day trip|axsikent|outside|regional|chodak|chust)/.test(lower)) {
      answer = 'For a slower regional day, consider Axsikent. This guide has a place note and map location, but no live transport, opening, or access information. Please check locally before setting out.';
      ids = ['axsikent'];
    } else if (/(history|museum|heritage|mausoleum|park|centre|center|nearby|near)/.test(lower)) {
      answer = 'The tourism overview groups Babur Park, the Namangani Mausoleum, the National Library and the Museum of Local Lore in central Namangan. It describes the latter sites as across the road from the park. Current hours and visitor details are not verified here.';
      ids = ['babur-park', 'namangani-mausoleum', 'local-lore-museum'];
    } else if (/(plan|itinerary|walk|route|day)/.test(lower)) {
      answer = 'A calm starting outline is Babur Park, followed by the nearby Namangani Mausoleum and Museum of Local Lore. The source places these across the road from one another; this preview does not calculate a walking route or travel time.';
      ids = dayPlan;
    }
    setChat((items) => [...items, { role: 'traveler', text: prompt }, { role: 'guide', text: answer, placeIds: ids }]);
    setChatInput('');
  }

  return <div className={cx('app', theme === 'dark' && 'theme-dark')}>
    {screen === 'welcome' ? <Welcome onContinue={enter} onLanguage={() => open('language')} /> : <>
      <aside className='desktop-rail'>
        <div className='rail-brand'><Brand /></div>
        <nav className='rail-nav' aria-label='Primary navigation'>{tabs.map(({ id, labelKey, Icon }) =>
          <button key={id} className={cx('rail-link', screen === id && 'is-active')} onClick={() => goTab(id)} aria-current={screen === id ? 'page' : undefined}>
            <Icon size={19} strokeWidth={1.8} /><span>{t[labelKey]}</span>
          </button>)}</nav>
        <div className='rail-bottom'><button className='rail-link' onClick={() => open('settings')}><Settings size={18} /><span>Settings</span></button>
          <div className='rail-location'><span className='location-dot' />Namangan, Uzbekistan</div><span className='rail-footnote'>A local guide preview</span></div>
      </aside>
      <main className={cx('main-shell', screen === 'map' && 'main-shell--map')}>
        <header className='mobile-header'>
          <button className='brand-button' onClick={() => goTab('home')} aria-label='ARO home'><Brand /></button>
          <button className='city-switch' onClick={() => notify('Namangan is the current guide city')} aria-label='Current city: Namangan'><MapPin size={14} />Namangan<ChevronDown size={14} /></button>
          <div className='mobile-header-actions'><button className='icon-button' aria-label='Search' onClick={() => launchSearch('')}><Search size={18} /></button><button className='icon-button' aria-label='Settings' onClick={() => open('settings')}><Settings size={18} /></button></div>
        </header>
        <div className='page-frame'>
          {screen === 'home' && <Home t={t} saved={saved} itinerarySaved={itinerarySaved} onSearch={() => launchSearch('')} onPlace={openPlace} onSave={toggleSaved} onTab={goTab} onCategories={() => open('categories')} onItinerary={() => open('itinerary')} onGuide={() => goTab('guide')} />}
          {screen === 'categories' && <CategoryScreen saved={saved} onSave={toggleSaved} onPlace={openPlace} onBack={back} />}
          {screen === 'phrasebook' && <PhrasebookScreen onBack={back} onToast={notify} />}
          {screen === 'map' && <MapScreen selectedId={selectedId} saved={saved} onSelect={setSelectedId} onOpen={openPlace} onSave={toggleSaved} onToast={notify} />}
          {screen === 'guide' && <Guide chat={chat} input={chatInput} onInput={setChatInput} onSend={askGuide} onPlace={openPlace} onSavePlan={saveDay} tripIds={itineraryIds} onToast={notify} />}
          {screen === 'wallet' && <WalletScreen budget={budget} days={days} onBudget={setBudget} onDays={setDays} onTickets={() => open('tickets')} onToast={notify} />}
          {screen === 'profile' && <ProfileScreen saved={saved} visited={visited} itinerarySaved={itinerarySaved} onLoadDemo={loadDemoData} onPhrasebook={() => open('phrasebook')} onSettings={() => open('settings')} onPassport={() => open('passport')} onItinerary={() => open('itinerary')} onTickets={() => open('tickets')} onHelp={() => open('help')} onNotifications={() => open('notifications')} onPlace={openPlace} />}
          {screen === 'detail' && <PlaceDetail place={place} isSaved={saved.includes(place.id)} isVisited={visited.includes(place.id)} onBack={back} onSave={() => toggleSaved(place.id)} onVisited={() => toggleVisited(place.id)} onShare={() => sharePlace(place)} onMap={() => mapToPlace(place)} onGuide={() => { setPrevious('detail'); setScreen('guide'); setChatInput('Tell me about ' + place.name); }} />}
          {screen === 'search' && <SearchScreen query={searchQuery} onQuery={setSearchQuery} recent={recent} onSearch={launchSearch} onPlace={openPlace} onBack={back} onClear={() => setRecent([])} />}
          {screen === 'settings' && <SettingsScreen theme={theme} onTheme={setTheme} language={language} onLanguage={() => open('language')} personalization={personalization} onPersonalization={setPersonalization} onBack={back} onToast={notify} />}
          {screen === 'passport' && <PassportScreen visited={visited} saved={saved} onPlace={openPlace} onBack={back} />}
          {screen === 'itinerary' && <ItineraryScreen saved={itinerarySaved} placeIds={itineraryIds} onSave={() => saveDay(dayPlan)} onPlace={openPlace} onMap={() => goTab('map')} onBack={back} />}
          {screen === 'tickets' && <TicketsScreen onBack={back} onExplore={() => goTab('home')} />}
          {screen === 'notifications' && <EmptySecondary kind='notifications' onBack={back} />}
          {screen === 'help' && <EmptySecondary kind='help' onBack={back} />}
          {screen === 'language' && <LanguageScreen language={language} onLanguage={setLanguage} onBack={back} />}
        </div>
      </main>
      {showNav && <><div className='desktop-utility'><button className='icon-button' onClick={() => launchSearch('')} aria-label='Search'><Search size={18} /></button><button className='icon-button' onClick={() => open('settings')} aria-label='Settings'><Settings size={18} /></button></div>
        <MobileNav currentTab={tab} onTab={goTab} labels={t} /></>}
      {toast && <div className='toast' role='status'><Check size={16} />{toast}</div>}
    </>}
  </div>;
}

function Welcome({ onContinue, onLanguage }: { onContinue: () => void; onLanguage: () => void }) {
  return <main className='welcome-screen'><div className='welcome-backdrop' /><div className='welcome-top'><Brand /><button className='language-trigger' onClick={onLanguage}><Globe2 size={16} />English<ChevronDown size={14} /></button></div>
    <div className='welcome-copy'><span className='eyebrow'>A NEW WAY TO FIND YOUR WAY</span><h1>Take the long way.<br /><em>Find more.</em></h1>
      <p>Local stories, thoughtful places, and a little more room to wander through Namangan.</p><button className='primary-button welcome-cta' onClick={onContinue}>Explore as a guest <ArrowRight size={17} /></button><span className='welcome-caption'>No account needed to look around</span></div>
    <div className='welcome-bottom'><span>Made for curious days in Uzbekistan</span><span>Namangan · Uzbekistan</span></div>
  </main>;
}

function Home({ t, saved, itinerarySaved, onSearch, onPlace, onSave, onTab, onCategories, onItinerary, onGuide }: {
  t: typeof copy.en; saved: string[]; itinerarySaved: boolean; onSearch: () => void; onPlace: (id: string) => void;
  onSave: (id: string) => void; onTab: (tab: Tab) => void; onCategories: () => void; onItinerary: () => void; onGuide: () => void;
}) {
  const [storyIndex, setStoryIndex] = useState(0);
  const story = homeStories[storyIndex];
  const storyPlace = places.find((item) => item.id === story.placeId) ?? places[0];
  const discoveries = homeDiscoveryIds.map((id) => places.find((item) => item.id === id)).filter((item): item is Place => Boolean(item));
  const moveStory = (offset: number) => setStoryIndex((current) => (current + offset + homeStories.length) % homeStories.length);
  return <div className='home-page page-enter'>
    <section className='home-intro'><div><span className='eyebrow'>{t.local.toUpperCase()}</span><h1>{t.homeTitle}</h1><p>{t.homeText}</p></div>
      <button className='search-launch' onClick={onSearch} aria-label='Search destinations and local guide'><Search size={19} /><span>Where would you like to go?</span><span className='search-key'>Ctrl / ⌘ K</span></button></section>
    <section className='hero-card' aria-label='Featured Namangan stories'><img key={story.id + '-image'} src={story.image} alt={story.alt} /><div className='hero-shade' />
      <div className='hero-topline'><span className='hero-kicker'>{story.kicker}</span><button className={cx('hero-bookmark', saved.includes(storyPlace.id) && 'is-saved')} onClick={() => onSave(storyPlace.id)} aria-label={saved.includes(storyPlace.id) ? 'Remove ' + storyPlace.name + ' from saved places' : 'Save ' + storyPlace.name}><Bookmark size={18} fill={saved.includes(storyPlace.id) ? 'currentColor' : 'none'} /></button></div>
      <span className='hero-art-note'>{story.artNote}</span>
      <div className='hero-copy' key={story.id + '-copy'} aria-live='polite'><span className='hero-location'><MapPin size={14} /> {story.location}</span><h2>{story.title}</h2><button className='hero-link' onClick={() => onPlace(story.placeId)}>{story.action} <ArrowUpRight size={17} /></button></div>
      <div className='hero-carousel-controls' aria-label='Featured story controls'><button className='hero-arrow' onClick={() => moveStory(-1)} aria-label='Previous featured story'><ArrowLeft size={16} /></button><div className='hero-progress' role='group' aria-label='Choose a featured story'>{homeStories.map((item, index) => <button key={item.id} className={cx(index === storyIndex && 'hero-progress--active')} onClick={() => setStoryIndex(index)} aria-label={'Show featured story ' + (index + 1) + ': ' + item.kicker} aria-pressed={index === storyIndex}><span /></button>)}</div><span className='hero-index'>{String(storyIndex + 1).padStart(2, '0')} <i /> {String(homeStories.length).padStart(2, '0')}</span><button className='hero-arrow' onClick={() => moveStory(1)} aria-label='Next featured story'><ArrowRight size={16} /></button></div>
    </section>
    <ScrollReveal className='home-discovery-reveal' delay={60}><section className='home-discovery'><div className='section-heading'><div><span className='eyebrow'>A FEW STORIES FOR YOUR MAP</span><h2>Pick a direction. Find a story.</h2></div><button className='text-action' onClick={onCategories}>All places <ArrowRight size={15} /></button></div>
      <div className='home-discovery-row'>{discoveries.map((item) => <HomeStoryCard key={item.id} place={item} saved={saved.includes(item.id)} onOpen={() => onPlace(item.id)} onSave={() => onSave(item.id)} />)}</div></section></ScrollReveal>
    <ScrollReveal className='home-lower-reveal' delay={100}><div className='home-lower-grid'><div className='home-main-column'>
      <section className='section-block civic-section'><div className='section-heading'><div><span className='eyebrow'>A LITTLE LOCAL CONTEXT</span><h2>{t.nearby}</h2></div><button className='text-action' onClick={() => onTab('map')}>Open map <ArrowRight size={15} /></button></div>
        <p className='section-intro'>Three stops the national tourism guide groups around Babur Park. Check opening details locally before you set out.</p>
        <div className='place-list'>{places.slice(0, 3).map((item, index) => <PlaceRow key={item.id} place={item} index={index + 1} saved={saved.includes(item.id)} onOpen={() => onPlace(item.id)} onSave={() => onSave(item.id)} />)}</div></section>
      <button className='regional-card' onClick={() => onPlace('axsikent')}><img src='/assets/editorial/fergana-spring.png' alt='' /><span className='regional-shade' /><span className='regional-credit'>VALLEY LANDSCAPE · EDITORIAL</span><span className='regional-eyebrow'>BEYOND THE CITY</span><strong>Axsikent</strong><span className='regional-link'>A day trip to look into <ArrowUpRight size={15} /></span></button>
      </div><aside className='home-side-column'><section className='guide-invite'><span className='invite-icon'><Sparkles size={19} /></span><span className='eyebrow'>YOUR LOCAL GUIDE</span><h3>Curious about<br />something nearby?</h3><p>Ask a question and get an answer from the places in this guide.</p><button onClick={onGuide}>Ask the guide <ArrowRight size={15} /></button><small>Preview · curated notes, no live AI connection</small></section>
        <section className='plan-teaser'><div className='plan-teaser-top'><span className='eyebrow'>A DAY, AT YOUR PACE</span><CalendarDays size={18} /></div><h3>A gentle city day</h3><p>Babur Park and nearby cultural stops, with time left to wander.</p><div className='plan-mini-stops'><i /><i /><i /><b>3 nearby places</b></div><button className='outline-button' onClick={onItinerary}>{itinerarySaved ? 'Open your saved day' : 'Shape this day'}<ArrowRight size={15} /></button></section>
      </aside></div></ScrollReveal>
    <ScrollReveal className='home-festival-reveal' delay={140}><section className='home-festival'><div className='home-festival-art'><img src='/assets/sayohat/flower-park-illustration.jpg' alt='' /><span className='image-origin-label'>Illustrative artwork</span></div><div className='home-festival-copy'><span className='eyebrow'>{seasonalFestival.label}</span><h2>{seasonalFestival.title}</h2><p>{seasonalFestival.description}</p><span className='home-festival-status'>{seasonalFestival.status}</span><div className='home-festival-actions'><button className='primary-button' onClick={onCategories}>Explore the guide <ArrowRight size={15} /></button><a href={seasonalFestival.sourceUrl} target='_blank' rel='noreferrer'>Official calendar <ExternalLink size={14} /></a></div></div></section></ScrollReveal>
    <p className='source-note'><Info size={14} />Local details are sourced; live availability, access, hours and prices are not connected.</p>
  </div>;
}

function ScrollReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <div className={cx('scroll-reveal', 'scroll-reveal--visible', className)} style={{ animationDelay: delay + 'ms' }}>{children}</div>;
}

function HomeStoryCard({ place, saved, onOpen, onSave }: { place: Place; saved: boolean; onOpen: () => void; onSave: () => void }) {
  const image = place.image ?? '/assets/editorial/fergana-spring.png';
  const origin = place.imageKind === 'illustration' ? 'ILLUSTRATIVE ARTWORK' : place.imageKind === 'photograph' ? 'PHOTOGRAPH' : 'VALLEY EDITORIAL';
  return <article className='home-story-card'>
    <button className='home-story-open' onClick={onOpen} aria-label={'Explore ' + place.name}>
      <span className='home-story-image'><img src={image} alt='' /><span className='home-story-tags'><span className='home-story-type'>{place.kind.split(' · ')[0]}</span><span className='home-story-origin'>{origin}</span></span></span>
      <span className='home-story-copy'><strong>{place.name}</strong><small>{place.short}</small><span>Explore place <ArrowUpRight size={15} /></span></span>
    </button>
    <button className={cx('home-story-save', saved && 'is-saved')} onClick={onSave} aria-label={saved ? 'Remove ' + place.name + ' from saved places' : 'Save ' + place.name}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} /></button>
  </article>;
}

function CategoryScreen({ saved, onSave, onPlace, onBack }: {
  saved: string[]; onSave: (id: string) => void; onPlace: (id: string) => void; onBack: () => void;
}) {
  const [filter, setFilter] = useState('All places');
  const filters = ['All places', 'Heritage', 'Park', 'Museum', 'Archaeological site', 'Nature', 'Culture', 'Crafts', 'Family', 'Events'];
  const matches = places.filter((item) => filter === 'All places' || (filter !== 'Events' && item.kind.toLowerCase().includes(filter.toLowerCase())));
  const showFestival = filter === 'All places' || filter === 'Events';
  return <div className='categories-page page-enter'>
    <button className='back-link' onClick={onBack}><ArrowLeft size={17} /> Back</button>
    <div className='page-heading'><span className='eyebrow'>A CURATED NAMANGAN GUIDE</span><h1>Find a place<br />to pause.</h1><p>Browse city landmarks, local crafts, gardens and regional day trips. Place notes link to their sources.</p></div>
    <div className='map-filter-row category-filter-row' role='group' aria-label='Filter destinations'>{filters.map((item) => <button key={item} className={cx('filter-chip', filter === item && 'filter-chip--active')} onClick={() => setFilter(item)}>{item}</button>)}</div>
    {showFestival && <article className='festival-card'><div className='festival-art'><img src='/assets/sayohat/flower-park-illustration.jpg' alt='' /><span className='image-origin-label'>Illustrative artwork</span><span className='festival-art-mark'><Sparkles size={17} /></span></div><div className='festival-copy'><span className='eyebrow'>{seasonalFestival.label}</span><h2>{seasonalFestival.title}</h2><p>{seasonalFestival.description}</p><small>{seasonalFestival.status}</small><div className='festival-actions'><button className='outline-button' onClick={() => onPlace('babur-park')}>Explore the city <ArrowRight size={15} /></button><a href={seasonalFestival.sourceUrl} target='_blank' rel='noreferrer'>Official calendar <ExternalLink size={14} /></a></div></div></article>}
    <div className='destination-grid'>{matches.map((item) => <DestinationCard key={item.id} place={item} saved={saved.includes(item.id)} onOpen={() => onPlace(item.id)} onSave={() => onSave(item.id)} />)}</div>
    {matches.length === 0 && !showFestival && <div className='empty-inline empty-inline--large'><span className='empty-icon'><Info size={19} /></span><span>No places match this category yet.</span></div>}
    <p className='source-note'><Info size={14} />Some map pins, hours and visitor details are not available. Illustrations are not documentary photographs of named places.</p>
  </div>;
}

function DestinationCard({ place, saved, onOpen, onSave }: { place: Place; saved: boolean; onOpen: () => void; onSave: () => void }) {
  const useValleyEditorial = place.id === 'axsikent';
  const image = useValleyEditorial ? '/assets/editorial/fergana-spring.png' : place.image ?? '/assets/editorial/fergana-spring.png';
  const imageLabel = useValleyEditorial ? 'Valley editorial' : place.imageKind === 'illustration' ? 'Illustrative artwork' : place.imageKind === 'photograph' ? 'Photograph' : 'Valley editorial';
  return <article className='destination-card'><button className='destination-card-main' onClick={onOpen} aria-label={'Open details for ' + place.name}>
    <span className='destination-card-image'><img src={image} alt='' /><span className='destination-kind'>{place.kind.split(' · ')[0]}</span></span>
    <span className='destination-card-copy'><strong>{place.name}</strong><small>{place.short}</small><span className='destination-art-note'>{imageLabel}</span><span className='destination-card-link'>Explore place <ArrowUpRight size={15} /></span></span>
  </button><button className={cx('destination-card-save', saved && 'is-saved')} onClick={onSave} aria-label={saved ? 'Remove ' + place.name + ' from saved places' : 'Save ' + place.name}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /></button></article>;
}

function PhrasebookScreen({ onBack, onToast }: { onBack: () => void; onToast: (text: string) => void }) {
  const [filter, setFilter] = useState('All phrases');
  const filters = ['All phrases', ...new Set(travelPhrases.map((item) => item.category))];
  const phrases = travelPhrases.filter((item) => filter === 'All phrases' || item.category === filter);
  async function copyUzbek(text: string) {
    try {
      if (!navigator.clipboard) { onToast('Copy is not available in this browser'); return; }
      await navigator.clipboard.writeText(text);
      onToast('Uzbek phrase copied');
    } catch { onToast('Copy is not available in this browser'); }
  }
  return <div className='phrasebook-page page-enter'><button className='back-link' onClick={onBack}><ArrowLeft size={17} /> Back</button>
    <div className='page-heading'><span className='eyebrow'>A POCKET PHRASEBOOK</span><h1>A few helpful<br />words.</h1><p>Simple Uzbek phrases with English and Russian translations. Tap the copy button to use one.</p></div>
    <div className='map-filter-row phrase-filter-row' role='group' aria-label='Filter phrases'>{filters.map((item) => <button key={item} className={cx('filter-chip', filter === item && 'filter-chip--active')} onClick={() => setFilter(item)}>{item}</button>)}</div>
    <div className='phrasebook-grid'>{phrases.map((item) => <article className='phrase-card' key={item.english}><div className='phrase-card-top'><span className='eyebrow'>{item.category}</span><button className='icon-button' onClick={() => copyUzbek(item.uzbek)} aria-label={'Copy Uzbek phrase: ' + item.uzbek}><Copy size={17} /></button></div><div className='phrase-line'><small>ENGLISH</small><strong>{item.english}</strong></div><div className='phrase-line phrase-line--uzbek'><small>O‘ZBEKCHA</small><strong lang='uz'>{item.uzbek}</strong></div><div className='phrase-line'><small>РУССКИЙ</small><strong lang='ru'>{item.russian}</strong></div></article>)}</div>
    <p className='source-note'><Info size={14} />A small static phrasebook adapted from the supplied app. It does not translate free-form text.</p>
  </div>;
}

function PlaceRow({ place, index, saved, onOpen, onSave }: { place: Place; index: number; saved: boolean; onOpen: () => void; onSave: () => void }) {
  return <article className='place-row'><button className='place-row-main' onClick={onOpen}><span className='place-number'>0{index}</span><span className='place-row-copy'><strong>{place.name}</strong><small>{place.kind}</small></span><ArrowUpRight size={17} className='place-arrow' /></button>
    <button className={cx('place-save', saved && 'is-saved')} aria-label={saved ? 'Remove ' + place.name + ' from saved places' : 'Save ' + place.name} onClick={onSave}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /></button></article>;
}

function MapFlyTo({ coordinates }: { coordinates: [number, number] }) {
  const map = useMap();
  useEffect(() => { map.flyTo(coordinates, Math.max(map.getZoom(), 12), { duration: 0.55 }); }, [coordinates, map]);
  return null;
}
function MapScreen({ selectedId, saved, onSelect, onOpen, onSave, onToast }: {
  selectedId: string; saved: string[]; onSelect: (id: string) => void; onOpen: (id: string) => void; onSave: (id: string) => void; onToast: (text: string) => void;
}) {
  const [filter, setFilter] = useState('All places');
  const selected = places.find((item) => item.id === selectedId) ?? places[0];
  const filters = ['All places', 'Park', 'Heritage', 'Museum', 'Archaeological site', 'Nature', 'Culture', 'Crafts', 'Family'];
  const matches = places.filter((item) => item.coordinates && (filter === 'All places' || item.kind.toLowerCase().includes(filter.toLowerCase())));
  useEffect(() => {
    if (matches.length > 0 && !matches.some((item) => item.id === selectedId)) onSelect(matches[0].id);
  }, [filter, selectedId, onSelect]);
  function useLocation() {
    if (!navigator.geolocation) { onToast('Location is not available in this browser'); return; }
    navigator.geolocation.getCurrentPosition(() => onToast('Device location was read for this session only'), () => onToast('Location permission was not granted; the map still works'), { timeout: 8000, maximumAge: 60000 });
  }
  function marker(item: Place) {
    return L.divIcon({ className: 'aro-map-marker', html: '<span class="map-marker-dot ' + (item.id === selectedId ? 'map-marker-dot--active' : '') + '"><i></i></span>', iconSize: [32, 38], iconAnchor: [16, 34] });
  }
  return <div className='map-page page-enter'><div className='page-heading map-heading'><div><span className='eyebrow'>ARO · NAMANGAN MAP</span><h1>Find your way.</h1><p>Explore the places in this local guide.</p></div><button className='icon-button' onClick={() => setFilter(filter === 'All places' ? 'Park' : 'All places')} aria-label='Toggle map filters'><SlidersHorizontal size={19} /></button></div>
    <div className='map-filter-row' role='group' aria-label='Filter places on the map'>{filters.map((item) => <button key={item} className={cx('filter-chip', filter === item && 'filter-chip--active')} onClick={() => setFilter(item)}>{item}</button>)}</div>
    <div className='map-frame'><MapContainer className='leaflet-map' center={[40.954, 71.58] as [number, number]} zoom={10} scrollWheelZoom zoomControl={false}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>' url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' />
      {selected.coordinates && <MapFlyTo coordinates={selected.coordinates} />}
      {matches.map((item) => item.coordinates && <Marker key={item.id} position={item.coordinates} icon={marker(item)} eventHandlers={{ click: () => onSelect(item.id) }} />)}
    </MapContainer>
      <div className='map-control-stack'><button className='map-control' onClick={useLocation} aria-label='Use my location'><LocateFixed size={18} /></button><button className='map-control' onClick={() => onToast('Map tiles are provided by OpenStreetMap')} aria-label='Map layer information'><MapGlyph size={18} /></button></div>
      <div className='map-legend'><i className='live-dot' />{matches.length} mapped places</div>
      <div className='map-sheet'><span className='sheet-handle' />{matches.length === 0 ? <div className='map-empty-filter'><h2>No verified map pins for this filter</h2><p>Some places remain available in Search and Explore without a precise mapped location.</p></div> : <><div className='map-sheet-inner'><div><span className='eyebrow'>{selected.kind.toUpperCase()}</span><h2>{selected.name}</h2><p>{selected.short}</p><span className='map-sheet-status'><Info size={13} />Hours and access not verified</span></div><div className='map-sheet-actions'><button className={cx('round-action', saved.includes(selected.id) && 'is-saved')} onClick={() => onSave(selected.id)} aria-label='Save selected place'><Bookmark size={17} fill={saved.includes(selected.id) ? 'currentColor' : 'none'} /></button><button className='round-action' onClick={() => onOpen(selected.id)} aria-label={'Open details for ' + selected.name}><ArrowUpRight size={18} /></button></div></div>
        <div className='map-place-strip'>{matches.map((item) => <button key={item.id} className={cx('map-place-chip', selected.id === item.id && 'map-place-chip--active')} onClick={() => onSelect(item.id)}>{item.name}</button>)}</div></>}</div></div>
    <p className='source-note'><Info size={14} />Map data © OpenStreetMap contributors. Routes and offline maps are not included.</p></div>;
}

function Guide({ chat, input, onInput, onSend, onPlace, onSavePlan, tripIds, onToast }: {
  chat: ChatLine[]; input: string; onInput: (value: string) => void; onSend: (value?: string) => void; onPlace: (id: string) => void; onSavePlan: (ids?: string[]) => void; tripIds: string[]; onToast: (text: string) => void;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [chat]);
  const suggestions = ['What can I see near Babur Park?', 'Plan a calm city day', 'Tell me about Axsikent'];
  return <div className='guide-page page-enter'><div className='page-heading guide-heading'><div><span className='eyebrow'>ARO LOCAL GUIDE · PREVIEW</span><h1>A little local<br />knowledge helps.</h1><p>Ask about the places in this Namangan guide.</p></div><span className='guide-orb'><Sparkles size={24} /></span></div>
    <div className='guide-notice'><Info size={16} /><span>Replies use curated local notes. This preview is not connected to a live AI, voice, or translation service.</span></div>
    <div className='chat-panel'><div className='chat-thread' aria-live='polite'>{chat.map((line, index) => <div key={index} className={cx('chat-line', line.role === 'traveler' && 'chat-line--traveler')}>
      {line.role === 'guide' && <span className='chat-avatar'><Compass size={15} /></span>}<div className='chat-bubble'><p>{line.text}</p>
        {line.placeIds && <div className='chat-place-cards'>{line.placeIds.map((id) => { const item = places.find((candidate) => candidate.id === id); return item ? <button key={id} className='chat-place-card' onClick={() => onPlace(id)}><span><strong>{item.name}</strong><small>{item.kind}</small></span><ArrowUpRight size={16} /></button> : null; })}</div>}
        {line.role === 'guide' && line.placeIds && line.placeIds.length > 0 && <button className='chat-save-plan' onClick={() => onSavePlan(line.placeIds)}>{line.placeIds.every((id) => tripIds.includes(id)) ? <><Check size={14} /> In your trip</> : <><span>＋</span> Add places to my trip</>}</button>}
      </div></div>)}<div ref={endRef} /></div>
      {chat.length === 1 && <div className='prompt-suggestions'><span className='eyebrow'>A FEW IDEAS</span>{suggestions.map((text) => <button key={text} onClick={() => onSend(text)}>{text}<ArrowUpRight size={14} /></button>)}</div>}
      <form className='chat-composer' onSubmit={(event) => { event.preventDefault(); onSend(); }}><label className='sr-only' htmlFor='guide-message'>Ask your local guide</label><input id='guide-message' value={input} onChange={(event) => onInput(event.target.value)} placeholder='Ask about Namangan…' /><button className='composer-info' type='button' onClick={() => onToast('Voice and camera tools are not connected in this preview')} aria-label='Voice and camera are unavailable'><Info size={17} /></button><button className='send-button' type='submit' disabled={!input.trim()} aria-label='Send message'><Send size={17} /></button></form>
      <span className='chat-footnote'>Guide notes are limited to the sources listed in place details.</span></div></div>;
}

function WalletScreen({ budget, days, onBudget, onDays, onTickets, onToast }: {
  budget: string; days: string; onBudget: (value: string) => void; onDays: (value: string) => void; onTickets: () => void; onToast: (text: string) => void;
}) {
  const count = Math.max(1, Number(days) || 1);
  const daily = Number(budget) > 0 ? Math.round(Number(budget) / count) : 0;
  return <div className='wallet-page page-enter'><div className='page-heading'><span className='eyebrow'>TRAVEL WALLET</span><h1>Keep the details<br />in one place.</h1><p>Tickets, plans, and a simple budget note for your trip.</p></div>
    <section className='wallet-card'><div className='wallet-card-top'><Brand compact /><span className='wallet-tag'>TRAVEL NOTES</span></div><div className='wallet-card-copy'><span>YOUR NEXT JOURNEY</span><strong>Namangan</strong><small>Namangan Region · Uzbekistan</small></div><div className='wallet-card-bottom'><span>ARO TRAVEL WALLET</span><span>LOCAL PREVIEW</span></div></section>
    <div className='integration-note'><ShieldCheck size={19} /><span><strong>Payments are not connected</strong><small>This preview does not hold money, store cards, or confirm transactions.</small></span><ArrowUpRight size={16} /></div>
    <div className='wallet-actions'><button onClick={onTickets}><span><Ticket size={19} /></span><b>Tickets & bookings</b><small>View passes and confirmations</small><ChevronRight size={17} /></button><button onClick={() => onToast('Currency rates are not connected; no conversion is shown')}><span><Globe2 size={19} /></span><b>Currency tools</b><small>Exchange rates unavailable</small><ChevronRight size={17} /></button></div>
    <section className='budget-card'><div className='budget-title'><div><span className='eyebrow'>A SIMPLE PLANNING TOOL</span><h2>Split a trip budget</h2></div><span className='budget-symbol'>UZS</span></div><p>Example estimate · editable · not a quote. Divide your own estimate across the days you enter; no exchange rate or spending recommendation is provided.</p>
      <div className='budget-inputs'><label>Trip total (UZS)<input type='number' min='0' inputMode='numeric' value={budget} onChange={(event) => onBudget(event.target.value)} placeholder='Enter an amount' /></label><label>Days<input type='number' min='1' max='90' inputMode='numeric' value={days} onChange={(event) => onDays(event.target.value)} /></label></div>
      {daily > 0 && <div className='budget-result'><span>Simple daily split</span><strong>{daily.toLocaleString('en-US')} <small>UZS / day</small></strong></div>}</section></div>;
}

function ProfileScreen({ saved, visited, itinerarySaved, onLoadDemo, onPhrasebook, onSettings, onPassport, onItinerary, onTickets, onHelp, onNotifications, onPlace }: {
  saved: string[]; visited: string[]; itinerarySaved: boolean; onLoadDemo: () => void; onPhrasebook: () => void; onSettings: () => void; onPassport: () => void; onItinerary: () => void; onTickets: () => void; onHelp: () => void; onNotifications: () => void; onPlace: (id: string) => void;
}) {
  const actions = [
    { label: 'My trip', detail: itinerarySaved ? 'Namangan day outline' : 'Start a Namangan plan', Icon: CalendarDays, onClick: onItinerary },
    { label: 'Pocket phrasebook', detail: 'Uzbek phrases with English and Russian', Icon: Globe2, onClick: onPhrasebook },
    { label: 'Tickets & bookings', detail: 'No bookings in this preview', Icon: Ticket, onClick: onTickets },
    { label: 'Travel passport', detail: visited.length + ' places marked visited', Icon: Compass, onClick: onPassport },
  ];
  return <div className='profile-page page-enter'><div className='page-heading'><span className='eyebrow'>YOUR TRAVEL SPACE</span><h1>A place for<br />your own journey.</h1></div>
    <section className='profile-card'><div className='avatar'><UserRound size={25} /></div><div><strong>Guest traveller</strong><span>Exploring Namangan</span></div><span className='guest-tag'>GUEST</span></section>
    <div className='travel-counts'><div><strong>{saved.length}</strong><span>Saved places</span></div><div><strong>{visited.length}</strong><span>Visited</span></div><div><strong>{itinerarySaved ? 1 : 0}</strong><span>Trip plans</span></div></div>
    <section className='demo-fill-card'><div><span className='eyebrow'>LOCAL PREVIEW · SAMPLE DATA</span><h2>Namangan demo trip</h2><p>Load example saved places, one visited stop, a city itinerary, guide conversation, and an editable 1,200,000 UZS planning estimate. This replaces the current local demo selections.</p></div><button className='outline-button' onClick={onLoadDemo}>Load demo data</button></section>
    <section className='profile-section'><div className='section-heading'><div><span className='eyebrow'>YOUR TRAVEL SPACE</span><h2>Pick up where you left off</h2></div></div><div className='profile-shortcuts'>{actions.map(({ label, detail, Icon, onClick }) => <button key={label} onClick={onClick}><span className='shortcut-icon'><Icon size={19} /></span><span><b>{label}</b><small>{detail}</small></span><ChevronRight size={17} /></button>)}</div></section>
    <section className='profile-section'><div className='section-heading'><div><span className='eyebrow'>SAVED PLACES</span><h2>{saved.length ? 'Keep exploring' : 'Start your own collection'}</h2></div></div>
      {saved.length ? <div className='saved-compact-list'>{saved.map((id) => { const item = places.find((candidate) => candidate.id === id); return item ? <button key={id} onClick={() => onPlace(id)}><Bookmark size={15} fill='currentColor' /><span>{item.name}</span><ArrowUpRight size={15} /></button> : null; })}</div> : <div className='empty-inline'><span className='empty-icon'><Bookmark size={19} /></span><span>Save a place from Explore or the map and it will appear here.</span></div>}</section>
    <section className='settings-list' aria-label='Account settings'><button onClick={onNotifications}><Info size={18} /><span>Notifications</span><ChevronRight size={17} /></button><button onClick={onSettings}><Settings size={18} /><span>Preferences & privacy</span><ChevronRight size={17} /></button><button onClick={onHelp}><CircleHelp size={18} /><span>Help and about</span><ChevronRight size={17} /></button></section><p className='profile-footnote'>ARO preview · Saved places and preferences stay in this browser.</p></div>;
}

function PlaceDetail({ place, isSaved, isVisited, onBack, onSave, onVisited, onShare, onMap, onGuide }: {
  place: Place; isSaved: boolean; isVisited: boolean; onBack: () => void; onSave: () => void; onVisited: () => void; onShare: () => void; onMap: () => void; onGuide: () => void;
}) {
  const image = place.image ?? '/assets/editorial/fergana-spring.png';
  const imageAlt = place.imageKind === 'photograph' ? 'Photograph of Axsikent archaeological remains' : place.imageKind === 'illustration' ? 'Illustrative artwork; not a photograph of this place' : 'Fergana Valley editorial landscape; not a photograph of this place';
  const imageCaption = place.imageKind === 'photograph' ? 'AXSIKENT · PHOTO BY ABULAZIZ XASANOV · CC BY-SA 4.0' : place.imageKind === 'illustration' ? 'ILLUSTRATION · NOT A SITE PHOTOGRAPH' : 'FERGANA VALLEY · EDITORIAL LANDSCAPE';
  return <article className='detail-page page-enter'><div className='detail-hero'><img src={image} alt={imageAlt} /><div className='detail-hero-shade' />
      <div className='detail-controls'><button className='floating-control' onClick={onBack} aria-label='Back'><ArrowLeft size={19} /></button><div><button className={cx('floating-control', isSaved && 'is-saved')} onClick={onSave} aria-label={isSaved ? 'Unsave place' : 'Save place'}><Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} /></button><button className='floating-control' onClick={onShare} aria-label='Share place'><Share2 size={18} /></button></div></div>
      <span className='detail-hero-caption'>{imageCaption}</span></div>
    <div className='detail-content'><span className='eyebrow'>{place.kind.toUpperCase()}</span><h1>{place.name}</h1><p className='detail-lede'>{place.short}</p><div className='detail-action-row'><button className='primary-button' onClick={onMap}><Navigation size={16} />{place.coordinates ? 'View on map' : 'Map pin unavailable'}</button><button className={cx('outline-button', isVisited && 'outline-button--selected')} onClick={onVisited}>{isVisited ? <Check size={16} /> : <Compass size={16} />}{isVisited ? 'Visited' : 'Mark visited'}</button></div>
      <section className='detail-section'><h2>A local note</h2><p>{place.description}</p></section><div className='detail-facts'><div><Clock3 size={17} /><span><b>Opening hours</b><small>Not verified in this preview</small></span></div><div><Ticket size={17} /><span><b>Admission</b><small>Not verified in this preview</small></span></div><div><MapPin size={17} /><span><b>Location</b><small>{place.coordinates ? 'OpenStreetMap pin available' : 'A precise pin is not listed'}</small></span></div></div>
      <section className='detail-source'><div><span className='eyebrow'>SOURCE</span><strong>{place.sourceLabel}</strong></div><a href={place.sourceUrl} target='_blank' rel='noreferrer' aria-label='Open source in a new tab'><ExternalLink size={16} /></a></section>
      {place.imageKind === 'photograph' && <p className='photo-attribution'>Photo by Abulaziz Xasanov · <a href='https://creativecommons.org/licenses/by-sa/4.0/' target='_blank' rel='noreferrer'>CC BY-SA 4.0</a> · <a href={place.sourceUrl} target='_blank' rel='noreferrer'>Wikimedia Commons source</a></p>}
      <button className='guide-detail-link' onClick={onGuide}><span><Sparkles size={17} /> Ask the local guide about this place</span><ArrowRight size={16} /></button><p className='detail-limit'><Info size={14} />Hours, access, prices, reviews and current route information have not been verified.</p></div></article>;
}

function SearchScreen({ query, onQuery, recent, onSearch, onPlace, onBack, onClear }: {
  query: string; onQuery: (value: string) => void; recent: string[]; onSearch: (query?: string) => void; onPlace: (id: string) => void; onBack: () => void; onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);
  const results = useMemo(() => {
    const value = query.trim().toLowerCase();
    return value ? places.filter((item) => (item.name + ' ' + item.kind + ' ' + item.short).toLowerCase().includes(value)) : places;
  }, [query]);
  return <div className='search-page page-enter'><button className='back-link' onClick={onBack}><ArrowLeft size={17} /> Back</button><div className='search-screen-heading'><span className='eyebrow'>UNIVERSAL SEARCH</span><h1>Find a place<br />or a little context.</h1></div>
    <form className='search-box' onSubmit={(event) => { event.preventDefault(); onSearch(query); }}><Search size={20} /><input ref={inputRef} value={query} onChange={(event) => onQuery(event.target.value)} placeholder='Try Axsikent or a museum' aria-label='Search the local guide' />{query && <button type='button' onClick={() => onQuery('')} aria-label='Clear search'><X size={17} /></button>}</form>
    {!query && recent.length > 0 && <section className='recent-searches'><div className='section-heading'><h2>Recent searches</h2><button onClick={onClear}>Clear</button></div>{recent.slice(0, 4).map((item) => <button key={item} onClick={() => { onQuery(item); onSearch(item); }}><Clock3 size={15} />{item}<ArrowUpRight size={14} /></button>)}</section>}
    <section className='search-results'><span className='eyebrow'>{query ? results.length + ' GUIDE RESULTS' : 'NAMANGAN GUIDE'}</span>{results.length ? results.map((item) => <button key={item.id} className='search-result-row' onClick={() => onPlace(item.id)}><span className='search-result-icon'><MapPin size={17} /></span><span><strong>{item.name}</strong><small>{item.kind}</small></span><ArrowUpRight size={16} /></button>) : <div className='search-empty'><Search size={22} /><h2>No guide match yet</h2><p>This local preview covers a small set of Namangan places. Try a different name.</p></div>}</section></div>;
}

function SettingsScreen({ theme, onTheme, language, onLanguage, personalization, onPersonalization, onBack, onToast }: {
  theme: 'light' | 'dark'; onTheme: (value: 'light' | 'dark') => void; language: string; onLanguage: () => void; personalization: boolean; onPersonalization: (value: boolean) => void; onBack: () => void; onToast: (text: string) => void;
}) {
  return <div className='settings-page page-enter'><button className='back-link' onClick={onBack}><ArrowLeft size={17} /> Back</button><div className='page-heading'><span className='eyebrow'>PREFERENCES</span><h1>Make it<br />feel like yours.</h1><p>These settings are stored in this browser.</p></div>
    <section className='settings-group'><span className='eyebrow'>APPEARANCE</span><div className='setting-row'><span className='setting-icon'>{theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}</span><span><b>Appearance</b><small>{theme === 'light' ? 'Light' : 'Dark'} mode</small></span><div className='segmented-control' role='group' aria-label='Appearance'><button className={theme === 'light' ? 'selected' : ''} onClick={() => onTheme('light')} aria-label='Light appearance'><Sun size={15} /></button><button className={theme === 'dark' ? 'selected' : ''} onClick={() => onTheme('dark')} aria-label='Dark appearance'><Moon size={15} /></button></div></div>
      <button className='setting-row setting-button' onClick={onLanguage}><span className='setting-icon'><Globe2 size={18} /></span><span><b>Language</b><small>{languages.find((item) => item.id === language)?.native ?? 'English'}</small></span><ChevronRight size={18} /></button></section>
    <section className='settings-group'><span className='eyebrow'>PRIVACY</span><div className='setting-row'><span className='setting-icon'><Sparkles size={18} /></span><span><b>Local personalization</b><small>Use saved places for in-app suggestions</small></span><button role='switch' aria-checked={personalization} className={cx('toggle', personalization && 'toggle--on')} onClick={() => onPersonalization(!personalization)}><i /></button></div>
      <button className='setting-row setting-button' onClick={() => onToast('No location history is stored by this preview')}><span className='setting-icon'><MapPin size={18} /></span><span><b>Location history</b><small>No location history stored</small></span><ChevronRight size={18} /></button><button className='setting-row setting-button' onClick={() => onToast('No guide conversation is sent to a server')}><span className='setting-icon'><ShieldCheck size={18} /></span><span><b>Guide conversation</b><small>Messages stay in this page session</small></span><ChevronRight size={18} /></button></section>
    <section className='settings-group'><span className='eyebrow'>THIS PREVIEW</span><button className='setting-row setting-button' onClick={() => onToast('Offline downloads are not available yet')}><span className='setting-icon'><Info size={18} /></span><span><b>Offline places</b><small>Not available in this version</small></span><ChevronRight size={18} /></button><button className='setting-row setting-button' onClick={() => onToast('Account deletion is unavailable without an account service')}><span className='setting-icon'><CircleHelp size={18} /></span><span><b>Account & data</b><small>Guest preview · no account exists</small></span><ChevronRight size={18} /></button></section>
    <p className='settings-footnote'>There is no server account, location history, or connected third-party service.</p></div>;
}

function LanguageScreen({ language, onLanguage, onBack }: { language: string; onLanguage: (value: string) => void; onBack: () => void }) {
  return <div className='language-page page-enter'><button className='back-link' onClick={onBack}><ArrowLeft size={17} /> Back</button><div className='page-heading'><span className='eyebrow'>LANGUAGE</span><h1>Travel in<br />your own words.</h1><p>Choose a language for core app navigation and discovery headings.</p></div><div className='language-options'>{languages.map((item) => <button key={item.id} className={cx('language-option', language === item.id && 'language-option--active')} onClick={() => { onLanguage(item.id); onBack(); }}><span><strong>{item.native}</strong><small>{item.label}</small></span>{language === item.id && <Check size={18} />}</button>)}</div><p className='settings-footnote'>Full translations for all local content are still in progress.</p></div>;
}

function PassportScreen({ visited, saved, onPlace, onBack }: { visited: string[]; saved: string[]; onPlace: (id: string) => void; onBack: () => void }) {
  return <div className='passport-page page-enter'><button className='back-link' onClick={onBack}><ArrowLeft size={17} /> Back to profile</button><div className='passport-cover'><span className='passport-stamp'><Compass size={26} /></span><span className='eyebrow'>ARO · TRAVEL COLLECTION</span><h1>Places<br />leave a mark.</h1><p>A personal collection of places you choose to mark as visited.</p><div className='passport-cover-bottom'><span>YOUR COLLECTION</span><span>{visited.length} / {places.length}</span></div></div>
    <section className='passport-list'><div className='section-heading'><div><span className='eyebrow'>NAMANGAN NOTES</span><h2>Your places</h2></div></div>{places.map((item) => <button key={item.id} onClick={() => onPlace(item.id)} className='passport-place'><span className={cx('passport-check', visited.includes(item.id) && 'passport-check--done')}>{visited.includes(item.id) && <Check size={15} />}</span><span><b>{item.name}</b><small>{visited.includes(item.id) ? 'Marked visited by you' : saved.includes(item.id) ? 'Saved for later' : 'Not visited yet'}</small></span><ArrowUpRight size={15} /></button>)}</section><p className='settings-footnote'>A personal collection, not an official identity document.</p></div>;
}

function ItineraryScreen({ saved, placeIds, onSave, onPlace, onMap, onBack }: { saved: boolean; placeIds: string[]; onSave: () => void; onPlace: (id: string) => void; onMap: () => void; onBack: () => void }) {
  const ids = saved ? placeIds : dayPlan;
  const items = ids.map((id) => places.find((item) => item.id === id)).filter((item): item is Place => Boolean(item));
  return <div className='itinerary-page page-enter'><button className='back-link' onClick={onBack}><ArrowLeft size={17} /> Back</button><div className='page-heading'><span className='eyebrow'>A FLEXIBLE OUTLINE · NAMANGAN</span><h1>One easy<br />city day.</h1><p>A few places the local tourism guide groups around Babur Park. Set your own pace.</p></div><div className='itinerary-notice'><Info size={16} />No opening hours, transport times, or exact walking route are included.</div>
    <section className='route-overview-card' aria-label='Illustrative overview of the day plan'>
      <div className='route-overview-map'><div className='route-map-top'><span>YOUR CITY DAY · NAMANGAN</span><button onClick={onMap}>See map <ArrowUpRight size={14} /></button></div>
        <svg viewBox='0 0 720 300' role='img' aria-label='Schematic connecting three nearby stops, not a walking route'><path className='route-line-shadow' d='M70 218 C132 188 121 92 223 88 S357 185 423 124 S557 53 651 117' /><path className='route-line' d='M70 218 C132 188 121 92 223 88 S357 185 423 124 S557 53 651 117' /><circle cx='70' cy='218' r='15' /><circle cx='223' cy='88' r='15' /><circle cx='423' cy='124' r='15' /></svg>
        <span className='route-stop-label route-stop-label--one'><i />{items[0]?.name}</span><span className='route-stop-label route-stop-label--two'><i />{items[1]?.name}</span><span className='route-stop-label route-stop-label--three'><i />{items[2]?.name}</span>
        <span className='route-map-caption'>SCHEMATIC · NOT TO SCALE</span></div>
      <div className='route-overview-copy'><span className='eyebrow'>THREE PLACES · YOUR OWN PACE</span><h2>A gentle city day</h2><p>Choose a stop below to open its local notes.</p><span className='route-stop-count'><i /><i /><i />{items.length} stops in this outline</span></div>
    </section>
    <div className='itinerary-stops'>{items.map((item, index) => <button key={item.id} className='itinerary-stop' onClick={() => onPlace(item.id)}><span className='stop-index'>0{index + 1}</span><i className='stop-connector' /><span className='stop-copy'><b>{item.name}</b><small>{item.short}</small><small className='stop-time'>Choose your own timing</small></span><ArrowUpRight size={17} /></button>)}</div>
    <div className='itinerary-actions'><button className='primary-button' onClick={onSave}>{saved ? <Check size={16} /> : <span>＋</span>}{saved ? 'Saved to your trip' : 'Save this day'}</button></div>
    <section className='detail-source'><div><span className='eyebrow'>WHY THESE STOPS?</span><strong>Namangan overview · Uzbekistan Travel</strong></div><ExternalLink size={16} /></section></div>;
}

function TicketsScreen({ onBack, onExplore }: { onBack: () => void; onExplore: () => void }) {
  return <div className='tickets-page page-enter'><button className='back-link' onClick={onBack}><ArrowLeft size={17} /> Back</button><div className='page-heading'><span className='eyebrow'>TRAVEL DOCUMENTS</span><h1>Everything for<br />the journey.</h1><p>Bookings and passes can live here when connected.</p></div><div className='empty-tickets'><span className='ticket-illustration'><Ticket size={25} /></span><span className='eyebrow'>NO BOOKINGS YET</span><h2>Your travel documents<br />will gather here.</h2><p>There are no tickets or confirmed bookings in this local preview. ARO is not connected to a booking or payment provider.</p><button className='outline-button' onClick={onExplore}>Explore Namangan <ArrowRight size={16} /></button></div></div>;
}

function EmptySecondary({ kind, onBack }: { kind: 'notifications' | 'help'; onBack: () => void }) {
  const help = kind === 'help';
  return <div className='secondary-page page-enter'><button className='back-link' onClick={onBack}><ArrowLeft size={17} /> Back</button><div className='page-heading'><span className='eyebrow'>{help ? 'HELP & ABOUT' : 'NOTIFICATIONS'}</span><h1>{help ? <>Travel with<br />clear expectations.</> : <>Nothing urgent<br />to interrupt you.</>}</h1><p>{help ? 'ARO is an early Namangan guide prototype.' : 'Travel updates will appear here when a connected service is available.'}</p></div>
    {help ? <div className='help-list'><div><Info size={18} /><span><b>Local guide notes</b><small>Every place detail includes its source.</small></span></div><div><MapGlyph size={18} /><span><b>Map data</b><small>Map tiles and pins come from OpenStreetMap.</small></span></div><div><ShieldCheck size={18} /><span><b>Data in this preview</b><small>Your preferences stay in this browser.</small></span></div></div> : <div className='empty-inline empty-inline--large'><span className='empty-icon'><Info size={19} /></span><span>No notifications in this preview.</span></div>}</div>;
}

function MobileNav({ currentTab, onTab, labels }: { currentTab: Tab; onTab: (tab: Tab) => void; labels: typeof copy.en }) {
  return <nav className='mobile-nav' aria-label='Primary navigation'>{tabs.map(({ id, labelKey, Icon }) => <button key={id} className={cx('mobile-nav-item', currentTab === id && 'mobile-nav-item--active')} onClick={() => onTab(id)} aria-current={currentTab === id ? 'page' : undefined} aria-label={labels[labelKey]}><span className='mobile-nav-icon'><Icon size={19} strokeWidth={currentTab === id ? 2.2 : 1.8} /></span><span>{labels[labelKey]}</span></button>)}</nav>;
}
