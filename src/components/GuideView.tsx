import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Bookmark,
  BookOpen,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Languages,
  MapPin,
  Plus,
  RotateCcw,
  Settings,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { dayPlan, type Place } from '../data';
import type { ChatLine } from '../types';
import { MediaImage } from './MediaImage';

type ActivePopover = 'none' | 'menu' | 'settings' | 'plus';

type QuickActionItem = {
  id: string;
  label: string;
  prompt?: string;
  action?: 'save-plan' | 'phrasebook';
};

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'discover-region',
    label: 'Discover new Fergana Valley places',
    prompt: 'Find and add 3 interesting destinations in Namangan region or Fergana Valley that are not in my guide yet',
  },
  {
    id: 'bazaar-phrases',
    label: 'Add bazaar Uzbek phrases to Phrasebook',
    prompt: 'Add 3 helpful Uzbek bargaining and market phrases to my Pocket Phrasebook',
  },
  { id: 'babur', label: "Explore 'Near Babur Park' stops", prompt: 'What can I see near Babur Park?' },
  { id: 'calm-day', label: "Ask about 'Calm City Day' route", prompt: 'Plan a calm city day' },
  { id: 'add-trip', label: "Add 'City Day' to my trip", action: 'save-plan' },
];

const ANALYSIS_STAGES = [
  'Connecting to Yo‘lboshchi AI',
  'Checking Fergana Valley places & phrasebook',
  'Preparing interactive guide response',
] as const;

