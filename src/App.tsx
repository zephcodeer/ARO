import { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { copy, dayPlan, demoSeed, places as basePlaces, travelPhrases as basePhrases, type Place, type SupportedCopy } from './data';
import {
  STORE,
  type ChatLine,
  type PhraseAction,
  type PhraseChangeSummary,
  type Screen,
  type Tab,
  type TravelPace,
  type TravelPhrase,
  type WalletTransaction,
} from './types';
import { DesktopTopBar, MobileHeader, MobileNav } from './components/Navigation';
import { WelcomeView, type OnboardingResult } from './components/WelcomeView';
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

function readStoredPlaces(): Place[] {
  const raw = readStored<unknown>(STORE.customPlaces, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is Place =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as Place).id === 'string' &&
      typeof (item as Place).name === 'string' &&
      typeof (item as Place).short === 'string' &&
      typeof (item as Place).description === 'string',
  );
}

function readStoredPhrases(): TravelPhrase[] {
  const raw = readStored<unknown>(STORE.phrases, null);
  if (!Array.isArray(raw)) return basePhrases;
  const valid = raw.filter(
    (item): item is TravelPhrase =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as TravelPhrase).id === 'string' &&
      typeof (item as TravelPhrase).uzbek === 'string' &&
      typeof (item as TravelPhrase).english === 'string',
  );
  return valid.length > 0 ? valid : basePhrases;
}

function readStoredProfileName(): string {
  try {
    const raw = localStorage.getItem(STORE.profileName);
    if (!raw) return 'Namangan Traveler';
    if (raw.startsWith('"')) {
      const parsed = JSON.parse(raw) as unknown;
      return typeof parsed === 'string' && parsed.trim() ? parsed : 'Namangan Traveler';
    }
    return raw.trim() || 'Namangan Traveler';
  } catch {
    return 'Namangan Traveler';
  }
}

function persist(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be disabled */
  }
}

type GuideApiResponse = {
  reply?: string;
  recommendedPlaceIds?: string[];
  addDestinations?: Place[];
  phraseActions?: PhraseAction[];
  suggestedTripIds?: string[];
  error?: string;
};

