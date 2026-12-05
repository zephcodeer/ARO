import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Bookmark,
  BookOpen,
  Building2,
  Calendar,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Compass,
  Copy,
  ExternalLink,
  Globe2,
  Info,
  Landmark,
  Map as MapGlyph,
  MapPin,
  Maximize2,
  Moon,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Ticket,
  TrainFront,
  Trash2,
  WalletCards,
  X,
} from 'lucide-react';
import { dayPlan, languages, type Place } from '../data';
import { STORE, type TravelPhrase, type WalletPass } from '../types';
import { MediaImage } from './MediaImage';

type SearchScope = 'all' | 'heritage' | 'nature' | 'crafts' | 'phrases';

type SearchCopyLocale = {
  back: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  placeholder: string;
  clearSearch: string;
  countSingular: string;
  countPlural: string;
  scopes: Record<SearchScope, string>;
  recentTitle: string;
  clearRecent: string;
  removeRecent: string;
  shortcutsTitle: string;
  shortcutMap: string;
  shortcutMapSub: string;
  shortcutPhrases: string;
  shortcutPhrasesSub: string;
  shortcutPlan: string;
  shortcutPlanSub: string;
  shortcutAi: string;
  shortcutAiSub: string;
  topHit: string;
  placesHeading: string;
  curatedHeading: string;
  phrasesHeading: string;
  openPlace: string;
  showOnMap: string;
  savePlace: string;
  unsavePlace: string;
  pinnedOnMap: string;
  copyPhrase: string;
  copiedPhrase: string;
  askAiPrefix: string;
  askAiSub: string;
  emptyTitle: string;
  emptyBody: string;
  emptyCta: string;
  emptyReset: string;
};

const searchLocales: Record<'en' | 'uz' | 'ru', SearchCopyLocale> = {
  en: {
    back: 'Back',
    eyebrow: 'SPOTLIGHT SEARCH',
    titleLine1: 'Find a place',
    titleLine2: 'or local context.',
    placeholder: 'Search Axsikent, Chust crafts, parks, or phrases…',
    clearSearch: 'Clear search',
    countSingular: 'match',
    countPlural: 'matches',
    scopes: {
      all: 'All',
      heritage: 'Heritage',
      nature: 'Parks & Nature',
      crafts: 'Crafts',
      phrases: 'Phrases',
    },
    recentTitle: 'RECENT',
    clearRecent: 'Clear',
    removeRecent: 'Remove recent search',
    shortcutsTitle: 'QUICK ACTIONS',
    shortcutMap: 'Interactive Map',
    shortcutMapSub: 'Explore pinned places',
    shortcutPhrases: 'Pocket Phrasebook',
    shortcutPhrasesSub: 'Essential Uzbek & Russian',
    shortcutPlan: 'City Day Plan',
    shortcutPlanSub: 'Curated Namangan route',
    shortcutAi: 'Yo‘lboshchi AI',
    shortcutAiSub: 'Ask for routes or phrases',
    topHit: 'TOP HIT',
    placesHeading: 'PLACES',
    curatedHeading: 'NAMANGAN GUIDE',
    phrasesHeading: 'POCKET PHRASEBOOK',
    openPlace: 'Open',
    showOnMap: 'Map',
    savePlace: 'Save place',
    unsavePlace: 'Remove from saved',
    pinnedOnMap: 'Pinned on map',
    copyPhrase: 'Copy',
    copiedPhrase: 'Copied',
    askAiPrefix: 'Ask Yo‘lboshchi AI about',
    askAiSub: 'Get custom tips, routes, or add new destinations & phrases',
    emptyTitle: 'No guide match yet',
    emptyBody: 'Try another keyword or ask Yo‘lboshchi AI to find or create a custom place for your trip.',
    emptyCta: 'Ask Yo‘lboshchi AI',
    emptyReset: 'Clear search',
  },
  uz: {
    back: 'Orqaga',
    eyebrow: 'SPOTLIGHT QIDIRUV',
    titleLine1: 'Manzil yoki',
    titleLine2: 'foydali ibora toping.',
    placeholder: 'Axsikent, Chust hunarmandchiligi, bog‘lar yoki iboralar…',
    clearSearch: 'Qidiruvni tozalash',
    countSingular: 'natija',
    countPlural: 'natija',
    scopes: {
      all: 'Barchasi',
      heritage: 'Meros',
      nature: 'Bog‘ va tabiat',
      crafts: 'Hunarmandchilik',
      phrases: 'Iboralar',
    },
    recentTitle: 'SO‘NGGI QIDIRUVLAR',
    clearRecent: 'Tozalash',
    removeRecent: 'Qidiruvni o‘chirish',
    shortcutsTitle: 'TEZKOR O‘TISH',
    shortcutMap: 'Interaktiv xarita',
    shortcutMapSub: 'Belgilangan joylarni ko‘rish',
    shortcutPhrases: 'Cho‘ntak lug‘at',
    shortcutPhrasesSub: 'O‘zbek va rus iboralari',
    shortcutPlan: 'Kunlik reja',
    shortcutPlanSub: 'Namangan bo‘ylab marshrut',
    shortcutAi: 'Yo‘lboshchi AI',
    shortcutAiSub: 'Joylar va iboralar so‘rang',
    topHit: 'ENG MOS NATIJA',
    placesHeading: 'MANZILLAR',
    curatedHeading: 'NAMANGAN YO‘LNOMASI',
    phrasesHeading: 'CHO‘NTAK LUG‘AT',
    openPlace: 'Ochish',
    showOnMap: 'Xarita',
    savePlace: 'Saqlash',
    unsavePlace: 'Saqlangandan olish',
    pinnedOnMap: 'Xaritada bor',
    copyPhrase: 'Nusxa',
    copiedPhrase: 'Nusxalandi',
    askAiPrefix: 'Yo‘lboshchi AI dan so‘rash:',
    askAiSub: 'Yangi manzillar, marshrutlar yoki iboralar oling',
    emptyTitle: 'Mos natija topilmadi',
    emptyBody: 'Boshqa so‘z bilan qidiring yoki Yo‘lboshchi AI orqali yangi manzil va maslahat oling.',
    emptyCta: 'Yo‘lboshchi AI dan so‘rash',
    emptyReset: 'Qidiruvni tozalash',
  },
  ru: {
    back: 'Назад',
    eyebrow: 'ПОИСК SPOTLIGHT',
    titleLine1: 'Найдите место',
    titleLine2: 'или нужную фразу.',
    placeholder: 'Ахсикент, ремёсла Чуста, парки или фразы…',
    clearSearch: 'Очистить поиск',
    countSingular: 'совпадение',
    countPlural: 'совпадений',
    scopes: {
      all: 'Все',
      heritage: 'Наследие',
      nature: 'Парки и природа',
      crafts: 'Ремёсла',
      phrases: 'Фразы',
    },
    recentTitle: 'НЕДАВНИЕ',
    clearRecent: 'Очистить',
    removeRecent: 'Удалить запрос',
    shortcutsTitle: 'БЫСТРЫЕ ДЕЙСТВИЯ',
    shortcutMap: 'Карта региона',
    shortcutMapSub: 'Места с геолокацией',
    shortcutPhrases: 'Разговорник',
    shortcutPhrasesSub: 'Узбекские и русские фразы',
    shortcutPlan: 'Маршрут дня',
    shortcutPlanSub: 'Подборка по Намангану',
    shortcutAi: 'Гид Yo‘lboshchi AI',
    shortcutAiSub: 'Маршруты, места и фразы',
    topHit: 'ЛУЧШЕЕ СОВПАДЕНИЕ',
    placesHeading: 'МЕСТА',
    curatedHeading: 'ГИД ПО НАМАНГАНУ',
    phrasesHeading: 'РАЗГОВОРНИК',
    openPlace: 'Открыть',
    showOnMap: 'На карте',
    savePlace: 'Сохранить',
    unsavePlace: 'Убрать из сохранённых',
    pinnedOnMap: 'Есть на карте',
    copyPhrase: 'Копия',
    copiedPhrase: 'Скопировано',
    askAiPrefix: 'Спросить Yo‘lboshchi AI про',
    askAiSub: 'Получите маршруты, советы или добавьте новое место',
    emptyTitle: 'Ничего не найдено',
    emptyBody: 'Попробуйте другой запрос или спросите гида Yo‘lboshchi AI — он добавит новое место или фразу.',
    emptyCta: 'Спросить Yo‘lboshchi AI',
    emptyReset: 'Очистить поиск',
  },
};

