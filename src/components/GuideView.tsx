import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Bookmark,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  MapPin,
  Mic,
  Plus,
  RotateCcw,
  Settings,
  Square,
  X,
} from 'lucide-react';
import { dayPlan, places } from '../data';
import type { ChatLine } from '../types';
import { MediaImage } from './MediaImage';

type ActivePopover = 'none' | 'menu' | 'settings' | 'plus';

type QuickActionItem = {
  id: string;
  label: string;
  prompt?: string;
  action?: 'save-plan';
};

const QUICK_ACTIONS: QuickActionItem[] = [
  { id: 'calm-day', label: "Ask about 'Calm City Day' route", prompt: 'Plan a calm city day' },
  { id: 'babur', label: "Explore 'Near Babur Park' stops", prompt: 'What can I see near Babur Park?' },
  { id: 'axsikent', label: "Read 'Axsikent Day Trip' notes", prompt: 'Tell me about Axsikent' },
  { id: 'add-trip', label: "Add 'City Day' to my trip", action: 'save-plan' },
];

const ANALYSIS_STAGES = [
  'Scanning checked Namangan guide notes',
  'Matching nearby landmarks and routes',
  'Preparing stop previews for your trip',
] as const;

export function GuideView({
  chat,
  input,
  savedCount,
  onInput,
  onStartPrompt,
  onCompleteReply,
  onReset,
  onPlace,
  onSavePlan,
  tripIds,
  onToast,
}: {
  chat: ChatLine[];
  input: string;
  savedCount: number;
  onInput: (value: string) => void;
  onStartPrompt: (value?: string) => string | null;
  onCompleteReply: (prompt: string, customNote?: string) => void;
  onReset: () => void;
  onPlace: (id: string) => void;
  onSavePlan: (ids?: string[]) => void;
  tripIds: string[];
  onToast: (text: string) => void;
}) {
  const [popover, setPopover] = useState<ActivePopover>('none');
  const [analysisAnimation, setAnalysisAnimation] = useState(true);
  const [analyzingPrompt, setAnalyzingPrompt] = useState<string | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStage, setAnalysisStage] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [quickIndex, setQuickIndex] = useState(0);

  const endRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);

  const isAnalyzing = analyzingPrompt !== null;

  const previewThumbs = useMemo(() => {
    const candidates = places.filter((item) => Boolean(item.image)).slice(0, 2);
    return candidates;
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat, analyzingPrompt, detailsOpen]);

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
    if (isAnalyzing) return;
    const prompt = onStartPrompt(rawPrompt);
    if (!prompt) return;
    setPopover('none');
    setQuickIndex((current) => (current + 1) % QUICK_ACTIONS.length);

    if (!analysisAnimation) {
      onCompleteReply(prompt);
      return;
    }

    clearTimers();
    setAnalyzingPrompt(prompt);
    setAnalysisProgress(16);
    setAnalysisStage(0);
    setDetailsOpen(false);

    const t1 = window.setTimeout(() => {
      setAnalysisProgress(46);
      setAnalysisStage(1);
    }, 260);
    const t2 = window.setTimeout(() => {
      setAnalysisProgress(78);
      setAnalysisStage(2);
    }, 760);
    const t3 = window.setTimeout(() => {
      setAnalysisProgress(100);
    }, 1150);
    const t4 = window.setTimeout(() => {
      setAnalyzingPrompt(null);
      setAnalysisProgress(0);
      setDetailsOpen(false);
      onCompleteReply(prompt);
    }, 1360);

    timersRef.current = [t1, t2, t3, t4];
  }

  function stopAnalysis() {
    if (!analyzingPrompt) return;
    const stoppedPrompt = analyzingPrompt;
    clearTimers();
    setAnalyzingPrompt(null);
    setAnalysisProgress(0);
    setDetailsOpen(false);
    onCompleteReply(
      stoppedPrompt,
      'Analysis paused. Pick a quick Namangan prompt below or ask another question anytime.',
    );
  }

  function handleQuickAction(item: QuickActionItem) {
    if (item.action === 'save-plan') {
      onSavePlan(dayPlan);
      setQuickIndex((current) => (current + 1) % QUICK_ACTIONS.length);
      return;
    }
    if (item.prompt) {
      launchPrompt(item.prompt);
    }
  }

  const activeQuick = QUICK_ACTIONS[quickIndex % QUICK_ACTIONS.length];
  const remainingLabel = analysisStage >= 2 ? 'Almost ready' : `~ ${2 - analysisStage} sec remaining`;

  return (
    <div className="guide-page page-enter" ref={workspaceRef}>
      <section className="chat-workspace" aria-label="Namangan local guide chat">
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
                <span className="chat-popover-label">Guide Session</span>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => {
                    clearTimers();
                    setAnalyzingPrompt(null);
                    setPopover('none');
                    onReset();
                  }}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>New chat</span>
                </button>
                <div className="chat-popover-divider" />
                <span className="chat-popover-label">Topics</span>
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
                  onClick={() => launchPrompt('Tell me about Axsikent')}
                >
                  <Compass size={15} aria-hidden="true" />
                  <span>Axsikent day trip</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => launchPrompt('Show my saved places')}
                >
                  <Bookmark size={15} aria-hidden="true" />
                  <span>Saved places ({savedCount})</span>
                </button>
              </div>
            )}
          </div>

          <h1 className="chat-topbar-title">Chat</h1>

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
                    <strong>Analysis animation</strong>
                    <small>Show step progress card</small>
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
                    clearTimers();
                    setAnalyzingPrompt(null);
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
                  <p>{line.text}</p>
                  {line.placeIds && line.placeIds.length > 0 && (
                    <div className="chat-place-cards">
                      {line.placeIds.map((id) => {
                        const item = places.find((candidate) => candidate.id === id);
                        return item ? (
                          <button key={id} type="button" className="chat-place-card" onClick={() => onPlace(id)}>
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
                              <strong>{item.name}</strong>
                              <small>{item.kind}</small>
                            </span>
                            <ChevronRight size={16} className="chat-place-chevron" aria-hidden="true" />
                          </button>
                        ) : null;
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

          {isAnalyzing && (
            <div className="chat-row chat-row--guide">
              <div className="analysis-card" role="status" aria-live="polite">
                <span className="analysis-title">Making deeper analysis…</span>
                <div className="analysis-progress-track" aria-hidden="true">
                  <span
                    className="analysis-progress-fill"
                    style={{ transform: `scaleX(${Math.max(0.08, analysisProgress / 100)})` }}
                  />
                </div>
                <div className="analysis-meta-row">
                  <span className="analysis-eta tabular-nums">{remainingLabel}</span>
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
                      const done = idx < analysisStage || analysisProgress === 100;
                      const current = idx === analysisStage && analysisProgress < 100;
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

          <div ref={endRef} />
        </div>

        <div className="chat-bottom-dock">
          <button
            type="button"
            className="chat-quick-strip"
            onClick={() => handleQuickAction(activeQuick)}
            disabled={isAnalyzing}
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
                <span className="chat-popover-label">Quick Ask</span>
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
                <button
                  type="button"
                  role="menuitem"
                  className="chat-popover-item"
                  onClick={() => launchPrompt('Tell me about Axsikent')}
                >
                  <Compass size={15} aria-hidden="true" />
                  <span>Tell me about Axsikent</span>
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
                if (isAnalyzing) {
                  stopAnalysis();
                } else {
                  launchPrompt();
                }
              }}
            >
              <label className="sr-only" htmlFor="guide-message">
                Ask your local guide
              </label>
              <input
                ref={inputRef}
                id="guide-message"
                value={input}
                onChange={(event) => onInput(event.target.value)}
                placeholder="Message…"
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
                  onClick={() => onToast('Voice input is offline — tap + for instant prompts')}
                  aria-label="Voice input info"
                >
                  <Mic size={18} strokeWidth={1.85} />
                </button>
              )}

              {isAnalyzing ? (
                <button
                  type="submit"
                  className="chat-action-btn is-stop"
                  aria-label="Stop analysis"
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