export function GuideView({
  places,
  chat,
  input,
  pendingPrompt,
  isGenerating,
  savedCount,
  phraseCount,
  onClearPendingPrompt,
  onInput,
  onSendPrompt,
  onStop,
  onReset,
  onPlace,
  onMapPlace,
  onOpenPhrasebook,
  onSavePlan,
  tripIds,
}: {
  places: Place[];
  chat: ChatLine[];
  input: string;
  pendingPrompt: string | null;
  isGenerating: boolean;
  savedCount: number;
  phraseCount: number;
  onClearPendingPrompt: () => void;
  onInput: (value: string) => void;
  onSendPrompt: (prompt: string) => Promise<void>;
  onStop: () => void;
  onReset: () => void;
  onPlace: (id: string) => void;
  onMapPlace: (place: Place) => void;
  onOpenPhrasebook: () => void;
  onSavePlan: (ids?: string[]) => void;
  tripIds: string[];
}) {
  const [popover, setPopover] = useState<ActivePopover>('none');
  const [analysisAnimation, setAnalysisAnimation] = useState(true);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStage, setAnalysisStage] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [quickIndex, setQuickIndex] = useState(0);

  const endRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const previewThumbs = useMemo(() => {
    return places.filter((item) => Boolean(item.image)).slice(0, 2);
  }, [places]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat, isGenerating, detailsOpen]);

  useEffect(() => {
    if (!isGenerating) {
      setAnalysisProgress(0);
      setAnalysisStage(0);
      setDetailsOpen(false);
      return;
    }

    setAnalysisProgress(24);
    setAnalysisStage(0);
    const t1 = window.setTimeout(() => {
      setAnalysisProgress(56);
      setAnalysisStage(1);
    }, 350);
    const t2 = window.setTimeout(() => {
      setAnalysisProgress(84);
      setAnalysisStage(2);
    }, 1100);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isGenerating]);

  useEffect(() => {
    if (pendingPrompt && !isGenerating) {
      const promptToRun = pendingPrompt;
      onClearPendingPrompt();
      void onSendPrompt(promptToRun);
    }
  }, [pendingPrompt, isGenerating, onClearPendingPrompt, onSendPrompt]);

  useEffect(() => {
    if (input.trim() && !isGenerating) {
      inputRef.current?.focus();
    }
  }, [input, isGenerating]);

  useEffect(() => {
    if (popover === 'none') return;
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (!target.closest('.chat-popover-anchor')) {
        setPopover('none');
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setPopover('none');
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [popover]);

  function launchPrompt(rawPrompt?: string) {
    if (isGenerating) return;
    const prompt = (rawPrompt ?? input).trim();
    if (!prompt) return;
    setPopover('none');
    setQuickIndex((current) => (current + 1) % QUICK_ACTIONS.length);
    void onSendPrompt(prompt);
  }

  function handleQuickAction(item: QuickActionItem) {
    if (item.action === 'save-plan') {
      onSavePlan(dayPlan);
      setQuickIndex((current) => (current + 1) % QUICK_ACTIONS.length);
      return;
    }
    if (item.action === 'phrasebook') {
      onOpenPhrasebook();
      return;
    }
    if (item.prompt) {
      launchPrompt(item.prompt);
    }
  }

  const activeQuick = QUICK_ACTIONS[quickIndex % QUICK_ACTIONS.length];

  return (
    <div className="guide-page page-enter" ref={workspaceRef}>
      <section className="chat-workspace" aria-label="Namangan local AI guide chat">
        <header className="chat-topbar">
          <div className="chat-popover-anchor">
            <button
              type="button"
              className="chat-icon-btn"
              onClick={() => setPopover((current) => (current === 'menu' ? 'none' : 'menu'))}
              aria-expanded={popover === 'menu'}
              aria-haspopup="menu"
              aria-label="Open chat topics menu"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M3.5 7.25H16.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M3.5 12.75H11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>

            {popover === 'menu' && (
              <div className="chat-popover chat-popover--left" role="menu" aria-label="Guide topics">
                <span className="chat-popover-label">Yo‘lboshchi AI</span>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => {
                    onStop();
                    setPopover('none');
                    onReset();
                  }}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>New chat</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => {
                    setPopover('none');
                    onOpenPhrasebook();
                  }}
                >
                  <Languages size={15} aria-hidden="true" />
                  <span>Pocket Phrasebook ({phraseCount})</span>
                </button>
                <div className="chat-popover-divider" />
                <span className="chat-popover-label">Ask AI Guide</span>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() =>
                    launchPrompt(
                      'Find and add 3 notable destinations in Namangan region or Fergana Valley to my guide',
                    )
                  }
                >
                  <Sparkles size={15} aria-hidden="true" />
                  <span>Discover new destinations</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() =>
                    launchPrompt('Add 3 useful dining and taxi Uzbek phrases to my Pocket Phrasebook')
                  }
                >
                  <BookOpen size={15} aria-hidden="true" />
                  <span>Add travel phrases</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => launchPrompt('What can I see near Babur Park?')}
                >
                  <MapPin size={15} aria-hidden="true" />
                  <span>Central Namangan stops</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => launchPrompt('Which places do I have saved right now?')}
                >
                  <Bookmark size={15} aria-hidden="true" />
                  <span>Saved places ({savedCount})</span>
                </button>
              </div>
            )}
          </div>

          <h1 className="chat-topbar-title">Yo‘lboshchi AI</h1>

          <div className="chat-popover-anchor">
            <button
              type="button"
              className="chat-icon-btn"
              onClick={() => setPopover((current) => (current === 'settings' ? 'none' : 'settings'))}
              aria-expanded={popover === 'settings'}
              aria-haspopup="menu"
              aria-label="Chat display options"
            >
              <Settings size={19} strokeWidth={1.75} aria-hidden="true" />
            </button>

            {popover === 'settings' && (
              <div className="chat-popover chat-popover--right" role="menu" aria-label="Chat options">
                <span className="chat-popover-label">Preferences</span>
                <button
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={analysisAnimation}
                  className="chat-popover-toggle"
                  onClick={() => setAnalysisAnimation((value) => !value)}
                >
                  <span>
                    <strong>Thinking card</strong>
                    <small>Show step progress while AI replies</small>
                  </span>
                  <span className={analysisAnimation ? 'map-switch is-on' : 'map-switch'} aria-hidden="true">
                    <span className="map-switch-knob" />
                  </span>
                </button>
                <div className="chat-popover-divider" />
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item is-danger"
                  onClick={() => {
                    onStop();
                    setPopover('none');
                    onReset();
                  }}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Clear conversation</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="chat-thread" aria-live="polite">
          {chat.map((line, index) =>
            line.role === 'traveler' ? (
              <div key={index} className="chat-row chat-row--traveler">
                <div className="chat-traveler-bubble">
                  <p>{line.text}</p>
                </div>
              </div>
            ) : (
              <div key={index} className="chat-row chat-row--guide">
                <div className="chat-guide-prose">
                  {line.isError ? (
                    <div className="chat-error-card" role="alert">
                      <AlertCircle size={17} aria-hidden="true" />
                      <div className="chat-error-copy">
                        <p>{line.text}</p>
                        {line.retryPrompt && (
                          <button
                            type="button"
                            className="chat-retry-btn"
                            disabled={isGenerating}
                            onClick={() => launchPrompt(line.retryPrompt)}
                          >
                            <RotateCcw size={13} aria-hidden="true" />
                            <span>Retry</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p>{line.text}</p>
                  )}

                  {line.phraseChanges && line.phraseChanges.length > 0 && (
                    <div className="chat-phrase-updates">
                      <div className="chat-phrase-updates-head">
                        <span>
                          <Languages size={14} aria-hidden="true" />
                          <strong>Pocket Phrasebook updated</strong>
                        </span>
                        <button type="button" className="chat-open-phrasebook" onClick={onOpenPhrasebook}>
                          <span>Open Phrasebook</span>
                          <ChevronRight size={14} aria-hidden="true" />
                        </button>
                      </div>
                      <ul className="chat-phrase-list">
                        {line.phraseChanges.map((change, idx) => (
                          <li key={`${change.action}-${change.uzbek}-${idx}`}>
                            <span className="chat-phrase-op">{change.action}</span>
                            <strong>{change.uzbek}</strong>
                            {change.english && <small>{change.english}</small>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {line.placeIds && line.placeIds.length > 0 && (
                    <div className="chat-place-cards">
                      {line.placeIds.map((id) => {
                        const item = places.find((candidate) => candidate.id === id);
                        if (!item) return null;
                        return (
                          <div key={id} className="chat-place-card-wrap">
                            <button type="button" className="chat-place-card" onClick={() => onPlace(id)}>
                              <span className="chat-place-thumb">
                                {item.image ? (
                                  <MediaImage
                                    src={item.image}
                                    alt=""
                                    fallbackLabel={item.name}
                                    objectPosition={item.imagePosition}
                                  />
                                ) : (
                                  <MapPin size={16} aria-hidden="true" />
                                )}
                              </span>
                              <span className="chat-place-meta">
                                <strong>
                                  {item.name}
                                  {item.isCustom ? ' · AI' : ''}
                                </strong>
                                <small>{item.kind}</small>
                              </span>
                              <ChevronRight size={16} className="chat-place-chevron" aria-hidden="true" />
                            </button>
                            {item.coordinates && (
                              <button
                                type="button"
                                className="chat-place-map-btn"
                                onClick={() => onMapPlace(item)}
                                aria-label={`Show ${item.name} on map`}
                                title="Show on map"
                              >
                                <MapPin size={15} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {line.placeIds && line.placeIds.length > 0 && (
                    <button
                      type="button"
                      className={
                        line.placeIds.every((id) => tripIds.includes(id))
                          ? 'chat-save-plan is-saved'
                          : 'chat-save-plan'
                      }
                      onClick={() => onSavePlan(line.placeIds)}
                    >
                      {line.placeIds.every((id) => tripIds.includes(id)) ? (
                        <>
                          <Check size={14} aria-hidden="true" />
                          <span>In your trip</span>
                        </>
                      ) : (
                        <>
                          <Plus size={14} aria-hidden="true" />
                          <span>Add places to my trip</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ),
          )}

          {isGenerating && analysisAnimation && (
            <div className="chat-row chat-row--guide">
              <div className="analysis-card" role="status" aria-live="polite">
                <span className="analysis-title">Yo‘lboshchi AI is thinking…</span>
                <div className="analysis-progress-track" aria-hidden="true">
                  <span
                    className="analysis-progress-fill"
                    style={{ transform: `scaleX(${Math.max(0.12, analysisProgress / 100)})` }}
                  />
                </div>
                <div className="analysis-meta-row">
                  <span className="analysis-eta">{ANALYSIS_STAGES[analysisStage]}</span>
                  <button
                    type="button"
                    className="analysis-details-btn"
                    onClick={() => setDetailsOpen((open) => !open)}
                    aria-expanded={detailsOpen}
                  >
                    <span>Details</span>
                    <ChevronDown
                      size={15}
                      className={detailsOpen ? 'analysis-chevron is-open' : 'analysis-chevron'}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {detailsOpen && (
                  <ul className="analysis-steps">
                    {ANALYSIS_STAGES.map((stageLabel, idx) => {
                      const done = idx < analysisStage;
                      const current = idx === analysisStage;
                      return (
                        <li
                          key={stageLabel}
                          className={
                            done
                              ? 'analysis-step is-done'
                              : current
                                ? 'analysis-step is-current'
                                : 'analysis-step'
                          }
                        >
                          <span className="analysis-step-icon" aria-hidden="true">
                            {done ? <Check size={12} strokeWidth={2.6} /> : <span className="analysis-step-dot" />}
                          </span>
                          <span>{stageLabel}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}

          {isGenerating && !analysisAnimation && (
            <div className="chat-row chat-row--guide">
              <div className="chat-guide-prose">
                <p className="chat-thinking-inline">Thinking…</p>
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        <div className="chat-bottom-dock">
          <button
            type="button"
            className="chat-quick-strip"
            onClick={() => handleQuickAction(activeQuick)}
            disabled={isGenerating}
          >
            <span className="chat-quick-thumbs" aria-hidden="true">
              {previewThumbs.map((item) => (
                <span key={item.id} className="chat-quick-thumb-card">
                  {item.image && <MediaImage src={item.image} alt="" fallbackLabel={item.name} />}
                </span>
              ))}
            </span>
            <span className="chat-quick-label">{activeQuick.label}</span>
            <ChevronRight size={16} className="chat-quick-chevron" aria-hidden="true" />
          </button>

          <div className="chat-composer-row chat-popover-anchor">
            {popover === 'plus' && (
              <div className="chat-popover chat-popover--plus" role="menu" aria-label="Quick Namangan actions">
                <span className="chat-popover-label">Destinations &amp; Phrasebook</span>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() =>
                    launchPrompt(
                      'Find and add 3 interesting destinations in Namangan region or Fergana Valley',
                    )
                  }
                >
                  <Sparkles size={15} aria-hidden="true" />
                  <span>Discover &amp; add destinations</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() =>
                    launchPrompt('Add 3 useful Uzbek shopping and dining phrases to my Pocket Phrasebook')
                  }
                >
                  <Languages size={15} aria-hidden="true" />
                  <span>Add phrases to Phrasebook</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => launchPrompt('What can I see near Babur Park?')}
                >
                  <MapPin size={15} aria-hidden="true" />
                  <span>What can I see near Babur Park?</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => launchPrompt('Plan a calm city day')}
                >
                  <Compass size={15} aria-hidden="true" />
                  <span>Plan a calm city day</span>
                </button>
                <div className="chat-popover-divider" />
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => {
                    setPopover('none');
                    onSavePlan(dayPlan);
                  }}
                >
                  <CalendarPlus size={15} aria-hidden="true" />
                  <span>Add City Day stops to trip</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => {
                    setPopover('none');
                    onOpenPhrasebook();
                  }}
                >
                  <BookOpen size={15} aria-hidden="true" />
                  <span>Open Pocket Phrasebook</span>
                </button>
              </div>
            )}

            <button
              type="button"
              className={popover === 'plus' ? 'chat-plus-btn is-open' : 'chat-plus-btn'}
              onClick={() => setPopover((current) => (current === 'plus' ? 'none' : 'plus'))}
              aria-expanded={popover === 'plus'}
              aria-haspopup="menu"
              aria-label="Open quick prompts and trip actions"
            >
              <Plus size={20} strokeWidth={2} aria-hidden="true" />
            </button>

            <form
              className="chat-composer-pill"
              onSubmit={(event) => {
                event.preventDefault();
                if (isGenerating) {
                  onStop();
                } else {
                  launchPrompt();
                }
              }}
            >
              <label className="sr-only" htmlFor="guide-message">
                Ask your local AI guide
              </label>
              <input
                ref={inputRef}
                id="guide-message"
                value={input}
                onChange={(event) => onInput(event.target.value)}
                placeholder="Ask about places or manage phrasebook…"
                autoComplete="off"
              />
              {input.trim() ? (
                <button
                  type="button"
                  className="chat-inline-tool"
                  onClick={() => {
                    onInput('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear message"
                >
                  <X size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="chat-inline-tool"
                  onClick={onOpenPhrasebook}
                  aria-label="Open Pocket Phrasebook"
                  title="Open Pocket Phrasebook"
                >
                  <Languages size={18} strokeWidth={1.85} />
                </button>
              )}

              {isGenerating ? (
                <button
                  type="submit"
                  className="chat-action-btn is-stop"
                  aria-label="Stop response"
                >
                  <Square size={13} fill="currentColor" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="chat-action-btn"
                  disabled={!input.trim()}
                  aria-label="Send message"
                >
                  <ArrowUp size={18} strokeWidth={2.3} aria-hidden="true" />
                </button>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
