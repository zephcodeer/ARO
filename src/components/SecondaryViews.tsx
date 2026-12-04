import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleHelp,
  Clock3,
  Compass,
  Copy,
  ExternalLink,
  Globe2,
  Info,
  Map as MapGlyph,
  MapPin,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Ticket,
  X,
} from 'lucide-react';
import { dayPlan, languages, places, travelPhrases, type Place } from '../data';

export function SearchView({
  query,
  onQuery,
  recent,
  onSearch,
  onPlace,
  onBack,
  onClear,
}: {
  query: string;
  onQuery: (value: string) => void;
  recent: string[];
  onSearch: (query?: string) => void;
  onPlace: (id: string) => void;
  onBack: () => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const value = query.trim().toLowerCase();
    return value
      ? places.filter((item) => (item.name + ' ' + item.kind + ' ' + item.short).toLowerCase().includes(value))
      : places;
  }, [query]);

  return (
    <div className="search-page page-enter">
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Back
      </button>
      <div className="search-screen-heading">
        <span className="eyebrow">UNIVERSAL SEARCH</span>
        <h1>
          Find a place
          <br />
          or a little context.
        </h1>
      </div>
      <form
        className="search-box"
        onSubmit={(event) => {
          event.preventDefault();
          onSearch(query);
        }}
      >
        <Search size={20} aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Try Axsikent or a museum"
          aria-label="Search the local guide"
        />
        {query && (
          <button type="button" onClick={() => onQuery('')} aria-label="Clear search">
            <X size={17} />
          </button>
        )}
      </form>

      {!query && recent.length > 0 && (
        <section className="recent-searches">
          <div className="section-heading">
            <h2>Recent searches</h2>
            <button onClick={onClear}>Clear</button>
          </div>
          <div className="bento-list-card">
            {recent.slice(0, 4).map((item) => (
              <button
                key={item}
                className="recent-search-row"
                onClick={() => {
                  onQuery(item);
                  onSearch(item);
                }}
              >
                <Clock3 size={15} aria-hidden="true" />
                <span>{item}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="search-results">
        <span className="eyebrow tabular-nums">
          {query ? `${results.length} ${results.length === 1 ? 'GUIDE RESULT' : 'GUIDE RESULTS'}` : 'NAMANGAN GUIDE'}
        </span>
        {results.length ? (
          <div className="bento-list-card">
            {results.map((item) => (
              <button key={item.id} className="search-result-row" onClick={() => onPlace(item.id)}>
                <span className="search-result-icon" aria-hidden="true">
                  <MapPin size={17} />
                </span>
                <span>
                  <strong>{item.name}</strong>
                  <small>{item.kind}</small>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : (
          <div className="search-empty">
            <Search size={22} aria-hidden="true" />
            <h2>No guide match yet</h2>
            <p>This local preview covers a small set of Namangan places. Try a different name.</p>
          </div>
        )}
      </section>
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
  onBack,
  onToast,
}: {
  theme: 'light' | 'dark';
  onTheme: (value: 'light' | 'dark') => void;
  language: string;
  onLanguage: () => void;
  personalization: boolean;
  onPersonalization: (value: boolean) => void;
  onBack: () => void;
  onToast: (text: string) => void;
}) {
  return (
    <div className="settings-page page-enter">
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Back
      </button>
      <div className="page-heading">
        <span className="eyebrow">PREFERENCES</span>
        <h1>
          Make it
          <br />
          feel like yours.
        </h1>
        <p>These settings are stored in this browser.</p>
      </div>

      <section className="settings-group">
        <span className="eyebrow">APPEARANCE</span>
        <div className="setting-row">
          <span className="setting-icon" aria-hidden="true">
            {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
          </span>
          <span>
            <b>Appearance</b>
            <small>{theme === 'light' ? 'Light' : 'Dark'} mode</small>
          </span>
          <div className="segmented-control" role="group" aria-label="Appearance">
            <button
              className={theme === 'light' ? 'selected' : ''}
              onClick={() => onTheme('light')}
              aria-label="Light appearance"
              aria-pressed={theme === 'light'}
            >
              <Sun size={15} />
            </button>
            <button
              className={theme === 'dark' ? 'selected' : ''}
              onClick={() => onTheme('dark')}
              aria-label="Dark appearance"
              aria-pressed={theme === 'dark'}
            >
              <Moon size={15} />
            </button>
          </div>
        </div>
        <button className="setting-row setting-button" onClick={onLanguage}>
          <span className="setting-icon" aria-hidden="true">
            <Globe2 size={18} />
          </span>
          <span>
            <b>Language</b>
            <small>{languages.find((item) => item.id === language)?.native ?? 'English'}</small>
          </span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </section>

      <section className="settings-group">
        <span className="eyebrow">PRIVACY</span>
        <div className="setting-row">
          <span className="setting-icon" aria-hidden="true">
            <Sparkles size={18} />
          </span>
          <span>
            <b>Local personalization</b>
            <small>Use saved places for in-app suggestions</small>
          </span>
          <button
            role="switch"
            aria-checked={personalization}
            aria-label="Local personalization"
            className={personalization ? 'toggle toggle--on' : 'toggle'}
            onClick={() => onPersonalization(!personalization)}
          >
            <i />
          </button>
        </div>
        <button
          className="setting-row setting-button"
          onClick={() => onToast('No location history is stored by this preview')}
        >
          <span className="setting-icon" aria-hidden="true">
            <MapPin size={18} />
          </span>
          <span>
            <b>Location history</b>
            <small>No location history stored</small>
          </span>
          <Info size={17} aria-hidden="true" />
        </button>
        <button
          className="setting-row setting-button"
          onClick={() => onToast('No guide conversation is sent to a server')}
        >
          <span className="setting-icon" aria-hidden="true">
            <ShieldCheck size={18} />
          </span>
          <span>
            <b>Guide conversation</b>
            <small>Messages stay in this page session</small>
          </span>
          <Info size={17} aria-hidden="true" />
        </button>
      </section>

      <section className="settings-group">
        <span className="eyebrow">THIS PREVIEW</span>
        <button
          className="setting-row setting-button"
          onClick={() => onToast('Offline downloads are not available yet')}
        >
          <span className="setting-icon" aria-hidden="true">
            <Info size={18} />
          </span>
          <span>
            <b>Offline places</b>
            <small>Not available in this version</small>
          </span>
          <Info size={17} aria-hidden="true" />
        </button>
        <button
          className="setting-row setting-button"
          onClick={() => onToast('Account deletion is unavailable without an account service')}
        >
          <span className="setting-icon" aria-hidden="true">
            <CircleHelp size={18} />
          </span>
          <span>
            <b>Account &amp; data</b>
            <small>Guest preview · no account exists</small>
          </span>
          <Info size={17} aria-hidden="true" />
        </button>
      </section>
      <p className="settings-footnote">There is no server account, location history, or connected third-party service.</p>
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
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Back
      </button>
      <div className="page-heading">
        <span className="eyebrow">LANGUAGE</span>
        <h1>
          Travel in
          <br />
          your own words.
        </h1>
        <p>Choose a language for core app navigation and discovery headings.</p>
      </div>
      <div className="language-options">
        {languages.map((item) => (
          <button
            key={item.id}
            className={language === item.id ? 'language-option language-option--active' : 'language-option'}
            onClick={() => {
              onLanguage(item.id);
              onBack();
            }}
          >
            <span>
              <strong>{item.native}</strong>
              <small>{item.label}</small>
            </span>
            {language === item.id && <Check size={18} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <p className="settings-footnote">Full translations for all local content are still in progress.</p>
    </div>
  );
}

export function PassportView({
  visited,
  saved,
  onPlace,
  onBack,
}: {
  visited: string[];
  saved: string[];
  onPlace: (id: string) => void;
  onBack: () => void;
}) {
  return (
    <div className="passport-page page-enter">
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Back to profile
      </button>
      <div className="passport-cover">
        <div className="passport-cover-top">
          <span className="passport-stamp" aria-hidden="true">
            <Compass size={26} />
          </span>
          <svg className="passport-ring" width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
            <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="6" />
            <circle
              cx="30"
              cy="30"
              r="24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${Math.max(0.06, visited.length / Math.max(1, places.length)) * 150.8} 150.8`}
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
        <p>A personal collection of places you choose to mark as visited.</p>
        <div className="passport-cover-bottom tabular-nums">
          <span>YOUR COLLECTION</span>
          <span>
            {visited.length} / {places.length}
          </span>
        </div>
      </div>

      <section className="passport-list">
        <div className="section-heading">
          <div>
            <span className="eyebrow">NAMANGAN NOTES</span>
            <h2>Your places</h2>
          </div>
        </div>
        <div className="bento-list-card">
          {places.map((item) => (
            <button key={item.id} onClick={() => onPlace(item.id)} className="passport-place">
              <span className={visited.includes(item.id) ? 'passport-check passport-check--done' : 'passport-check'}>
                {visited.includes(item.id) && <Check size={15} aria-hidden="true" />}
              </span>
              <span>
                <b>{item.name}</b>
                <small>
                  {visited.includes(item.id)
                    ? 'Marked visited by you'
                    : saved.includes(item.id)
                      ? 'Saved for later'
                      : 'Not visited yet'}
                </small>
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
      <p className="settings-footnote">A personal collection, not an official identity document.</p>
    </div>
  );
}

export function ItineraryView({
  saved,
  placeIds,
  onSave,
  onPlace,
  onMap,
  onBack,
}: {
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
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Back
      </button>
      <div className="page-heading">
        <span className="eyebrow">A FLEXIBLE OUTLINE · NAMANGAN</span>
        <h1>
          One easy
          <br />
          city day.
        </h1>
        <p>A few places the local tourism guide groups around Babur Park. Set your own pace.</p>
      </div>
      <div className="itinerary-notice">
        <Info size={16} aria-hidden="true" />
        <span>No opening hours, transport times, or exact walking route are included.</span>
      </div>

      <section className="route-overview-card" aria-label="Illustrative overview of the day plan">
        <div className="route-overview-map">
          <div className="route-map-top">
            <span>YOUR CITY DAY · NAMANGAN</span>
            <button onClick={onMap}>
              See map <ArrowUpRight size={14} aria-hidden="true" />
            </button>
          </div>
          <svg viewBox="0 0 720 300" role="img" aria-label="Schematic connecting three nearby stops, not a walking route">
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
          <span className="eyebrow">THREE PLACES · YOUR OWN PACE</span>
          <h2>A gentle city day</h2>
          <p>Choose a stop below to open its local notes.</p>
          <span className="route-stop-count tabular-nums">
            <i aria-hidden="true" />
            <i aria-hidden="true" />
            <i aria-hidden="true" />
            {items.length} {items.length === 1 ? 'stop' : 'stops'} in this outline
          </span>
        </div>
      </section>

      <div className="itinerary-stops">
        {items.map((item, index) => (
          <button key={item.id} className="itinerary-stop" onClick={() => onPlace(item.id)}>
            <span className="stop-index tabular-nums">0{index + 1}</span>
            <i className="stop-connector" aria-hidden="true" />
            <span className="stop-copy">
              <b>{item.name}</b>
              <small>{item.short}</small>
              <small className="stop-time">Choose your own timing</small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="itinerary-actions">
        <button className="primary-button" onClick={onSave}>
          {saved ? <Check size={16} aria-hidden="true" /> : <span aria-hidden="true">+</span>}
          <span>{saved ? 'Saved to your trip' : 'Save this day'}</span>
        </button>
      </div>

      <a className="detail-source detail-source--link" href={places[0].sourceUrl} target="_blank" rel="noreferrer">
        <div>
          <span className="eyebrow">WHY THESE STOPS?</span>
          <strong>Namangan overview · Uzbekistan Travel</strong>
        </div>
        <span className="detail-source-icon" aria-hidden="true">
          <ExternalLink size={16} />
        </span>
      </a>
    </div>
  );
}

export function PhrasebookView({ onBack, onToast }: { onBack: () => void; onToast: (text: string) => void }) {
  const [filter, setFilter] = useState('All phrases');
  const filters = ['All phrases', ...new Set(travelPhrases.map((item) => item.category))];
  const phrases = travelPhrases.filter((item) => filter === 'All phrases' || item.category === filter);

  async function copyUzbek(text: string) {
    try {
      if (!navigator.clipboard) {
        onToast('Copy is not available in this browser');
        return;
      }
      await navigator.clipboard.writeText(text);
      onToast('Uzbek phrase copied');
    } catch {
      onToast('Copy is not available in this browser');
    }
  }

  return (
    <div className="phrasebook-page page-enter">
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Back
      </button>
      <div className="page-heading">
        <span className="eyebrow">A POCKET PHRASEBOOK</span>
        <h1>
          A few helpful
          <br />
          words.
        </h1>
        <p>Simple Uzbek phrases with English and Russian translations. Tap the copy button to use one.</p>
      </div>
      <div className="map-filter-row phrase-filter-row" role="group" aria-label="Filter phrases">
        {filters.map((item) => (
          <button
            key={item}
            className={filter === item ? 'filter-chip filter-chip--active' : 'filter-chip'}
            onClick={() => setFilter(item)}
            aria-pressed={filter === item}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="phrasebook-grid">
        {phrases.map((item) => (
          <article className="phrase-card" key={item.english}>
            <div className="phrase-card-top">
              <span className="eyebrow">{item.category}</span>
              <button
                className="icon-button"
                onClick={() => copyUzbek(item.uzbek)}
                aria-label={'Copy Uzbek phrase: ' + item.uzbek}
              >
                <Copy size={17} />
              </button>
            </div>
            <div className="phrase-line">
              <small>ENGLISH</small>
              <strong>{item.english}</strong>
            </div>
            <div className="phrase-line phrase-line--uzbek">
              <small>O‘ZBEKCHA</small>
              <strong lang="uz">{item.uzbek}</strong>
            </div>
            <div className="phrase-line">
              <small>РУССКИЙ</small>
              <strong lang="ru">{item.russian}</strong>
            </div>
          </article>
        ))}
      </div>
      <p className="source-note">
        <Info size={14} aria-hidden="true" />
        <span>A small static phrasebook adapted from the supplied app. It does not translate free-form text.</span>
      </p>
    </div>
  );
}

export function TicketsView({ onBack, onExplore }: { onBack: () => void; onExplore: () => void }) {
  return (
    <div className="tickets-page page-enter">
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Back
      </button>
      <div className="page-heading">
        <span className="eyebrow">TRAVEL DOCUMENTS</span>
        <h1>
          Everything for
          <br />
          the journey.
        </h1>
        <p>Bookings and passes can live here when connected.</p>
      </div>
      <div className="empty-tickets">
        <span className="ticket-illustration" aria-hidden="true">
          <Ticket size={25} />
        </span>
        <span className="eyebrow">NO BOOKINGS YET</span>
        <h2>
          Your travel documents
          <br />
          will gather here.
        </h2>
        <p>
          There are no tickets or confirmed bookings in this local preview. ARO is not connected to a booking or
          payment provider.
        </p>
        <button className="outline-button" onClick={onExplore}>
          Explore Namangan <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function EmptySecondaryView({ kind, onBack }: { kind: 'notifications' | 'help'; onBack: () => void }) {
  const help = kind === 'help';
  return (
    <div className="secondary-page page-enter">
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Back
      </button>
      <div className="page-heading">
        <span className="eyebrow">{help ? 'HELP & ABOUT' : 'NOTIFICATIONS'}</span>
        <h1>
          {help ? (
            <>
              Travel with
              <br />
              clear expectations.
            </>
          ) : (
            <>
              Nothing urgent
              <br />
              to interrupt you.
            </>
          )}
        </h1>
        <p>
          {help
            ? 'ARO is an early Namangan guide prototype.'
            : 'Travel updates will appear here when a connected service is available.'}
        </p>
      </div>
      {help ? (
        <div className="help-list">
          <div>
            <span className="setting-icon" aria-hidden="true">
              <Info size={18} />
            </span>
            <span>
              <b>Local guide notes</b>
              <small>Every place detail includes its source.</small>
            </span>
          </div>
          <div>
            <span className="setting-icon" aria-hidden="true">
              <MapGlyph size={18} />
            </span>
            <span>
              <b>Map data</b>
              <small>Map tiles and pins come from OpenStreetMap.</small>
            </span>
          </div>
          <div>
            <span className="setting-icon" aria-hidden="true">
              <ShieldCheck size={18} />
            </span>
            <span>
              <b>Data in this preview</b>
              <small>Your preferences stay in this browser.</small>
            </span>
          </div>
        </div>
      ) : (
        <div className="empty-inline empty-inline--large">
          <span className="empty-icon" aria-hidden="true">
            <Info size={19} />
          </span>
          <span>No notifications in this preview.</span>
        </div>
      )}
    </div>
  );
}