function matchesPlaceScope(place: Place, scope: SearchScope): boolean {
  if (scope === 'all') return true;
  if (scope === 'phrases') return false;
  const kind = place.kind.toLowerCase();
  if (scope === 'heritage') {
    return (
      kind.includes('heritage') ||
      kind.includes('museum') ||
      kind.includes('archaeological') ||
      kind.includes('culture')
    );
  }
  if (scope === 'nature') {
    return kind.includes('park') || kind.includes('nature') || kind.includes('family');
  }
  if (scope === 'crafts') {
    return kind.includes('craft') || kind.includes('food') || kind.includes('market');
  }
  return true;
}

function rankPlaceMatch(place: Place, q: string): number {
  const name = place.name.toLowerCase();
  const kind = place.kind.toLowerCase();
  const text = `${place.short} ${place.description}`.toLowerCase();
  if (name.startsWith(q)) return 4;
  if (name.includes(q)) return 3;
  if (kind.includes(q)) return 2;
  if (text.includes(q)) return 1;
  return 0;
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const lower = text.toLowerCase();
  const idx = lower.indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);
  return (
    <>
      {before}
      <mark className="search-match-highlight">{match}</mark>
      {after}
    </>
  );
}

export function SearchView({
  places,
  phrases = [],
  savedIds = [],
  language = 'en',
  query,
  onQuery,
  recent,
  onSearch,
  onRemoveRecent,
  onPlace,
  onMapPlace,
  onToggleSave,
  onAskGuide,
  onOpenMap,
  onOpenPhrases,
  onOpenItinerary,
  onBack,
  onClear,
}: {
  places: Place[];
  phrases?: TravelPhrase[];
  savedIds?: string[];
  language?: string;
  query: string;
  onQuery: (value: string) => void;
  recent: string[];
  onSearch: (query?: string) => void;
  onRemoveRecent?: (value: string) => void;
  onPlace: (id: string) => void;
  onMapPlace?: (place: Place) => void;
  onToggleSave?: (id: string) => void;
  onAskGuide?: (prompt: string) => void;
  onOpenMap?: () => void;
  onOpenPhrases?: () => void;
  onOpenItinerary?: () => void;
  onBack: () => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [scope, setScope] = useState<SearchScope>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedPhraseId, setCopiedPhraseId] = useState<string | null>(null);

  const localeKey = (language in searchLocales ? language : 'en') as 'en' | 'uz' | 'ru';
  const copyText = searchLocales[localeKey];

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const placeResults = useMemo(() => {
    const scoped = places.filter((item) => matchesPlaceScope(item, scope));
    if (!normalizedQuery) return scoped;
    return scoped
      .map((item) => ({ item, score: rankPlaceMatch(item, normalizedQuery) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [places, scope, normalizedQuery]);

  const phraseResults = useMemo(() => {
    if (scope !== 'all' && scope !== 'phrases') return [];
    if (!normalizedQuery) return scope === 'phrases' ? phrases : [];
    return phrases.filter((phrase) =>
      `${phrase.english} ${phrase.uzbek} ${phrase.russian} ${phrase.category}`.toLowerCase().includes(normalizedQuery),
    );
  }, [phrases, scope, normalizedQuery]);

  useEffect(() => {
    setActiveIndex(0);
  }, [normalizedQuery, scope]);

  const totalMatches = placeResults.length + phraseResults.length;
  const topHitPlace = normalizedQuery && placeResults.length > 0 ? placeResults[0] : null;
  const secondaryPlaces = topHitPlace ? placeResults.slice(1) : placeResults;
  const showSideRail = !normalizedQuery;

  const scopes: SearchScope[] = ['all', 'heritage', 'nature', 'crafts', 'phrases'];

  async function handleCopyPhrase(phrase: TravelPhrase) {
    const text = `${phrase.uzbek} — ${phrase.english}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be restricted in iframe; feedback state still confirms selection.
    }
    setCopiedPhraseId(phrase.id);
    window.setTimeout(() => {
      setCopiedPhraseId((current) => (current === phrase.id ? null : current));
    }, 1600);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (placeResults.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % placeResults.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + placeResults.length) % placeResults.length);
    } else if (event.key === 'Enter' && normalizedQuery && placeResults[activeIndex]) {
      event.preventDefault();
      onSearch(query);
      onPlace(placeResults[activeIndex].id);
    }
  }

  return (
    <div className="search-page page-enter">
      <div className="apple-subpage-topbar">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" /> {copyText.back}
        </button>
        <span className="apple-topbar-count tabular-nums">
          {totalMatches} {totalMatches === 1 ? copyText.countSingular : copyText.countPlural}
        </span>
      </div>

      <div className="search-screen-heading">
        <span className="eyebrow">{copyText.eyebrow}</span>
        <h1>
          {copyText.titleLine1}
          <br />
          {copyText.titleLine2}
        </h1>
      </div>

      <div className="search-spotlight-stack">
        <form
          className="search-box apple-spotlight-bar"
          onSubmit={(event) => {
            event.preventDefault();
            onSearch(query);
          }}
        >
          <Search size={19} className="search-bar-glyph" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={copyText.placeholder}
            aria-label={copyText.placeholder}
          />
          {query ? (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => {
                onQuery('');
                inputRef.current?.focus();
              }}
              aria-label={copyText.clearSearch}
            >
              <X size={15} />
            </button>
          ) : (
            <div className="search-kbd-group" aria-hidden="true">
              <kbd className="search-esc-hint">↑↓</kbd>
              <kbd className="search-esc-hint">ESC</kbd>
            </div>
          )}
        </form>

        <div className="search-scope-scroll" role="tablist" aria-label="Search categories">
          <div className="search-scope-bar">
            {scopes.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={scope === item}
                className={scope === item ? 'search-scope-tab is-active' : 'search-scope-tab'}
                onClick={() => setScope(item)}
              >
                {copyText.scopes[item]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={showSideRail ? 'search-workspace-grid' : 'search-workspace-single'}>
        {showSideRail && (
          <aside className="search-side-rail" aria-label="Shortcuts and recent searches">
            {recent.length > 0 && (
              <section className="recent-searches">
                <div className="apple-group-head">
                  <span className="eyebrow">{copyText.recentTitle}</span>
                  <button type="button" className="text-action" onClick={onClear}>
                    {copyText.clearRecent}
                  </button>
                </div>
                <div className="ios-grouped-card">
                  {recent.slice(0, 5).map((item) => (
                    <div key={item} className="search-recent-item">
                      <button
                        type="button"
                        className="ios-list-row search-recent-trigger"
                        onClick={() => {
                          onQuery(item);
                          onSearch(item);
                        }}
                      >
                        <span className="ios-row-icon" aria-hidden="true">
                          <Clock3 size={16} />
                        </span>
                        <span className="ios-row-label">{item}</span>
                        <ChevronRight size={16} className="ios-row-chevron" aria-hidden="true" />
                      </button>
                      {onRemoveRecent && (
                        <button
                          type="button"
                          className="search-recent-remove"
                          onClick={() => onRemoveRecent(item)}
                          aria-label={`${copyText.removeRecent}: ${item}`}
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="search-shortcuts-block">
              <div className="apple-group-head">
                <span className="eyebrow">{copyText.shortcutsTitle}</span>
              </div>
              <div className="ios-grouped-card">
                {onOpenMap && (
                  <button type="button" className="ios-list-row" onClick={onOpenMap}>
                    <span className="apple-settings-icon apple-settings-icon--blue" aria-hidden="true">
                      <Compass size={16} />
                    </span>
                    <span className="apple-settings-copy">
                      <b>{copyText.shortcutMap}</b>
                      <small>{copyText.shortcutMapSub}</small>
                    </span>
                    <ChevronRight size={16} className="ios-row-chevron" aria-hidden="true" />
                  </button>
                )}
                {onOpenPhrases && (
                  <button type="button" className="ios-list-row" onClick={onOpenPhrases}>
                    <span className="apple-settings-icon apple-settings-icon--teal" aria-hidden="true">
                      <BookOpen size={16} />
                    </span>
                    <span className="apple-settings-copy">
                      <b>{copyText.shortcutPhrases}</b>
                      <small>{copyText.shortcutPhrasesSub}</small>
                    </span>
                    <ChevronRight size={16} className="ios-row-chevron" aria-hidden="true" />
                  </button>
                )}
                {onOpenItinerary && (
                  <button type="button" className="ios-list-row" onClick={onOpenItinerary}>
                    <span className="apple-settings-icon apple-settings-icon--indigo" aria-hidden="true">
                      <Calendar size={16} />
                    </span>
                    <span className="apple-settings-copy">
                      <b>{copyText.shortcutPlan}</b>
                      <small>{copyText.shortcutPlanSub}</small>
                    </span>
                    <ChevronRight size={16} className="ios-row-chevron" aria-hidden="true" />
                  </button>
                )}
                {onAskGuide && (
                  <button
                    type="button"
                    className="ios-list-row"
                    onClick={() => onAskGuide('Recommend three places to visit in Namangan today.')}
                  >
                    <span className="apple-settings-icon apple-settings-icon--amber" aria-hidden="true">
                      <Sparkles size={16} />
                    </span>
                    <span className="apple-settings-copy">
                      <b>{copyText.shortcutAi}</b>
                      <small>{copyText.shortcutAiSub}</small>
                    </span>
                    <ChevronRight size={16} className="ios-row-chevron" aria-hidden="true" />
                  </button>
                )}
              </div>
            </section>
          </aside>
        )}

        <section className="search-results" aria-label="Search results">
          {topHitPlace && (
            <div className="search-top-hit-wrap">
              <div className="apple-group-head">
                <span className="eyebrow">{copyText.topHit}</span>
              </div>
              <div
                className={
                  activeIndex === 0 ? 'search-top-hit-card is-highlighted' : 'search-top-hit-card'
                }
              >
                <button
                  type="button"
                  className="search-top-hit-main"
                  onClick={() => {
                    onSearch(query);
                    onPlace(topHitPlace.id);
                  }}
                >
                  <span className="search-top-hit-thumb" aria-hidden="true">
                    {topHitPlace.image ? (
                      <MediaImage
                        src={topHitPlace.image}
                        alt=""
                        fallbackLabel={topHitPlace.name}
                        objectPosition={topHitPlace.imagePosition}
                      />
                    ) : (
                      <MapPin size={22} />
                    )}
                  </span>
                  <span className="search-top-hit-copy">
                    <strong>
                      <HighlightedText text={topHitPlace.name} query={query} />
                    </strong>
                    <span className="search-top-hit-meta">
                      {topHitPlace.kind}
                      {topHitPlace.coordinates ? ` · ${copyText.pinnedOnMap}` : ''}
                    </span>
                    <small>{topHitPlace.short}</small>
                  </span>
                </button>
                <div className="search-top-hit-actions">
                  {onToggleSave && (
                    <button
                      type="button"
                      className={
                        savedIds.includes(topHitPlace.id)
                          ? 'search-inline-icon-btn is-saved'
                          : 'search-inline-icon-btn'
                      }
                      onClick={() => onToggleSave(topHitPlace.id)}
                      aria-label={
                        savedIds.includes(topHitPlace.id) ? copyText.unsavePlace : copyText.savePlace
                      }
                    >
                      <Bookmark
                        size={17}
                        fill={savedIds.includes(topHitPlace.id) ? 'currentColor' : 'none'}
                      />
                    </button>
                  )}
                  {topHitPlace.coordinates && onMapPlace && (
                    <button
                      type="button"
                      className="search-inline-pill-btn"
                      onClick={() => onMapPlace(topHitPlace)}
                    >
                      <MapGlyph size={15} aria-hidden="true" />
                      <span>{copyText.showOnMap}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="search-inline-pill-btn is-primary"
                    onClick={() => {
                      onSearch(query);
                      onPlace(topHitPlace.id);
                    }}
                  >
                    <span>{copyText.openPlace}</span>
                    <ChevronRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {secondaryPlaces.length > 0 && (
            <div className="search-results-group">
              <div className="apple-group-head">
                <span className="eyebrow tabular-nums">
                  {normalizedQuery ? `${copyText.placesHeading} · ${placeResults.length}` : copyText.curatedHeading}
                </span>
              </div>
              <div className="ios-grouped-card">
                {secondaryPlaces.map((item, idx) => {
                  const listIndex = topHitPlace ? idx + 1 : idx;
                  const isHighlighted = normalizedQuery.length > 0 && activeIndex === listIndex;
                  const isSaved = savedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={isHighlighted ? 'search-result-row-wrap is-highlighted' : 'search-result-row-wrap'}
                    >
                      <button
                        type="button"
                        className="ios-list-row apple-place-thumb-row search-result-main-btn"
                        onClick={() => {
                          if (normalizedQuery) onSearch(query);
                          onPlace(item.id);
                        }}
                      >
                        <span className="apple-place-thumb" aria-hidden="true">
                          {item.image ? (
                            <MediaImage
                              src={item.image}
                              alt=""
                              fallbackLabel={item.name}
                              objectPosition={item.imagePosition}
                            />
                          ) : (
                            <MapPin size={17} />
                          )}
                        </span>
                        <span className="apple-thumb-copy">
                          <strong>
                            <HighlightedText text={item.name} query={query} />
                          </strong>
                          <small>
                            {item.kind} · {item.short}
                          </small>
                        </span>
                        <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
                      </button>
                      {onToggleSave && (
                        <button
                          type="button"
                          className={
                            isSaved ? 'search-row-bookmark is-saved' : 'search-row-bookmark'
                          }
                          onClick={() => onToggleSave(item.id)}
                          aria-label={isSaved ? copyText.unsavePlace : copyText.savePlace}
                        >
                          <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {phraseResults.length > 0 && (
            <div className="search-results-group">
              <div className="apple-group-head">
                <span className="eyebrow tabular-nums">
                  {copyText.phrasesHeading} · {phraseResults.length}
                </span>
              </div>
              <div className="ios-grouped-card">
                {phraseResults.map((phrase) => {
                  const isCopied = copiedPhraseId === phrase.id;
                  return (
                    <div key={phrase.id} className="search-phrase-row">
                      <div className="search-phrase-copy">
                        <span className="search-phrase-category">{phrase.category}</span>
                        <strong>
                          <HighlightedText text={phrase.uzbek} query={query} />
                        </strong>
                        <small>
                          <HighlightedText text={phrase.english} query={query} /> · {phrase.russian}
                        </small>
                      </div>
                      <button
                        type="button"
                        className={isCopied ? 'search-inline-pill-btn is-copied' : 'search-inline-pill-btn'}
                        onClick={() => handleCopyPhrase(phrase)}
                      >
                        {isCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                        <span>{isCopied ? copyText.copiedPhrase : copyText.copyPhrase}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {normalizedQuery && onAskGuide && (
            <button
              type="button"
              className="search-ai-handoff"
              onClick={() => {
                onSearch(query);
                onAskGuide(query.trim());
              }}
            >
              <span className="search-ai-badge" aria-hidden="true">
                <Sparkles size={17} />
              </span>
              <span className="search-ai-copy">
                <strong>
                  {copyText.askAiPrefix} “{query.trim()}”
                </strong>
                <small>{copyText.askAiSub}</small>
              </span>
              <ArrowUpRight size={18} className="search-ai-arrow" aria-hidden="true" />
            </button>
          )}

          {totalMatches === 0 && (
            <div className="search-empty">
              <span className="apple-settings-icon apple-settings-icon--blue" aria-hidden="true">
                <Search size={18} />
              </span>
              <h2>{copyText.emptyTitle}</h2>
              <p>{copyText.emptyBody}</p>
              <div className="search-empty-actions">
                {normalizedQuery && onAskGuide && (
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                      onSearch(query);
                      onAskGuide(query.trim());
                    }}
                  >
                    <Sparkles size={16} aria-hidden="true" />
                    <span>{copyText.emptyCta}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="outline-button"
                  onClick={() => {
                    onQuery('');
                    setScope('all');
                    inputRef.current?.focus();
                  }}
                >
                  {copyText.emptyReset}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function SettingsView({
  theme,
  onTheme,
  language,
  onLanguage,
  personalization,
  onPersonalization,
  onReplayWelcome,
  onBack,
  onToast,
}: {
  theme: 'light' | 'dark';
  onTheme: (value: 'light' | 'dark') => void;
  language: string;
  onLanguage: () => void;
  personalization: boolean;
  onPersonalization: (value: boolean) => void;
  onReplayWelcome?: () => void;
  onBack: () => void;
  onToast: (text: string) => void;
}) {
  const currentLanguage = languages.find((item) => item.id === language)?.native ?? 'English';

  return (
    <div className="settings-page page-enter">
      <div className="apple-subpage-topbar">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" /> Back
        </button>
      </div>

      <div className="page-heading">
        <span className="eyebrow">PREFERENCES</span>
        <h1>Settings</h1>
        <p>Personalize appearance, language, and local privacy on this device.</p>
      </div>

      <div className="apple-settings-grid">
        <div className="apple-settings-col">
          <section className="apple-settings-section" aria-label="Appearance and language">
            <span className="apple-group-label">APPEARANCE &amp; LANGUAGE</span>
            <div className="ios-grouped-card">
              <div className="ios-list-row apple-settings-row apple-settings-row--appearance">
                <span className="apple-settings-icon apple-settings-icon--indigo" aria-hidden="true">
                  {theme === 'light' ? <Sun size={16} /> : <Moon size={16} />}
                </span>
                <span className="apple-settings-copy">
                  <b>Appearance</b>
                  <small>{theme === 'light' ? 'Light theme active' : 'Dark theme active'}</small>
                </span>
                <div className="apple-segmented apple-theme-segmented" role="group" aria-label="Appearance">
                  <button
                    type="button"
                    className={theme === 'light' ? 'apple-segment is-active' : 'apple-segment'}
                    onClick={() => onTheme('light')}
                    aria-pressed={theme === 'light'}
                  >
                    <Sun size={14} aria-hidden="true" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    className={theme === 'dark' ? 'apple-segment is-active' : 'apple-segment'}
                    onClick={() => onTheme('dark')}
                    aria-pressed={theme === 'dark'}
                  >
                    <Moon size={14} aria-hidden="true" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              <button type="button" className="ios-list-row apple-settings-row" onClick={onLanguage}>
                <span className="apple-settings-icon apple-settings-icon--blue" aria-hidden="true">
                  <Globe2 size={16} />
                </span>
                <span className="apple-settings-copy">
                  <b>Language</b>
                  <small>App interface &amp; headings</small>
                </span>
                <span className="ios-row-value">{currentLanguage}</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>
            </div>
          </section>

          <section className="apple-settings-section" aria-label="Privacy settings">
            <span className="apple-group-label">PRIVACY</span>
            <div className="ios-grouped-card">
              <div className="ios-list-row apple-settings-row">
                <span className="apple-settings-icon apple-settings-icon--amber" aria-hidden="true">
                  <Sparkles size={16} />
                </span>
                <span className="apple-settings-copy">
                  <b>Local personalization</b>
                  <small>Use saved places for suggestions</small>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={personalization}
                  aria-label="Local personalization"
                  className={personalization ? 'ios-switch is-on' : 'ios-switch'}
                  onClick={() => onPersonalization(!personalization)}
                >
                  <span className="ios-switch-thumb" />
                </button>
              </div>

              <button
                type="button"
                className="ios-list-row apple-settings-row"
                onClick={() => onToast('No location history is stored by this preview')}
              >
                <span className="apple-settings-icon apple-settings-icon--green" aria-hidden="true">
                  <MapPin size={16} />
                </span>
                <span className="apple-settings-copy">
                  <b>Location history</b>
                  <small>No background tracking stored</small>
                </span>
                <span className="ios-row-value">Off</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>

        <div className="apple-settings-col">
          <section className="apple-settings-section" aria-label="AI guide and device preview">
            <span className="apple-group-label">AI &amp; STORAGE</span>
            <div className="ios-grouped-card">
              <button
                type="button"
                className="ios-list-row apple-settings-row"
                onClick={() => onToast('AI guide answers come from Gemini; your chat stays saved locally')}
              >
                <span className="apple-settings-icon apple-settings-icon--blue" aria-hidden="true">
                  <ShieldCheck size={16} />
                </span>
                <span className="apple-settings-copy">
                  <b>Yo‘lboshchi AI</b>
                  <small>Conversation saved on this device</small>
                </span>
                <Info size={16} className="ios-row-chevron" aria-hidden="true" />
              </button>

              <button
                type="button"
                className="ios-list-row apple-settings-row"
                onClick={() => onToast('Offline downloads are not available yet')}
              >
                <span className="apple-settings-icon apple-settings-icon--slate" aria-hidden="true">
                  <Info size={16} />
                </span>
                <span className="apple-settings-copy">
                  <b>Offline places</b>
                  <small>Not available in this preview</small>
                </span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>

              {onReplayWelcome && (
                <button type="button" className="ios-list-row apple-settings-row" onClick={onReplayWelcome}>
                  <span className="apple-settings-icon apple-settings-icon--indigo" aria-hidden="true">
                    <Compass size={16} />
                  </span>
                  <span className="apple-settings-copy">
                    <b>Welcome setup</b>
                    <small>Personalize name, pace &amp; trip budget</small>
                  </span>
                  <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                className="ios-list-row apple-settings-row"
                onClick={() => onToast('Account deletion is unavailable without an account service')}
              >
                <span className="apple-settings-icon apple-settings-icon--slate" aria-hidden="true">
                  <CircleHelp size={16} />
                </span>
                <span className="apple-settings-copy">
                  <b>Account &amp; data</b>
                  <small>Guest preview · stored locally</small>
                </span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>
            </div>
          </section>

          <p className="settings-footnote">
            Preferences, saved spots, and your UZS trip wallet stay stored locally in this browser.
          </p>
        </div>
      </div>
    </div>
  );
}

export function LanguageView({
  language,
  onLanguage,
  onBack,
}: {
  language: string;
  onLanguage: (value: string) => void;
  onBack: () => void;
}) {
  return (
    <div className="language-page page-enter">
      <div className="apple-subpage-topbar">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" /> Back
        </button>
      </div>

      <div className="page-heading">
        <span className="eyebrow">LANGUAGE</span>
        <h1>
          Travel in
          <br />
          your own words.
        </h1>
        <p>Choose a language for core app navigation and discovery headings.</p>
      </div>

      <div className="ios-grouped-card language-options-card">
        {languages.map((item) => {
          const active = language === item.id;
          return (
            <button
              type="button"
              key={item.id}
              className={active ? 'ios-list-row language-option is-active' : 'ios-list-row language-option'}
              onClick={() => {
                onLanguage(item.id);
                onBack();
              }}
            >
              <span className="language-option-copy">
                <strong>{item.native}</strong>
                <small>{item.label}</small>
              </span>
              {active && <Check size={18} className="language-check-icon" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <p className="settings-footnote">Full translations for all local content are still in progress.</p>
    </div>
  );
}

export function PassportView({
  places,
  visited,
  saved,
  onPlace,
  onBack,
}: {
  places: Place[];
  visited: string[];
  saved: string[];
  onPlace: (id: string) => void;
  onBack: () => void;
}) {
  const ratio = visited.length / Math.max(1, places.length);
  const circumference = 2 * Math.PI * 24;

  return (
    <div className="passport-page page-enter">
      <div className="apple-subpage-topbar">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" /> Back to profile
        </button>
        <span className="apple-topbar-count tabular-nums">
          {visited.length} of {places.length} visited
        </span>
      </div>

      <div className="passport-workspace-grid">
        <div className="passport-cover-col">
          <div className="passport-cover">
            <div className="passport-cover-top">
              <span className="passport-stamp" aria-hidden="true">
                <Compass size={22} />
              </span>
              <svg className="passport-ring" width="58" height="58" viewBox="0 0 60 60" aria-hidden="true">
                <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="5.5" />
                <circle
                  cx="30"
                  cy="30"
                  r="24"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.max(visited.length > 0 ? 0.08 : 0, ratio) * circumference} ${circumference}`}
                  transform="rotate(-90 30 30)"
                />
              </svg>
            </div>
            <span className="eyebrow">ARO · TRAVEL COLLECTION</span>
            <h1>
              Places
              <br />
              leave a mark.
            </h1>
            <p>A personal collection of Namangan landmarks you choose to mark as visited.</p>
            <div className="passport-cover-bottom tabular-nums">
              <span>
                <b>{visited.length}</b> Visited
              </span>
              <span>
                <b>{saved.length}</b> Saved
              </span>
              <span>
                <b>{places.length}</b> Total
              </span>
            </div>
          </div>

          <p className="settings-footnote">A personal collection stored locally, not an official identity document.</p>
        </div>

        <section className="passport-list" aria-label="Places checklist">
          <div className="apple-group-head">
            <span className="eyebrow">NAMANGAN CHECKLIST</span>
          </div>
          <div className="ios-grouped-card">
            {places.map((item) => {
              const isVisited = visited.includes(item.id);
              const isSaved = saved.includes(item.id);
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => onPlace(item.id)}
                  className="ios-list-row apple-place-thumb-row"
                >
                  <span className={isVisited ? 'passport-check passport-check--done' : 'passport-check'}>
                    {isVisited && <Check size={14} strokeWidth={2.6} aria-hidden="true" />}
                  </span>
                  <span className="apple-thumb-copy">
                    <strong>{item.name}</strong>
                    <small>
                      {isVisited
                        ? 'Marked visited by you'
                        : isSaved
                          ? 'Saved for later'
                          : item.kind}
                    </small>
                  </span>
                  <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export function ItineraryView({
  places,
  saved,
  placeIds,
  onSave,
  onPlace,
  onMap,
  onBack,
}: {
  places: Place[];
  saved: boolean;
  placeIds: string[];
  onSave: () => void;
  onPlace: (id: string) => void;
  onMap: () => void;
  onBack: () => void;
}) {
  const ids = saved ? placeIds : dayPlan;
  const items = ids.map((id) => places.find((item) => item.id === id)).filter((item): item is Place => Boolean(item));

  return (
    <div className="itinerary-page page-enter">
      <div className="apple-subpage-topbar">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" /> Back
        </button>
        <span className="apple-topbar-count tabular-nums">
          {items.length} {items.length === 1 ? 'stop' : 'stops'}
        </span>
      </div>

      <div className="page-heading">
        <span className="eyebrow">A FLEXIBLE OUTLINE · NAMANGAN</span>
        <h1>
          One easy
          <br />
          city day.
        </h1>
        <p>A calm outline grouped around Babur Park. Adjust or explore stops at your own pace.</p>
      </div>

      <section className="route-overview-card" aria-label="Illustrative overview of the day plan">
        <div className="route-overview-map">
          <div className="route-map-top">
            <span>YOUR CITY DAY · NAMANGAN</span>
            <button type="button" onClick={onMap}>
              See map <ArrowUpRight size={14} aria-hidden="true" />
            </button>
          </div>
          <svg viewBox="0 0 720 300" role="img" aria-label="Schematic connecting nearby stops, not a walking route">
            <path
              className="route-line-shadow"
              d="M70 218 C132 188 121 92 223 88 S357 185 423 124 S557 53 651 117"
            />
            <path className="route-line" d="M70 218 C132 188 121 92 223 88 S357 185 423 124 S557 53 651 117" />
            <circle cx="70" cy="218" r="15" />
            <circle cx="223" cy="88" r="15" />
            <circle cx="423" cy="124" r="15" />
          </svg>
          {items[0] && (
            <span className="route-stop-label route-stop-label--one">
              <i aria-hidden="true" />
              {items[0].name}
            </span>
          )}
          {items[1] && (
            <span className="route-stop-label route-stop-label--two">
              <i aria-hidden="true" />
              {items[1].name}
            </span>
          )}
          {items[2] && (
            <span className="route-stop-label route-stop-label--three">
              <i aria-hidden="true" />
              {items[2].name}
            </span>
          )}
          <span className="route-map-caption">SCHEMATIC · NOT TO SCALE</span>
        </div>
        <div className="route-overview-copy">
          <span className="eyebrow">CITY OUTLINE · YOUR OWN PACE</span>
          <h2>A gentle city day</h2>
          <p>Choose any stop below to inspect its story, map pin, and local context.</p>
          <div className="route-overview-actions">
            <button type="button" className="primary-button" onClick={onSave}>
              {saved ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
              <span>{saved ? 'Saved to your trip' : 'Save this day'}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="itinerary-lower-grid">
        <div className="ios-grouped-card itinerary-stops">
          {items.map((item, index) => (
            <button type="button" key={item.id} className="ios-list-row itinerary-stop" onClick={() => onPlace(item.id)}>
              <span className="stop-index tabular-nums">0{index + 1}</span>
              <i className="stop-connector" aria-hidden="true" />
              <span className="stop-copy">
                <b>{item.name}</b>
                <small>{item.short}</small>
                <small className="stop-time">Flexible timing · {item.kind}</small>
              </span>
              <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
            </button>
          ))}
        </div>

        <aside className="itinerary-side-col">
          <a
            className="detail-source detail-source--link"
            href={places[0]?.sourceUrl ?? 'https://uzbekistan.travel/en/i/namangan-en/'}
            target="_blank"
            rel="noreferrer"
          >
            <div>
              <span className="eyebrow">WHY THESE STOPS?</span>
              <strong>Namangan overview · Uzbekistan Travel</strong>
            </div>
            <span className="detail-source-icon" aria-hidden="true">
              <ExternalLink size={16} />
            </span>
          </a>

          <p className="detail-limit">
            <Info size={14} aria-hidden="true" />
            <span>No opening hours, transport times, or exact walking distances are included in this outline.</span>
          </p>
        </aside>
      </div>
    </div>
  );
}

export function PhrasebookView({
  phrases: allPhrases,
  savedPhrases,
  onToggleSaved,
  onRemovePhrase,
  onResetPhrases,
  onAskGuide,
  onBack,
  onToast,
}: {
  phrases: TravelPhrase[];
  savedPhrases: string[];
  onToggleSaved: (uzbekText: string) => void;
  onRemovePhrase: (id: string) => void;
  onResetPhrases: () => void;
  onAskGuide: () => void;
  onBack: () => void;
  onToast: (text: string) => void;
}) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [spotlightPhrase, setSpotlightPhrase] = useState<TravelPhrase | null>(null);
  const copyTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!spotlightPhrase) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSpotlightPhrase(null);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [spotlightPhrase]);

  const categories = ['All', 'Saved', ...new Set(allPhrases.map((item) => item.category))];
  const normalizedQuery = query.trim().toLowerCase();
  const hasCustom = allPhrases.some((item) => item.isCustom);

  const phrases = useMemo(() => {
    const filtered = allPhrases.filter((item) => {
      if (filter === 'Saved' && !savedPhrases.includes(item.uzbek)) return false;
      if (filter !== 'All' && filter !== 'Saved' && item.category !== filter) return false;
      if (!normalizedQuery) return true;
      return (
        item.english.toLowerCase().includes(normalizedQuery) ||
        item.uzbek.toLowerCase().includes(normalizedQuery) ||
        item.russian.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery)
      );
    });
    if (filter === 'All' && savedPhrases.length > 0) {
      return [...filtered].sort((a, b) => {
        const aSaved = savedPhrases.includes(a.uzbek) ? 0 : 1;
        const bSaved = savedPhrases.includes(b.uzbek) ? 0 : 1;
        return aSaved - bSaved;
      });
    }
    return filtered;
  }, [allPhrases, filter, normalizedQuery, savedPhrases]);

  async function copyUzbek(text: string) {
    try {
      if (!navigator.clipboard) {
        onToast('Copy is not available in this browser');
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopiedKey(text);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
      onToast('Uzbek phrase copied');
    } catch {
      onToast('Copy is not available in this browser');
    }
  }

  return (
    <>
      <div className="phrasebook-page page-enter">
        <div className="phrasebook-topbar">
          <button type="button" className="back-link" onClick={onBack}>
            <ArrowLeft size={17} aria-hidden="true" /> Back
          </button>
          <div className="phrasebook-top-actions">
            {hasCustom && (
              <button type="button" className="phrase-top-pill" onClick={onResetPhrases}>
                <span>Reset defaults</span>
              </button>
            )}
            <button type="button" className="phrase-top-pill is-accent" onClick={onAskGuide}>
              <Sparkles size={14} aria-hidden="true" />
              <span>Manage with AI Guide</span>
            </button>
          </div>
        </div>

        <div className="page-heading">
          <span className="eyebrow">A POCKET PHRASEBOOK</span>
          <h1>
            A few helpful
            <br />
            words.
          </h1>
          <p>
            Clean Uzbek travel phrases with one-tap copy, large-text display for locals, and live updates from
            Yo‘lboshchi AI.
          </p>
        </div>

        <div className="phrase-toolbar">
          <label className="phrase-search-field">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search English, Uzbek, or Russian..."
              aria-label="Search phrases"
            />
            {query && (
              <button
                type="button"
                className="phrase-search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear phrase search"
              >
                <X size={14} />
              </button>
            )}
          </label>

          <div className="apple-segmented phrase-segmented" role="tablist" aria-label="Filter phrases">
            {categories.map((item) => {
              const active = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={active ? 'apple-segment is-active' : 'apple-segment'}
                  onClick={() => setFilter(item)}
                >
                  <span>{item}</span>
                  {item === 'Saved' && savedPhrases.length > 0 && (
                    <span className="apple-segment-count tabular-nums">{savedPhrases.length}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {phrases.length > 0 ? (
          <div className="phrasebook-grid">
            {phrases.map((item) => {
              const isSaved = savedPhrases.includes(item.uzbek);
              const isCopied = copiedKey === item.uzbek;
              return (
                <article className="phrase-card" key={item.id}>
                  <div className="phrase-card-top">
                    <span className="phrase-category-label">
                      {item.category}
                      {item.isCustom ? ' · AI' : ''}
                    </span>
                    <div className="phrase-card-top-actions">
                      {item.isCustom && (
                        <button
                          type="button"
                          className="phrase-star-btn phrase-delete-btn"
                          onClick={() => onRemovePhrase(item.id)}
                          aria-label={`Delete ${item.uzbek}`}
                          title="Remove phrase"
                        >
                          <Trash2 size={15} strokeWidth={1.85} />
                        </button>
                      )}
                      <button
                        type="button"
                        className={isSaved ? 'phrase-star-btn is-saved' : 'phrase-star-btn'}
                        onClick={() => onToggleSaved(item.uzbek)}
                        aria-label={isSaved ? `Remove ${item.uzbek} from saved` : `Save ${item.uzbek}`}
                        aria-pressed={isSaved}
                      >
                        <Star size={17} fill={isSaved ? 'currentColor' : 'none'} strokeWidth={1.85} />
                      </button>
                    </div>
                  </div>

                  <div className="phrase-primary">
                    <small>O‘zbekcha</small>
                    <strong lang="uz">{item.uzbek}</strong>
                  </div>

                  <div className="phrase-translations">
                    <div className="phrase-line">
                      <small>English</small>
                      <span>{item.english}</span>
                    </div>
                    <div className="phrase-line">
                      <small>Русский</small>
                      <span lang="ru">{item.russian}</span>
                    </div>
                  </div>

                  <div className="phrase-actions" role="group" aria-label={`Actions for ${item.english}`}>
                    <button
                      type="button"
                      className={isCopied ? 'phrase-action-btn is-done' : 'phrase-action-btn'}
                      onClick={() => copyUzbek(item.uzbek)}
                    >
                      {isCopied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      className="phrase-action-btn phrase-action-btn--show"
                      onClick={() => setSpotlightPhrase(item)}
                    >
                      <Maximize2 size={15} aria-hidden="true" />
                      <span>Show</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="phrase-empty-card">
            <p>
              {filter === 'Saved'
                ? 'No saved phrases yet. Star any phrase to pin it here for quick access.'
                : 'No phrases matched your search. You can also ask Yo‘lboshchi AI to add custom phrases.'}
            </p>
            <button
              type="button"
              className="text-action"
              onClick={() => {
                setFilter('All');
                setQuery('');
              }}
            >
              Show all phrases
            </button>
          </div>
        )}

        <p className="source-note">
          <Info size={14} aria-hidden="true" />
          <span>Ask Yo‘lboshchi AI anytime to add, edit, or remove phrases in your Pocket Phrasebook.</span>
        </p>
      </div>

      {spotlightPhrase && (
        <div
          className="wallet-sheet-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSpotlightPhrase(null);
          }}
        >
          <div
            className="phrase-spotlight-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Show Uzbek phrase: ${spotlightPhrase.uzbek}`}
          >
            <div className="phrase-spotlight-top">
              <span className="phrase-category-label">{spotlightPhrase.category}</span>
              <button
                type="button"
                className="wallet-modal-close"
                onClick={() => setSpotlightPhrase(null)}
                aria-label="Close large phrase card"
              >
                <X size={18} />
              </button>
            </div>

            <div className="phrase-spotlight-body">
              <small>SHOW TO A LOCAL · O‘ZBEKCHA</small>
              <strong lang="uz">{spotlightPhrase.uzbek}</strong>
            </div>

            <div className="phrase-translations">
              <div className="phrase-line">
                <small>English</small>
                <span>{spotlightPhrase.english}</span>
              </div>
              <div className="phrase-line">
                <small>Русский</small>
                <span lang="ru">{spotlightPhrase.russian}</span>
              </div>
            </div>

            <div className="phrase-spotlight-actions">
              <button
                type="button"
                className="outline-button"
                onClick={() => onToggleSaved(spotlightPhrase.uzbek)}
              >
                <Star
                  size={16}
                  fill={savedPhrases.includes(spotlightPhrase.uzbek) ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>{savedPhrases.includes(spotlightPhrase.uzbek) ? 'Saved' : 'Save phrase'}</span>
              </button>
              <button
                type="button"
                className="primary-button"
                onClick={() => copyUzbek(spotlightPhrase.uzbek)}
              >
                {copiedKey === spotlightPhrase.uzbek ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Copy size={16} aria-hidden="true" />
                )}
                <span>{copiedKey === spotlightPhrase.uzbek ? 'Copied' : 'Copy Uzbek'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const PASS_KIND_OPTIONS: WalletPass['kind'][] = ['Attraction', 'Museum', 'Transit', 'Stay'];

const PASS_TEMPLATES: Omit<WalletPass, 'id'>[] = [
  {
    title: 'Afsonalar Vodiysi Entry Note',
    venue: 'Namangan Park Complex',
    dateLabel: 'Flexible pass',
    code: 'NAM-AFS-024',
    kind: 'Attraction',
  },
  {
    title: 'Museum of Local Lore',
    venue: 'Central Namangan',
    dateLabel: 'Check hours locally',
    code: 'NAM-MUS-108',
    kind: 'Museum',
  },
  {
    title: 'Tashkent – Namangan Rail',
    venue: 'Regional Rail Note',
    dateLabel: 'Booking reference',
    code: 'UZR-742-NMG',
    kind: 'Transit',
  },
];

function passKindIcon(kind: WalletPass['kind']) {
  switch (kind) {
    case 'Transit':
      return <TrainFront size={17} strokeWidth={1.9} aria-hidden="true" />;
    case 'Museum':
      return <Landmark size={17} strokeWidth={1.9} aria-hidden="true" />;
    case 'Stay':
      return <Building2 size={17} strokeWidth={1.9} aria-hidden="true" />;
    case 'Attraction':
      return <Ticket size={17} strokeWidth={1.9} aria-hidden="true" />;
  }
}

export function TicketsView({
  onBack,
  onExplore,
  onToast,
}: {
  onBack: () => void;
  onExplore: () => void;
  onToast?: (text: string) => void;
}) {
  const [passes, setPasses] = useState<WalletPass[]>(() => {
    try {
      const raw = localStorage.getItem(STORE.walletTickets);
      const parsed = raw ? (JSON.parse(raw) as WalletPass[]) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [selectedPassId, setSelectedPassId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [dateLabel, setDateLabel] = useState('Day 1');
  const [code, setCode] = useState('');
  const [kind, setKind] = useState<WalletPass['kind']>('Attraction');

  useEffect(() => {
    try {
      localStorage.setItem(STORE.walletTickets, JSON.stringify(passes));
    } catch {
      /* storage may be disabled */
    }
  }, [passes]);

  useEffect(() => {
    if (!addOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setAddOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [addOpen]);

  const activePass = passes.find((item) => item.id === selectedPassId) ?? passes[0] ?? null;

  function addPassNote(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) {
      onToast?.('Enter a pass or ticket title');
      return;
    }
    const created: WalletPass = {
      id: `pass-${Date.now()}`,
      title: title.trim(),
      venue: venue.trim() || 'Namangan',
      dateLabel: dateLabel.trim() || 'Trip note',
      code: (code.trim() || `ARO-${String(Date.now()).slice(-4)}`).toUpperCase(),
      kind,
    };
    setPasses((prev) => [created, ...prev]);
    setSelectedPassId(created.id);
    setTitle('');
    setVenue('');
    setCode('');
    setAddOpen(false);
    onToast?.('Saved pass note to Wallet');
  }

  function addQuickTemplate(template: Omit<WalletPass, 'id'>) {
    const created: WalletPass = { ...template, id: `pass-${Date.now()}` };
    setPasses((prev) => [created, ...prev]);
    setSelectedPassId(created.id);
    onToast?.(`Added ${template.title}`);
  }

  function removePass(id: string) {
    setPasses((prev) => prev.filter((item) => item.id !== id));
    if (selectedPassId === id) setSelectedPassId(null);
    onToast?.('Pass note removed');
  }

  return (
    <>
      <div className="wallet-page tickets-wallet-page page-enter">
        <div className="wallet-subpage-top">
          <button type="button" className="back-link" onClick={onBack}>
            <ArrowLeft size={17} aria-hidden="true" /> Back
          </button>
          <button type="button" className="wallet-pace-edit" onClick={() => setAddOpen(true)}>
            <Plus size={14} aria-hidden="true" />
            <span>Add Pass</span>
          </button>
        </div>

        <div className="wallet-workspace-grid">
          <div className="wallet-primary-col">
            <div className="wallet-section-head">
              <h1>Tickets &amp; Passes</h1>
            </div>

            <section className="wallet-obsidian-card wallet-pass-hero" aria-label="Travel pass card">
              <div className="wallet-card-top">
                <span className="wallet-card-brand">ARO Passes</span>
                <span className="wallet-card-currency">
                  {activePass ? activePass.kind.toUpperCase() : 'LOCAL'}
                </span>
              </div>

              <div className="wallet-balance-block">
                <span className="wallet-balance-label">
                  {activePass ? activePass.venue : 'Namangan Travel Wallet'}
                </span>
                <strong className="wallet-balance-value wallet-pass-title">
                  {activePass ? activePass.title : 'No passes saved yet'}
                </strong>
                <span className="wallet-daily-chip tabular-nums">
                  {activePass
                    ? `${activePass.dateLabel} · Ref ${activePass.code}`
                    : 'Keep confirmation codes and entry notes right beside your UZS budget.'}
                </span>
              </div>

              <div className="wallet-card-bottom">
                <span className="wallet-card-number tabular-nums">
                  {activePass ? activePass.code : '•••• •••• PASS'}
                </span>
                <button type="button" className="wallet-card-plan-btn" onClick={() => setAddOpen(true)}>
                  <QrCode size={13} aria-hidden="true" />
                  <span>{activePass ? 'New Pass' : 'Add Note'}</span>
                </button>
              </div>
            </section>

            <div className="wallet-actions-grid" role="group" aria-label="Ticket actions">
              <button type="button" className="wallet-action-tile" onClick={() => setAddOpen(true)}>
                <span className="wallet-tile-badge" aria-hidden="true">
                  <Plus size={18} strokeWidth={2.2} />
                </span>
                <strong>Add Pass</strong>
              </button>

              <button type="button" className="wallet-action-tile" onClick={onExplore}>
                <span className="wallet-tile-badge" aria-hidden="true">
                  <Compass size={18} strokeWidth={2} />
                </span>
                <strong>Explore</strong>
              </button>

              <button type="button" className="wallet-action-tile" onClick={onBack}>
                <span className="wallet-tile-badge" aria-hidden="true">
                  <WalletCards size={18} strokeWidth={2} />
                </span>
                <strong>Wallet</strong>
              </button>
            </div>
          </div>

          <section className="wallet-ledger-col" aria-label="Saved passes and quick templates">
            <div className="wallet-ledger-head">
              <h2>Saved Passes</h2>
              <span className="wallet-pace-meta tabular-nums">{passes.length} total</span>
            </div>

            {passes.length > 0 ? (
              <ul className="wallet-tx-list">
                {passes.map((item) => {
                  const isActive = activePass?.id === item.id;
                  return (
                    <li
                      key={item.id}
                      className={isActive ? 'wallet-tx-row wallet-pass-row is-active' : 'wallet-tx-row wallet-pass-row'}
                    >
                      <button
                        type="button"
                        className="wallet-pass-select"
                        onClick={() => setSelectedPassId(item.id)}
                      >
                        <span className="wallet-tx-icon" aria-hidden="true">
                          {passKindIcon(item.kind)}
                        </span>
                        <div className="wallet-tx-copy">
                          <strong>{item.title}</strong>
                          <span className="tabular-nums">
                            {item.venue} · {item.code}
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        className="wallet-tx-delete"
                        onClick={() => removePass(item.id)}
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="wallet-empty-ledger">
                <p>
                  No live bookings are connected in this preview. Save a local ticket or reservation note below to keep
                  references handy.
                </p>
                <div className="wallet-template-list">
                  {PASS_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.code}
                      type="button"
                      className="wallet-preset-btn"
                      onClick={() => addQuickTemplate(tpl)}
                    >
                      + {tpl.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="wallet-preview-note">
              Personal travel notes only — ARO does not issue or verify live tickets or QR boarding passes.
            </p>
          </section>
        </div>
      </div>

      {addOpen && (
        <div
          className="wallet-sheet-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setAddOpen(false);
          }}
        >
          <div className="wallet-modal-sheet" role="dialog" aria-modal="true" aria-label="Add local pass note">
            <span className="wallet-sheet-grabber" aria-hidden="true" />
            <div className="wallet-modal-head">
              <h3>Add Pass Note</h3>
              <button
                type="button"
                className="wallet-modal-close"
                onClick={() => setAddOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form className="wallet-sheet-form" onSubmit={addPassNote}>
              <label>
                Pass or booking title
                <input
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Tashkent – Namangan Train"
                  required
                />
              </label>

              <div className="wallet-sheet-field">
                <span>Type</span>
                <div className="wallet-category-row" role="group" aria-label="Pass type">
                  {PASS_KIND_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={kind === option ? 'wallet-preset-btn is-active' : 'wallet-preset-btn'}
                      onClick={() => setKind(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <label>
                Location or provider
                <input
                  type="text"
                  value={venue}
                  onChange={(event) => setVenue(event.target.value)}
                  placeholder="Namangan Central"
                />
              </label>

              <label>
                Reference code
                <input
                  type="text"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Optional · e.g. UZR-742"
                />
              </label>

              <label>
                Date or note
                <input
                  type="text"
                  value={dateLabel}
                  onChange={(event) => setDateLabel(event.target.value)}
                  placeholder="Day 1 · Morning"
                />
              </label>

              <div className="wallet-sheet-actions">
                <button
                  type="button"
                  className="wallet-sheet-cancel"
                  onClick={() => setAddOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="wallet-sheet-submit">
                  Save Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export function EmptySecondaryView({
  kind,
  onBack,
  onOpenWallet,
}: {
  kind: 'notifications' | 'help';
  onBack: () => void;
  onOpenWallet?: () => void;
}) {
  const help = kind === 'help';
  return (
    <div className="wallet-page secondary-wallet-page page-enter">
      <div className="wallet-subpage-top">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" /> Back
        </button>
      </div>

      <div className="wallet-section-head">
        <h1>{help ? 'Help & About' : 'Notifications'}</h1>
      </div>

      <section className="wallet-obsidian-card wallet-compact-banner" aria-label={help ? 'About ARO' : 'Alert status'}>
        <div className="wallet-card-top">
          <span className="wallet-card-brand">{help ? 'ARO Guide' : 'Activity'}</span>
          <span className="wallet-card-currency">{help ? 'PREVIEW' : 'QUIET'}</span>
        </div>
        <div className="wallet-balance-block">
          <span className="wallet-balance-label">{help ? 'Namangan Companion' : 'Travel Alerts'}</span>
          <strong className="wallet-balance-value wallet-pass-title">
            {help ? 'Clear expectations.' : 'All caught up.'}
          </strong>
          <span className="wallet-daily-chip">
            {help
              ? 'Local travel notes, offline map pins, and private UZS budget tracking.'
              : 'Live push alerts stay quiet until a connected booking service is enabled.'}
          </span>
        </div>
      </section>

      <section className="wallet-ledger-col wallet-secondary-card">
        <div className="wallet-ledger-head">
          <h2>{help ? 'How It Works' : 'Recent Updates'}</h2>
          {!help && onOpenWallet && (
            <button type="button" className="wallet-view-all" onClick={onOpenWallet}>
              My Wallet
            </button>
          )}
        </div>

        {help ? (
          <ul className="wallet-tx-list">
            <li className="wallet-tx-row">
              <span className="wallet-tx-icon" aria-hidden="true">
                <Info size={17} />
              </span>
              <div className="wallet-tx-copy">
                <strong>Local guide notes</strong>
                <span>Every place card links to its curated reference source.</span>
              </div>
            </li>
            <li className="wallet-tx-row">
              <span className="wallet-tx-icon" aria-hidden="true">
                <MapGlyph size={17} />
              </span>
              <div className="wallet-tx-copy">
                <strong>Map data</strong>
                <span>Interactive tiles and location pins use OpenStreetMap.</span>
              </div>
            </li>
            <li className="wallet-tx-row">
              <span className="wallet-tx-icon" aria-hidden="true">
                <ShieldCheck size={17} />
              </span>
              <div className="wallet-tx-copy">
                <strong>Private by default</strong>
                <span>Bookmarks, budget splits, and passes stay on this device.</span>
              </div>
            </li>
          </ul>
        ) : (
          <ul className="wallet-tx-list">
            <li className="wallet-tx-row">
              <span className="wallet-tx-icon is-fund" aria-hidden="true">
                <Bell size={17} />
              </span>
              <div className="wallet-tx-copy">
                <strong>UZS Wallet ready</strong>
                <span>Budget edits, top-ups, and daily allowance updates sync locally.</span>
              </div>
            </li>
            <li className="wallet-tx-row">
              <span className="wallet-tx-icon" aria-hidden="true">
                <ShieldCheck size={17} />
              </span>
              <div className="wallet-tx-copy">
                <strong>No external push service</strong>
                <span>Connected airline or hotel notifications are not active yet.</span>
              </div>
            </li>
          </ul>
        )}
      </section>
    </div>
  );
}
