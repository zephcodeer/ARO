import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock3,
  Compass,
  ExternalLink,
  Info,
  MapPin,
  Navigation,
  Share2,
  Sparkles,
  Ticket,
} from 'lucide-react';
import type { Place } from '../data';
import { MediaImage } from './MediaImage';

export function DetailView({
  place,
  isSaved,
  isVisited,
  onBack,
  onSave,
  onVisited,
  onShare,
  onMap,
  onGuide,
}: {
  place: Place;
  isSaved: boolean;
  isVisited: boolean;
  onBack: () => void;
  onSave: () => void;
  onVisited: () => void;
  onShare: () => void;
  onMap: () => void;
  onGuide: () => void;
}) {
  const image = place.image ?? '/assets/editorial/fergana-spring.png';
  const imageAlt =
    place.imageKind === 'photograph'
      ? 'Photograph of Axsikent archaeological remains'
      : place.imageKind === 'illustration'
        ? 'Illustrative artwork; not a documentary photograph of this place'
        : 'Fergana Valley editorial landscape; not a photograph of this place';
  const safeSourceUrl = /^https?:\/\//i.test(place.sourceUrl) ? place.sourceUrl : '';
  const imageCaption =
    place.imageKind === 'photograph'
      ? 'AXSIKENT · PHOTO BY ABULAZIZ XASANOV · CC BY-SA 4.0'
      : place.imageKind === 'illustration'
        ? 'ILLUSTRATIVE ARTWORK · NOT A SITE PHOTOGRAPH'
        : place.isCustom
          ? 'AI GUIDE DISCOVERY · FERGANA VALLEY'
          : 'FERGANA VALLEY · EDITORIAL LANDSCAPE';

  return (
    <article className="detail-page page-enter">
      <div className="detail-hero">
        <MediaImage src={image} alt={imageAlt} fallbackLabel={place.name} objectPosition={place.imagePosition} />
        <div className="detail-hero-shade" />
        <div className="detail-controls">
          <button type="button" className="floating-control" onClick={onBack} aria-label="Back">
            <ArrowLeft size={19} />
          </button>
          <div>
            <button
              type="button"
              className={isSaved ? 'floating-control is-saved' : 'floating-control'}
              onClick={onSave}
              aria-label={isSaved ? 'Unsave place' : 'Save place'}
            >
              <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            <button type="button" className="floating-control" onClick={onShare} aria-label="Share place">
              <Share2 size={18} />
            </button>
          </div>
        </div>
        <span className="detail-hero-caption">{imageCaption}</span>
      </div>

      <div className="detail-content">
        <header className="detail-header">
          <div className="detail-title-group">
            <span className="eyebrow">{place.kind.toUpperCase()}</span>
            <h1>{place.name}</h1>
            <p className="detail-lede">{place.short}</p>
          </div>
          <div className="detail-action-row">
            <button type="button" className="primary-button" onClick={onMap}>
              <Navigation size={16} aria-hidden="true" />
              <span>{place.coordinates ? 'View on map' : 'Map pin unavailable'}</span>
            </button>
            <button
              type="button"
              className={isVisited ? 'outline-button outline-button--selected' : 'outline-button'}
              onClick={onVisited}
            >
              {isVisited ? <Check size={16} aria-hidden="true" /> : <Compass size={16} aria-hidden="true" />}
              <span>{isVisited ? 'Visited' : 'Mark visited'}</span>
            </button>
          </div>
        </header>

        <div className="detail-bento-grid">
          <div className="detail-main-col">
            <section className="detail-story-card">
              <span className="eyebrow">LOCAL CONTEXT</span>
              <h2>A local note</h2>
              <p>{place.description}</p>
              {place.imageKind === 'photograph' && (
                <p className="photo-attribution">
                  Photo by Abulaziz Xasanov ·{' '}
                  <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
                    CC BY-SA 4.0
                  </a>{' '}
                  ·{' '}
                  <a href={safeSourceUrl || 'https://commons.wikimedia.org'} target="_blank" rel="noreferrer">
                    Wikimedia Commons source
                  </a>
                </p>
              )}
            </section>

            <button type="button" className="guide-detail-link" onClick={onGuide}>
              <span className="guide-detail-badge" aria-hidden="true">
                <Sparkles size={17} />
              </span>
              <span className="guide-detail-copy">
                <strong>Ask Yo‘lboshchi AI</strong>
                <small>Hours, nearby tea spots, etiquette, or local tips for {place.name}</small>
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>

          <aside className="detail-side-col" aria-label="Practical notes and source">
            <div className="ios-grouped-card detail-facts-card">
              <div className="ios-list-row detail-fact-row">
                <span className="apple-settings-icon apple-settings-icon--blue" aria-hidden="true">
                  <Clock3 size={16} />
                </span>
                <div className="detail-fact-copy">
                  <b>Opening hours</b>
                  <small>Check locally before visiting</small>
                </div>
              </div>
              <div className="ios-list-row detail-fact-row">
                <span className="apple-settings-icon apple-settings-icon--green" aria-hidden="true">
                  <Ticket size={16} />
                </span>
                <div className="detail-fact-copy">
                  <b>Admission</b>
                  <small>Confirm local rates on site</small>
                </div>
              </div>
              <div className="ios-list-row detail-fact-row">
                <span className="apple-settings-icon apple-settings-icon--amber" aria-hidden="true">
                  <MapPin size={16} />
                </span>
                <div className="detail-fact-copy">
                  <b>Location</b>
                  <small>{place.coordinates ? 'Map coordinates available' : 'A precise pin is not listed'}</small>
                </div>
              </div>
            </div>

            {safeSourceUrl ? (
              <a className="detail-source detail-source--link" href={safeSourceUrl} target="_blank" rel="noreferrer">
                <div>
                  <span className="eyebrow">SOURCE</span>
                  <strong>{place.sourceLabel}</strong>
                </div>
                <span className="detail-source-icon" aria-hidden="true">
                  <ExternalLink size={16} />
                </span>
              </a>
            ) : (
              <div className="detail-source">
                <div>
                  <span className="eyebrow">SOURCE</span>
                  <strong>{place.sourceLabel}</strong>
                </div>
              </div>
            )}

            <p className="detail-limit">
              <Info size={14} aria-hidden="true" />
              <span>Hours, access, prices, reviews and current route information have not been verified.</span>
            </p>
          </aside>
        </div>
      </div>
    </article>
  );
}
