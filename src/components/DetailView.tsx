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
  const imageCaption =
    place.imageKind === 'photograph'
      ? 'AXSIKENT · PHOTO BY ABULAZIZ XASANOV · CC BY-SA 4.0'
      : place.imageKind === 'illustration'
        ? 'ILLUSTRATIVE ARTWORK · NOT A SITE PHOTOGRAPH'
        : 'FERGANA VALLEY · EDITORIAL LANDSCAPE';

  return (
    <article className="detail-page page-enter">
      <div className="detail-hero">
        <MediaImage src={image} alt={imageAlt} fallbackLabel={place.name} objectPosition={place.imagePosition} />
        <div className="detail-hero-shade" />
        <div className="detail-controls">
          <button className="floating-control" onClick={onBack} aria-label="Back">
            <ArrowLeft size={19} />
          </button>
          <div>
            <button
              className={isSaved ? 'floating-control is-saved' : 'floating-control'}
              onClick={onSave}
              aria-label={isSaved ? 'Unsave place' : 'Save place'}
            >
              <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            <button className="floating-control" onClick={onShare} aria-label="Share place">
              <Share2 size={18} />
            </button>
          </div>
        </div>
        <span className="detail-hero-caption">{imageCaption}</span>
      </div>

      <div className="detail-content">
        <span className="eyebrow">{place.kind.toUpperCase()}</span>
        <h1>{place.name}</h1>
        <p className="detail-lede">{place.short}</p>
        <div className="detail-action-row">
          <button className="primary-button" onClick={onMap}>
            <Navigation size={16} aria-hidden="true" />
            <span>{place.coordinates ? 'View on map' : 'Map pin unavailable'}</span>
          </button>
          <button className={isVisited ? 'outline-button outline-button--selected' : 'outline-button'} onClick={onVisited}>
            {isVisited ? <Check size={16} aria-hidden="true" /> : <Compass size={16} aria-hidden="true" />}
            <span>{isVisited ? 'Visited' : 'Mark visited'}</span>
          </button>
        </div>

        <section className="detail-section">
          <h2>A local note</h2>
          <p>{place.description}</p>
        </section>

        <div className="detail-facts">
          <div>
            <span className="fact-icon" aria-hidden="true">
              <Clock3 size={17} />
            </span>
            <span>
              <b>Opening hours</b>
              <small>Not verified in this preview</small>
            </span>
          </div>
          <div>
            <span className="fact-icon" aria-hidden="true">
              <Ticket size={17} />
            </span>
            <span>
              <b>Admission</b>
              <small>Not verified in this preview</small>
            </span>
          </div>
          <div>
            <span className="fact-icon" aria-hidden="true">
              <MapPin size={17} />
            </span>
            <span>
              <b>Location</b>
              <small>{place.coordinates ? 'OpenStreetMap pin available' : 'A precise pin is not listed'}</small>
            </span>
          </div>
        </div>

        <a className="detail-source detail-source--link" href={place.sourceUrl} target="_blank" rel="noreferrer">
          <div>
            <span className="eyebrow">SOURCE</span>
            <strong>{place.sourceLabel}</strong>
          </div>
          <span className="detail-source-icon" aria-hidden="true">
            <ExternalLink size={16} />
          </span>
        </a>

        {place.imageKind === 'photograph' && (
          <p className="photo-attribution">
            Photo by Abulaziz Xasanov ·{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
              CC BY-SA 4.0
            </a>{' '}
            ·{' '}
            <a href={place.sourceUrl} target="_blank" rel="noreferrer">
              Wikimedia Commons source
            </a>
          </p>
        )}

        <button className="guide-detail-link" onClick={onGuide}>
          <span>
            <Sparkles size={17} aria-hidden="true" /> Ask the local guide about this place
          </span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>

        <p className="detail-limit">
          <Info size={14} aria-hidden="true" />
          <span>Hours, access, prices, reviews and current route information have not been verified.</span>
        </p>
      </div>
    </article>
  );
}
