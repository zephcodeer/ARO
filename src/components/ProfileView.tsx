import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Bookmark,
  ChevronRight,
  CreditCard,
  Fingerprint,
  HelpCircle,
  Landmark,
  Languages,
  MessageSquareText,
  Pencil,
  Settings,
  Shield,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { languages, type Place } from '../data';

export function ProfileView({
  places,
  travelerName,
  onTravelerNameChange,
  saved,
  visited,
  itinerarySaved,
  remainingUZS,
  tripDays,
  language,
  personalization,
  onLoadDemo,
  onClearDemo,
  onPhrasebook,
  onSettings,
  onLanguage,
  onPersonalization,
  onPassport,
  onItinerary,
  onTickets,
  onWallet,
  onHelp,
  onNotifications,
  onPlace,
  onToast,
}: {
  places: Place[];
  travelerName: string;
  onTravelerNameChange: (name: string) => void;
  saved: string[];
  visited: string[];
  itinerarySaved: boolean;
  remainingUZS: number;
  tripDays: number;
  language: string;
  personalization: boolean;
  onLoadDemo: () => void;
  onClearDemo: () => void;
  onPhrasebook: () => void;
  onSettings: () => void;
  onLanguage: () => void;
  onPersonalization: (value: boolean) => void;
  onPassport: () => void;
  onItinerary: () => void;
  onTickets: () => void;
  onWallet: () => void;
  onHelp: () => void;
  onNotifications: () => void;
  onPlace: (id: string) => void;
  onToast: (text: string) => void;
}) {
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [savedSheetOpen, setSavedSheetOpen] = useState(false);
  const [draftName, setDraftName] = useState(travelerName);

  useEffect(() => {
    if (!accountSheetOpen && !savedSheetOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setAccountSheetOpen(false);
        setSavedSheetOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [accountSheetOpen, savedSheetOpen]);

  const currentLangLabel = languages.find((item) => item.id === language)?.label ?? 'English';
  const hasDemoState = saved.length > 0 || visited.length > 0 || itinerarySaved;

  function saveTravelerProfile(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = draftName.trim() || 'Namangan Traveler';
    onTravelerNameChange(cleaned);
    setAccountSheetOpen(false);
    onToast('Traveler profile updated');
  }

  return (
    <>
      <div className="ios-profile-page page-enter">
        <header className="ios-profile-header">
          <div>
            <span className="eyebrow">TRAVELER ACCOUNT</span>
            <h1>Profile</h1>
          </div>
          <button
            type="button"
            className="ios-profile-edit-btn"
            onClick={() => {
              setDraftName(travelerName);
              setAccountSheetOpen(true);
            }}
          >
            <Pencil size={14} aria-hidden="true" />
            <span>Edit profile</span>
          </button>
        </header>

        <div className="ios-profile-grid">
          <div className="ios-profile-col">
            <button
              type="button"
              className="ios-identity-card ios-stagger-1"
              onClick={() => {
                setDraftName(travelerName);
                setAccountSheetOpen(true);
              }}
            >
              <span className="ios-avatar-badge" aria-hidden="true">
                <UserRound size={21} strokeWidth={1.9} />
              </span>
              <span className="ios-identity-copy">
                <strong>{travelerName}</strong>
                <small className="tabular-nums">
                  {saved.length} saved · {visited.length} visited · {remainingUZS.toLocaleString('en-US')} UZS
                </small>
              </span>
              <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
            </button>

            <section className="ios-obsidian-banner ios-stagger-2" aria-label="Namangan Demo Trip">
              <div className="ios-banner-spark" aria-hidden="true">
                <Sparkles size={22} fill="currentColor" strokeWidth={1.6} />
              </div>
              <div className="ios-banner-copy">
                <strong>Namangan Trip Pack</strong>
                <p className="tabular-nums">
                  Curated city stops, {tripDays}-day UZS budget plan, and local guide notes stored privately on device.
                </p>
              </div>
              <button
                type="button"
                className="ios-banner-cta"
                onClick={onLoadDemo}
              >
                <span>{hasDemoState ? 'Refresh' : 'Load Pack'}</span>
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </section>

            <div className="ios-grouped-card ios-stagger-5" role="group" aria-label="Saved places and language">
              <button type="button" className="ios-list-row" onClick={() => setSavedSheetOpen(true)}>
                <span className="ios-row-icon" aria-hidden="true">
                  <MessageSquareText size={18} strokeWidth={1.75} />
                </span>
                <span className="ios-row-label">Saved Places &amp; Tickets</span>
                <span className="ios-row-value tabular-nums">{saved.length}</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>

              <button type="button" className="ios-list-row" onClick={onLanguage}>
                <span className="ios-row-icon" aria-hidden="true">
                  <Languages size={18} strokeWidth={1.75} />
                </span>
                <span className="ios-row-label">Language</span>
                <span className="ios-row-value">{currentLangLabel}</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="ios-profile-col">
            <div className="ios-grouped-card ios-stagger-3" role="group" aria-label="Account and travel tools">
              <button type="button" className="ios-list-row" onClick={onSettings}>
                <span className="ios-row-icon" aria-hidden="true">
                  <Settings size={18} strokeWidth={1.75} />
                </span>
                <span className="ios-row-label">Settings</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>

              <button type="button" className="ios-list-row" onClick={onItinerary}>
                <span className="ios-row-icon" aria-hidden="true">
                  <CreditCard size={18} strokeWidth={1.75} />
                </span>
                <span className="ios-row-label">Trip Plan &amp; Itinerary</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>

              <button type="button" className="ios-list-row" onClick={onPassport}>
                <span className="ios-row-icon" aria-hidden="true">
                  <Award size={18} strokeWidth={1.75} />
                </span>
                <span className="ios-row-label">Travel Passport</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>

              <button type="button" className="ios-list-row" onClick={onWallet}>
                <span className="ios-row-icon" aria-hidden="true">
                  <Landmark size={18} strokeWidth={1.75} />
                </span>
                <span className="ios-row-label">My Wallet &amp; Passes</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>

              <div className="ios-list-row ios-list-row--switch">
                <span className="ios-row-icon" aria-hidden="true">
                  <Fingerprint size={18} strokeWidth={1.75} />
                </span>
                <span className="ios-row-label">Local Personalization</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={personalization}
                  aria-label="Local Personalization"
                  className={personalization ? 'ios-switch is-on' : 'ios-switch'}
                  onClick={() => onPersonalization(!personalization)}
                >
                  <span className="ios-switch-thumb" />
                </button>
              </div>
            </div>

            <div className="ios-grouped-card ios-stagger-4" role="group" aria-label="Preferences and privacy">
              <button type="button" className="ios-list-row" onClick={onPhrasebook}>
                <span className="ios-row-icon" aria-hidden="true">
                  <SlidersHorizontal size={18} strokeWidth={1.75} />
                </span>
                <span className="ios-row-label">Pocket Phrasebook</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>

              <button type="button" className="ios-list-row" onClick={onNotifications}>
                <span className="ios-row-icon" aria-hidden="true">
                  <Shield size={18} strokeWidth={1.75} />
                </span>
                <span className="ios-row-label">Privacy &amp; Alerts</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>

              <button type="button" className="ios-list-row" onClick={onHelp}>
                <span className="ios-row-icon" aria-hidden="true">
                  <HelpCircle size={18} strokeWidth={1.75} />
                </span>
                <span className="ios-row-label">Help &amp; Support</span>
                <ChevronRight size={17} className="ios-row-chevron" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {accountSheetOpen && (
        <div
          className="wallet-sheet-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setAccountSheetOpen(false);
          }}
        >
          <div className="wallet-modal-sheet" role="dialog" aria-modal="true" aria-label="Edit traveler profile">
            <span className="wallet-sheet-grabber" aria-hidden="true" />
            <div className="wallet-modal-head">
              <h3>Traveler Profile</h3>
              <button
                type="button"
                className="wallet-modal-close"
                onClick={() => setAccountSheetOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form className="wallet-sheet-form" onSubmit={saveTravelerProfile}>
              <label>
                Display name
                <input
                  type="text"
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                  placeholder="Namangan Traveler"
                />
              </label>

              {hasDemoState && (
                <div className="wallet-sheet-preview">
                  <span>Reset local demo data</span>
                  <button
                    type="button"
                    className="profile-clear-pill"
                    onClick={() => {
                      onClearDemo();
                      setAccountSheetOpen(false);
                    }}
                  >
                    Clear All
                  </button>
                </div>
              )}

              <div className="wallet-sheet-actions">
                <button
                  type="button"
                  className="wallet-sheet-cancel"
                  onClick={() => setAccountSheetOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="wallet-sheet-submit">
                  Save Name
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {savedSheetOpen && (
        <div
          className="wallet-sheet-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSavedSheetOpen(false);
          }}
        >
          <div className="wallet-modal-sheet" role="dialog" aria-modal="true" aria-label="Saved places and tickets">
            <span className="wallet-sheet-grabber" aria-hidden="true" />
            <div className="wallet-modal-head">
              <h3>Saved Places</h3>
              <button
                type="button"
                className="wallet-modal-close"
                onClick={() => setSavedSheetOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="wallet-sheet-form">
              {saved.length > 0 ? (
                <ul className="wallet-tx-list">
                  {saved.map((id) => {
                    const item = places.find((candidate) => candidate.id === id);
                    if (!item) return null;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          className="wallet-tx-row profile-row-btn"
                          onClick={() => {
                            setSavedSheetOpen(false);
                            onPlace(id);
                          }}
                        >
                          <span className="wallet-tx-icon" aria-hidden="true">
                            <Bookmark size={16} fill="currentColor" strokeWidth={1.8} />
                          </span>
                          <div className="wallet-tx-copy">
                            <strong>{item.name}</strong>
                            <span>{item.kind}</span>
                          </div>
                          <ArrowUpRight size={16} className="profile-row-chevron" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="wallet-pace-meta">
                  No places saved yet. Bookmark stops on Explore or Map to keep them handy.
                </p>
              )}

              <div className="wallet-sheet-actions">
                <button
                  type="button"
                  className="wallet-sheet-cancel"
                  onClick={() => {
                    setSavedSheetOpen(false);
                    onTickets();
                  }}
                >
                  Open Tickets
                </button>
                <button
                  type="button"
                  className="wallet-sheet-submit"
                  onClick={() => setSavedSheetOpen(false)}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
