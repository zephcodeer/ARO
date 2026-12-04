import { ArrowRight, ChevronDown, Globe2 } from 'lucide-react';
import { languages } from '../data';
import { Brand } from './Brand';

export function WelcomeView({
  language,
  onContinue,
  onLanguage,
}: {
  language: string;
  onContinue: () => void;
  onLanguage: () => void;
}) {
  const currentLang = languages.find((item) => item.id === language)?.native ?? 'English';

  return (
    <main className="welcome-screen">
      <div className="welcome-backdrop" />
      <div className="welcome-top">
        <span className="glass-orb-pill">
          <Brand />
        </span>
        <button className="language-trigger glass-orb" onClick={onLanguage} aria-label={`Change language, currently ${currentLang}`}>
          <Globe2 size={16} aria-hidden="true" />
          <span>{currentLang}</span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="welcome-copy">
        <span className="eyebrow">A NEW WAY TO FIND YOUR WAY</span>
        <h1>
          Take the long way.
          <br />
          <em>Find more.</em>
        </h1>
        <p>Local stories, thoughtful places, and a little more room to wander through Namangan.</p>
        <button className="primary-button welcome-cta" onClick={onContinue}>
          Explore as a guest <ArrowRight size={17} aria-hidden="true" />
        </button>
        <span className="welcome-caption">No account needed to look around</span>
      </div>
      <div className="welcome-bottom">
        <span>Made for curious days in Uzbekistan</span>
        <span>Namangan · Uzbekistan</span>
      </div>
    </main>
  );
}
