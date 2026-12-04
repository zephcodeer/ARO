import { useEffect, useRef } from 'react';
import { ArrowUpRight, Check, Compass, Info, RotateCcw, Send } from 'lucide-react';
import { places } from '../data';
import type { ChatLine } from '../types';

export function GuideView({
  chat,
  input,
  onInput,
  onSend,
  onReset,
  onPlace,
  onSavePlan,
  tripIds,
  onToast,
}: {
  chat: ChatLine[];
  input: string;
  onInput: (value: string) => void;
  onSend: (value?: string) => void;
  onReset: () => void;
  onPlace: (id: string) => void;
  onSavePlan: (ids?: string[]) => void;
  tripIds: string[];
  onToast: (text: string) => void;
}) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat]);

  const suggestions = ['What can I see near Babur Park?', 'Plan a calm city day', 'Tell me about Axsikent'];

  return (
    <div className="guide-page page-enter">
      <div className="page-heading guide-heading">
        <div>
          <span className="eyebrow">ARO LOCAL GUIDE · PREVIEW</span>
          <h1>
            A little local
            <br />
            knowledge helps.
          </h1>
          <p>Ask about the places in this Namangan guide.</p>
        </div>
        {chat.length > 1 && (
          <button className="outline-button guide-reset-button" onClick={onReset} aria-label="Reset guide conversation">
            <RotateCcw size={15} aria-hidden="true" />
            <span>New chat</span>
          </button>
        )}
      </div>

      <div className="guide-notice">
        <Info size={16} aria-hidden="true" />
        <span>Replies use curated local notes. This preview is not connected to a live AI, voice, or translation service.</span>
      </div>

      <div className="chat-panel">
        <div className="chat-thread" aria-live="polite">
          {chat.map((line, index) => (
            <div key={index} className={line.role === 'traveler' ? 'chat-line chat-line--traveler' : 'chat-line'}>
              {line.role === 'guide' && (
                <span className="chat-avatar" aria-hidden="true">
                  <Compass size={15} />
                </span>
              )}
              <div className="chat-bubble">
                <p>{line.text}</p>
                {line.placeIds && line.placeIds.length > 0 && (
                  <div className="chat-place-cards">
                    {line.placeIds.map((id) => {
                      const item = places.find((candidate) => candidate.id === id);
                      return item ? (
                        <button key={id} className="chat-place-card" onClick={() => onPlace(id)}>
                          <span>
                            <strong>{item.name}</strong>
                            <small>{item.kind}</small>
                          </span>
                          <ArrowUpRight size={16} aria-hidden="true" />
                        </button>
                      ) : null;
                    })}
                  </div>
                )}
                {line.role === 'guide' && line.placeIds && line.placeIds.length > 0 && (
                  <button className="chat-save-plan" onClick={() => onSavePlan(line.placeIds)}>
                    {line.placeIds.every((id) => tripIds.includes(id)) ? (
                      <>
                        <Check size={14} aria-hidden="true" /> In your trip
                      </>
                    ) : (
                      <>
                        <span aria-hidden="true">+</span> Add places to my trip
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="prompt-suggestions">
          <span className="eyebrow">TRY ASKING</span>
          <div className="prompt-suggestions-list">
            {suggestions.map((text) => (
              <button key={text} type="button" onClick={() => onSend(text)}>
                <span>{text}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <form
          className="chat-composer"
          onSubmit={(event) => {
            event.preventDefault();
            onSend();
          }}
        >
          <label className="sr-only" htmlFor="guide-message">
            Ask your local guide
          </label>
          <input
            id="guide-message"
            value={input}
            onChange={(event) => onInput(event.target.value)}
            placeholder="Ask about Namangan…"
          />
          <button
            className="composer-info"
            type="button"
            onClick={() => onToast('Voice and camera tools are not connected in this preview')}
            aria-label="Voice and camera are unavailable"
          >
            <Info size={17} />
          </button>
          <button className="send-button" type="submit" disabled={!input.trim()} aria-label="Send message">
            <Send size={17} />
          </button>
        </form>
        <span className="chat-footnote">Guide notes are limited to the sources listed in place details.</span>
      </div>
    </div>
  );
}