export default function App() {
  const [tab, setTab] = useState<Tab>(() => readStored(STORE.tab, 'home'));
  const [screen, setScreen] = useState<Screen>(() =>
    readStored(STORE.onboardingSetup, false) ? readStored<Tab>(STORE.tab, 'home') : 'welcome',
  );
  const [previous, setPrevious] = useState<Screen>('home');
  const [customPlaces, setCustomPlaces] = useState<Place[]>(() => readStoredPlaces());
  const allPlaces = useMemo(() => {
    const baseIds = new Set(basePlaces.map((item) => item.id));
    const uniqueCustom = customPlaces.filter((item) => !baseIds.has(item.id));
    return [...basePlaces, ...uniqueCustom];
  }, [customPlaces]);

  const [phrases, setPhrases] = useState<TravelPhrase[]>(() => readStoredPhrases());
  const [savedPhrases, setSavedPhrases] = useState<string[]>(() => {
    const raw = readStored<unknown>(STORE.savedPhrases, []);
    return Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string') : [];
  });
  const [travelerName, setTravelerName] = useState<string>(() => readStoredProfileName());
  const [travelPace, setTravelPace] = useState<TravelPace>(() => readStored(STORE.travelPace, 'balanced'));

  const [selectedId, setSelectedId] = useState(basePlaces[0].id);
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
  const [pendingGuidePrompt, setPendingGuidePrompt] = useState<string | null>(null);
  const [isGuideGenerating, setIsGuideGenerating] = useState(false);
  const [chat, setChat] = useState<ChatLine[]>(() => readStored(STORE.chat, demoSeed.chat));
  const [budget, setBudget] = useState(() => readStored(STORE.walletBudget, demoSeed.budgetUZS));
  const [days, setDays] = useState(() => readStored(STORE.walletDays, demoSeed.tripDays));
  const [walletEntries, setWalletEntries] = useState<WalletTransaction[]>(() =>
    readStored(STORE.walletEntries, demoSeed.walletEntries),
  );
  const toastTimer = useRef<number | undefined>(undefined);
  const guideAbortRef = useRef<AbortController | null>(null);
  const appRef = useRef<HTMLDivElement>(null);

  const t = copy[(language in copy ? language : 'en') as SupportedCopy];
  const place = allPlaces.find((item) => item.id === selectedId) ?? allPlaces[0];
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
    persist(STORE.customPlaces, customPlaces);
  }, [customPlaces]);
  useEffect(() => {
    persist(STORE.phrases, phrases);
  }, [phrases]);
  useEffect(() => {
    persist(STORE.savedPhrases, savedPhrases);
  }, [savedPhrases]);
  useEffect(() => {
    try {
      localStorage.setItem(STORE.profileName, travelerName);
    } catch {
      /* storage may be disabled */
    }
  }, [travelerName]);
  useEffect(() => {
    persist(STORE.walletBudget, budget);
  }, [budget]);
  useEffect(() => {
    persist(STORE.walletDays, days);
  }, [days]);
  useEffect(() => {
    persist(STORE.walletEntries, walletEntries);
  }, [walletEntries]);
  useEffect(() => {
    persist(STORE.travelPace, travelPace);
  }, [travelPace]);
  useEffect(() => {
    persist(STORE.demoSeedLoaded, true);
  }, []);
  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current);
      guideAbortRef.current?.abort();
    },
    [],
  );

  useEffect(() => {
    let rafId = 0;

    const applyGlassVars = () => {
      rafId = 0;
      const el = appRef.current;
      if (!el) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / 240));
      const isDark = theme === 'dark';
      const glassAlpha = (isDark ? 0.78 + progress * 0.11 : 0.78 + progress * 0.12).toFixed(3);
      const borderAlpha = (isDark ? 0.11 + progress * 0.09 : 0.92 + progress * 0.06).toFixed(3);
      const blurPx = (20 + progress * 10).toFixed(1);
      const satPct = Math.round(180 + progress * 35);
      const shadowOpacity = (isDark ? 0.42 + progress * 0.14 : 0.08 + progress * 0.07).toFixed(3);

      el.style.setProperty(
        '--glass',
        isDark ? `rgba(18, 27, 38, ${glassAlpha})` : `rgba(255, 255, 255, ${glassAlpha})`,
      );
      el.style.setProperty('--glass-border', `rgba(255, 255, 255, ${borderAlpha})`);
      el.style.setProperty('--glass-blur', `${blurPx}px`);
      el.style.setProperty('--glass-sat', `${satPct}%`);
      el.style.setProperty(
        '--glass-shadow',
        `0 ${(12 + progress * 6).toFixed(0)}px ${(34 + progress * 10).toFixed(0)}px rgba(${isDark ? '0, 0, 0' : '15, 32, 54'}, ${shadowOpacity}), 0 2px 8px rgba(${isDark ? '0, 0, 0' : '15, 32, 54'}, ${(isDark ? 0.24 : 0.04).toFixed(2)})`,
      );
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyGlassVars);
      }
    };

    applyGlassVars();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [theme]);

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
    if (screen === 'language' && previous === 'welcome') {
      setScreen('welcome');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setScreen(previous === 'welcome' ? 'home' : previous);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function enter() {
    persist(STORE.onboarding, true);
    persist(STORE.onboardingSetup, true);
    setTab('home');
    setScreen('home');
  }

  function completeOnboarding(result: OnboardingResult) {
    setLanguage(result.language);
    setTravelerName(result.name);
    setTravelPace(result.pace);
    setDays(result.days);
    setBudget(result.budget);
    setPersonalization(result.personalization);
    persist(STORE.onboarding, true);
    persist(STORE.onboardingSetup, true);
    setTab('home');
    setScreen('home');
    notify(
      result.language === 'uz'
        ? `Xush kelibsiz, ${result.name}!`
        : result.language === 'ru'
          ? `Добро пожаловать, ${result.name}!`
          : `Welcome to ARO, ${result.name}`,
    );
  }

  function toggleSaved(id: string) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    const item = allPlaces.find((candidate) => candidate.id === id);
    notify(next.includes(id) ? (item?.name ?? 'Place') + ' saved' : 'Removed from saved places');
  }

  function toggleVisited(id: string) {
    const next = visited.includes(id) ? visited.filter((item) => item !== id) : [...visited, id];
    setVisited(next);
    notify(next.includes(id) ? 'Added to your travel passport' : 'Removed from your travel passport');
  }

  function toggleSavedPhrase(uzbekText: string) {
    setSavedPhrases((prev) => {
      const next = prev.includes(uzbekText) ? prev.filter((item) => item !== uzbekText) : [...prev, uzbekText];
      notify(next.includes(uzbekText) ? 'Phrase saved to favorites' : 'Removed from saved phrases');
      return next;
    });
  }

  function removeCustomPhrase(id: string) {
    const target = phrases.find((item) => item.id === id);
    setPhrases((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      setSavedPhrases((prev) => prev.filter((item) => item !== target.uzbek));
    }
    notify('Phrase removed');
  }

  function resetPhrasesToDefault() {
    setPhrases(basePhrases);
    notify('Phrasebook restored to defaults');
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
    setWalletEntries(demoSeed.walletEntries);
    notify('Sample Namangan trip loaded');
  }

  function clearDemoData() {
    setSaved([]);
    setVisited([]);
    setItineraryIds([]);
    setWalletEntries([]);
    setCustomPlaces([]);
    notify('Saved places and trip selections cleared');
  }

  function stopGuideRequest() {
    guideAbortRef.current?.abort();
    guideAbortRef.current = null;
    setIsGuideGenerating(false);
  }

  function resetChat() {
    stopGuideRequest();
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

  function applyPhraseActions(actions: PhraseAction[]): PhraseChangeSummary[] {
    if (!actions.length) return [];

    let nextPhrases = [...phrases];
    let nextSaved = [...savedPhrases];
    const summaries: PhraseChangeSummary[] = [];

    for (const act of actions) {
      if (act.action === 'reset') {
        nextPhrases = [...basePhrases];
        summaries.push({ action: 'reset', uzbek: 'Default phrasebook restored' });
        continue;
      }

      const matchLower = act.matchText?.trim().toLowerCase() ?? '';
      const findMatchIndex = () => {
        if (!matchLower) return -1;
        return nextPhrases.findIndex(
          (p) =>
            p.uzbek.toLowerCase() === matchLower ||
            p.english.toLowerCase() === matchLower ||
            p.uzbek.toLowerCase().includes(matchLower) ||
            p.english.toLowerCase().includes(matchLower),
        );
      };

      if (act.action === 'add') {
        const uzbek = act.uzbek?.trim();
        const english = act.english?.trim();
        if (!uzbek || !english) continue;
        const russian = act.russian?.trim() || english;
        const category = act.category?.trim() || 'Travel';
        const existingIdx = nextPhrases.findIndex(
          (p) => p.uzbek.toLowerCase() === uzbek.toLowerCase() || p.english.toLowerCase() === english.toLowerCase(),
        );
        if (existingIdx >= 0) {
          nextPhrases[existingIdx] = {
            ...nextPhrases[existingIdx],
            category,
            english,
            uzbek,
            russian,
            isCustom: true,
          };
        } else {
          nextPhrases = [
            {
              id: `phrase-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              category,
              english,
              uzbek,
              russian,
              isCustom: true,
            },
            ...nextPhrases,
          ];
        }
        if (act.saved && !nextSaved.includes(uzbek)) {
          nextSaved = [...nextSaved, uzbek];
        }
        summaries.push({ action: 'add', uzbek, english, category });
      } else if (act.action === 'update') {
        const idx = findMatchIndex();
        if (idx >= 0) {
          const prev = nextPhrases[idx];
          const updatedUzbek = act.uzbek?.trim() || prev.uzbek;
          const updatedEnglish = act.english?.trim() || prev.english;
          const updatedRussian = act.russian?.trim() || prev.russian;
          const updatedCategory = act.category?.trim() || prev.category;
          if (prev.uzbek !== updatedUzbek && nextSaved.includes(prev.uzbek)) {
            nextSaved = nextSaved.map((s) => (s === prev.uzbek ? updatedUzbek : s));
          }
          nextPhrases[idx] = {
            ...prev,
            category: updatedCategory,
            english: updatedEnglish,
            uzbek: updatedUzbek,
            russian: updatedRussian,
            isCustom: true,
          };
          if (act.saved === true && !nextSaved.includes(updatedUzbek)) {
            nextSaved = [...nextSaved, updatedUzbek];
          } else if (act.saved === false) {
            nextSaved = nextSaved.filter((s) => s !== updatedUzbek);
          }
          summaries.push({ action: 'update', uzbek: updatedUzbek, english: updatedEnglish, category: updatedCategory });
        }
      } else if (act.action === 'remove') {
        const idx = findMatchIndex();
        if (idx >= 0) {
          const removed = nextPhrases[idx];
          nextPhrases = nextPhrases.filter((_, index) => index !== idx);
          nextSaved = nextSaved.filter((s) => s !== removed.uzbek);
          summaries.push({ action: 'remove', uzbek: removed.uzbek, english: removed.english });
        }
      } else if (act.action === 'star') {
        const idx = findMatchIndex();
        const targetUzbek = idx >= 0 ? nextPhrases[idx].uzbek : act.uzbek?.trim();
        if (targetUzbek && !nextSaved.includes(targetUzbek)) {
          nextSaved = [...nextSaved, targetUzbek];
          summaries.push({ action: 'star', uzbek: targetUzbek });
        }
      } else if (act.action === 'unstar') {
        const idx = findMatchIndex();
        const targetUzbek = idx >= 0 ? nextPhrases[idx].uzbek : act.uzbek?.trim();
        if (targetUzbek && nextSaved.includes(targetUzbek)) {
          nextSaved = nextSaved.filter((s) => s !== targetUzbek);
          summaries.push({ action: 'unstar', uzbek: targetUzbek });
        }
      }
    }

    setPhrases(nextPhrases);
    setSavedPhrases(nextSaved);
    return summaries;
  }

  async function sendGuidePrompt(rawPrompt: string) {
    const prompt = rawPrompt.trim();
    if (!prompt || isGuideGenerating) return;

    const historySnapshot = chat.slice(-10).map((item) => ({ role: item.role, text: item.text }));
    setChat((items) => [...items, { role: 'traveler', text: prompt }]);
    setChatInput('');
    setIsGuideGenerating(true);

    const controller = new AbortController();
    guideAbortRef.current = controller;

    try {
      const response = await fetch('/api/guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: prompt,
          language,
          history: historySnapshot,
          places: allPlaces.map((item) => ({
            id: item.id,
            name: item.name,
            kind: item.kind,
            short: item.short,
            hasCoordinates: Boolean(item.coordinates),
          })),
          phrases: phrases.map((item) => ({
            id: item.id,
            category: item.category,
            english: item.english,
            uzbek: item.uzbek,
            russian: item.russian,
            isSaved: savedPhrases.includes(item.uzbek),
          })),
          savedIds: saved,
          visitedIds: visited,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as GuideApiResponse;
      if (!response.ok || !payload.reply) {
        throw new Error(payload.error || `Guide request failed (${response.status})`);
      }

      const incomingPlaces = Array.isArray(payload.addDestinations) ? payload.addDestinations : [];
      let mergedPlaces = allPlaces;
      if (incomingPlaces.length > 0) {
        const baseIds = new Set(basePlaces.map((p) => p.id));
        const normalizedIncoming = incomingPlaces
          .filter((item) => item.id && item.name && !baseIds.has(item.id))
          .map((item) => ({ ...item, isCustom: true }));

        if (normalizedIncoming.length > 0) {
          setCustomPlaces((prev) => {
            const incomingIds = new Set(normalizedIncoming.map((p) => p.id));
            return [...normalizedIncoming, ...prev.filter((p) => !incomingIds.has(p.id))];
          });
          const existingMap = new Map(allPlaces.map((p) => [p.id, p]));
          for (const item of normalizedIncoming) {
            existingMap.set(item.id, item);
          }
          mergedPlaces = Array.from(existingMap.values());
          notify(
            `Added ${normalizedIncoming.length} ${normalizedIncoming.length === 1 ? 'destination' : 'destinations'} to guide`,
          );
        }
      }

      const validIds = new Set(mergedPlaces.map((p) => p.id));
      const candidatePlaceIds = [
        ...(Array.isArray(payload.recommendedPlaceIds) ? payload.recommendedPlaceIds : []),
        ...incomingPlaces.map((p) => p.id),
        ...(Array.isArray(payload.suggestedTripIds) ? payload.suggestedTripIds : []),
      ];
      const placeIds = [...new Set(candidatePlaceIds)].filter((id) => validIds.has(id));

      const phraseActions = Array.isArray(payload.phraseActions) ? payload.phraseActions : [];
      const phraseChanges = applyPhraseActions(phraseActions);
      if (phraseChanges.length > 0) {
        notify('Pocket Phrasebook updated');
      }

      setChat((items) => [
        ...items,
        {
          role: 'guide',
          text: payload.reply!,
          placeIds: placeIds.length > 0 ? placeIds : undefined,
          phraseChanges: phraseChanges.length > 0 ? phraseChanges : undefined,
        },
      ]);
    } catch (error) {
      if (controller.signal.aborted) {
        setChat((items) => [
          ...items,
          { role: 'guide', text: 'Stopped generating response. Ask another question anytime.' },
        ]);
        return;
      }
      const message = error instanceof Error ? error.message : 'Unable to reach Yo‘lboshchi AI.';
      setChat((items) => [
        ...items,
        {
          role: 'guide',
          text: message,
          isError: true,
          retryPrompt: prompt,
        },
      ]);
    } finally {
      if (guideAbortRef.current === controller) {
        guideAbortRef.current = null;
      }
      setIsGuideGenerating(false);
    }
  }

  return (
    <div ref={appRef} className={theme === 'dark' ? 'app theme-dark' : 'app'}>
      {screen === 'welcome' ? (
        <WelcomeView
          language={language}
          initialName={travelerName}
          initialPace={travelPace}
          initialDays={days}
          initialBudget={budget}
          initialPersonalization={personalization}
          onLanguageChange={setLanguage}
          onMoreLanguages={() => open('language')}
          onComplete={completeOnboarding}
          onSkip={enter}
        />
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
                  places={allPlaces}
                  phraseCount={phrases.length}
                  saved={saved}
                  visited={visited}
                  itineraryCount={itineraryIds.length}
                  itinerarySaved={itinerarySaved}
                  budget={budget}
                  days={days}
                  onSearch={() => launchSearch('')}
                  onPlace={openPlace}
                  onMapPlace={mapToPlace}
                  onSave={toggleSaved}
                  onTab={goTab}
                  onCategories={() => open('categories')}
                  onItinerary={() => open('itinerary')}
                  onPassport={() => open('passport')}
                  onPhrasebook={() => open('phrasebook')}
                  onGuide={() => goTab('guide')}
                  onGuidePrompt={(prompt) => {
                    setPrevious('home');
                    setTab('guide');
                    setScreen('guide');
                    setPendingGuidePrompt(prompt);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}
              {screen === 'categories' && (
                <CategoryView
                  places={allPlaces}
                  saved={saved}
                  onSave={toggleSaved}
                  onPlace={openPlace}
                  onMapPlace={mapToPlace}
                  onBack={back}
                />
              )}
              {screen === 'phrasebook' && (
                <PhrasebookView
                  phrases={phrases}
                  savedPhrases={savedPhrases}
                  onToggleSaved={toggleSavedPhrase}
                  onRemovePhrase={removeCustomPhrase}
                  onResetPhrases={resetPhrasesToDefault}
                  onAskGuide={() => {
                    setTab('guide');
                    setScreen('guide');
                    setChatInput('Add useful Uzbek phrases to my Pocket Phrasebook for ');
                  }}
                  onBack={back}
                  onToast={notify}
                />
              )}
              {screen === 'map' && (
                <MapView
                  places={allPlaces}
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
                  places={allPlaces}
                  chat={chat}
                  input={chatInput}
                  pendingPrompt={pendingGuidePrompt}
                  isGenerating={isGuideGenerating}
                  savedCount={saved.length}
                  phraseCount={phrases.length}
                  onClearPendingPrompt={() => setPendingGuidePrompt(null)}
                  onInput={setChatInput}
                  onSendPrompt={sendGuidePrompt}
                  onStop={stopGuideRequest}
                  onReset={resetChat}
                  onPlace={openPlace}
                  onMapPlace={mapToPlace}
                  onOpenPhrasebook={() => open('phrasebook')}
                  onSavePlan={saveDay}
                  tripIds={itineraryIds}
                />
              )}
              {screen === 'wallet' && (
                <WalletView
                  travelerName={travelerName}
                  budget={budget}
                  days={days}
                  entries={walletEntries}
                  onBudget={setBudget}
                  onDays={setDays}
                  onEntries={setWalletEntries}
                  onTickets={() => open('tickets')}
                  onNotifications={() => open('notifications')}
                  onToast={notify}
                />
              )}
              {screen === 'profile' && (() => {
                const numericBudget = Math.max(0, Number.isFinite(Number(budget)) ? Math.round(Number(budget)) : 0);
                const totalSpent = walletEntries.reduce(
                  (sum, item) => (item.type === 'expense' ? sum + item.amountUZS : sum),
                  0,
                );
                const remainingUZS = Math.max(0, numericBudget - totalSpent);
                const tripDays = Math.min(
                  90,
                  Math.max(1, Number.isFinite(Number(days)) && Number(days) >= 1 ? Math.round(Number(days)) : 1),
                );
                return (
                  <ProfileView
                    places={allPlaces}
                    travelerName={travelerName}
                    onTravelerNameChange={setTravelerName}
                    saved={saved}
                    visited={visited}
                    itinerarySaved={itinerarySaved}
                    remainingUZS={remainingUZS}
                    tripDays={tripDays}
                    language={language}
                    personalization={personalization}
                    onLoadDemo={loadDemoData}
                    onClearDemo={clearDemoData}
                    onPhrasebook={() => open('phrasebook')}
                    onSettings={() => open('settings')}
                    onLanguage={() => open('language')}
                    onPersonalization={(next) => {
                      setPersonalization(next);
                      notify(next ? 'Personalization enabled' : 'Personalization paused');
                    }}
                    onPassport={() => open('passport')}
                    onItinerary={() => open('itinerary')}
                    onTickets={() => open('tickets')}
                    onWallet={() => goTab('wallet')}
                    onHelp={() => open('help')}
                    onNotifications={() => open('notifications')}
                    onPlace={openPlace}
                    onToast={notify}
                  />
                );
              })()}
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
                    setTab('guide');
                    setScreen('guide');
                    setPendingGuidePrompt('Tell me more about ' + place.name);
                  }}
                />
              )}
              {screen === 'search' && (
                <SearchView
                  places={allPlaces}
                  phrases={phrases}
                  savedIds={saved}
                  language={language}
                  query={searchQuery}
                  onQuery={setSearchQuery}
                  recent={recent}
                  onSearch={launchSearch}
                  onRemoveRecent={(value) =>
                    setRecent((items) => items.filter((item) => item.toLowerCase() !== value.toLowerCase()))
                  }
                  onPlace={openPlace}
                  onMapPlace={mapToPlace}
                  onToggleSave={toggleSaved}
                  onAskGuide={(prompt) => {
                    setPrevious('search');
                    setTab('guide');
                    setScreen('guide');
                    setPendingGuidePrompt(prompt);
                  }}
                  onOpenMap={() => goTab('map')}
                  onOpenPhrases={() => open('phrasebook')}
                  onOpenItinerary={() => open('itinerary')}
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
                  onReplayWelcome={() => open('welcome')}
                  onBack={back}
                  onToast={notify}
                />
              )}
              {screen === 'passport' && (
                <PassportView places={allPlaces} visited={visited} saved={saved} onPlace={openPlace} onBack={back} />
              )}
              {screen === 'itinerary' && (
                <ItineraryView
                  places={allPlaces}
                  saved={itinerarySaved}
                  placeIds={itineraryIds}
                  onSave={() => saveDay(dayPlan)}
                  onPlace={openPlace}
                  onMap={() => goTab('map')}
                  onBack={back}
                />
              )}
              {screen === 'tickets' && (
                <TicketsView onBack={back} onExplore={() => goTab('home')} onToast={notify} />
              )}
              {screen === 'notifications' && (
                <EmptySecondaryView
                  kind="notifications"
                  onBack={back}
                  onOpenWallet={() => goTab('wallet')}
                />
              )}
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
