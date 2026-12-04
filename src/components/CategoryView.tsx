import { useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Camera, ExternalLink, Info, MapPin, Navigation, Sparkles } from 'lucide-react';
import { places, seasonalFestival, type Place } from '../data';
import { MediaImage } from './MediaImage';

export function CategoryView({
  saved,
  onSave,
  onPlace,
  onBack,
}: {
  saved: string[];
  onSave: (id: string) => void;
  onPlace: (id: string) => void;
  onBack: () => void;
}) {
  const [filter, setFilter] = useState('All places');
  const filters = ['All places', 'Heritage', 'Park', 'Museum', 'Archaeological site', 'Nature', 'Culture', 'Crafts', 'Family', 'Events'];
  const matches = places.filter(
    (item) => filter === 'All places' || (filter !== 'Events' && item.kind.toLowerCase().includes(filter.toLowerCase())),
  );
  const showFestival = filter === 'All places' || filter === 'Events';

  return (
    <div className="categories-page page-enter">
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Back
      </button>
      <div className="page-heading">
        <span className="eyebrow">A CURATED NAMANGAN GUIDE</span>
        <h1>
          Find a place
          <br />
          to pause.
        </h1>
        <p>Browse city landmarks, local crafts, gardens and regional day trips. Place notes link to their sources.</p>
      </div>
      <div className="map-filter-row category-filter-row" role="group" aria-label="Filter destinations">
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
      <p className="category-count tabular-nums">
        {filter === 'Events'
          ? '1 seasonal event'
          : `${matches.length} ${matches.length === 1 ? 'place' : 'places'}${showFestival ? ' · 1 seasonal event' : ''}`}
      </p>
      {showFestival && (
        <article className="festival-card">
          <div className="festival-art">
            <MediaImage src="/assets/sayohat/flower-park-illustration.jpg" alt="" fallbackLabel={seasonalFestival.title} />
            <span className="image-origin-label">Illustrative artwork</span>
            <span className="festival-art-mark" aria-hidden="true">
              <Sparkles size={17} />
            </span>
          </div>
          <div className="festival-copy">
            <span className="eyebrow">{seasonalFestival.label}</span>
            <h2>{seasonalFestival.title}</h2>
            <p>{seasonalFestival.description}</p>
            <small>{seasonalFestival.status}</small>
            <div className="festival-actions">
              <button className="outline-button" onClick={() => onPlace('babur-park')}>
                Explore the city <ArrowRight size={15} aria-hidden="true" />
              </button>
              <a href={seasonalFestival.sourceUrl} target="_blank" rel="noreferrer">
                Official calendar <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>
      )}
      <div className="destination-grid">
        {matches.map((item) => (
          <DestinationCard
            key={item.id}
            place={item}
            saved={saved.includes(item.id)}
            onOpen={() => onPlace(item.id)}
            onSave={() => onSave(item.id)}
          />
        ))}
      </div>
      {matches.length === 0 && !showFestival && (
        <div className="empty-inline empty-inline--large">
          <span className="empty-icon">
            <Info size={19} />
          </span>
          <span>No places match this category yet.</span>
        </div>
      )}
      <p className="source-note">
        <Info size={14} aria-hidden="true" />
        <span>
          Some map pins, hours and visitor details are not available. Illustrations are not documentary photographs of
          named places.
        </span>
      </p>
    </div>
  );
}

function DestinationCard({
  place,
  saved,
  onOpen,
  onSave,
}: {
  place: Place;
  saved: boolean;
  onOpen: () => void;
  onSave: () => void;
}) {
  const image = place.image ?? '/assets/editorial/fergana-spring.png';
  const [categoryRaw, areaRaw] = place.kind.split(' · ');
  const category = categoryRaw === 'Family attraction' ? 'Family' : categoryRaw;
  const area = areaRaw?.replace(' Region', '') ?? 'Namangan';
  const mediaLabel =
    place.imageKind === 'illustration' ? 'Artwork' : place.imageKind === 'photograph' ? 'Photo' : 'Editorial';

  return (
    <article className="framed-place-card destination-card">
      <div className="framed-card-media">
        <button className="framed-card-media-open" onClick={onOpen} aria-label={'Open details for ' + place.name}>
          <MediaImage src={image} alt="" fallbackLabel={place.name} objectPosition={place.imagePosition} />
        </button>
        <span className="card-corner-badge">{category}</span>
        <button
          className={saved ? 'framed-card-save is-saved' : 'framed-card-save'}
          onClick={onSave}
          aria-label={saved ? 'Remove ' + place.name + ' from saved places' : 'Save ' + place.name}
        >
          <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="framed-card-body">
        <button className="framed-card-title-btn" onClick={onOpen}>
          <strong>{place.name}</strong>
          <small>{place.short}</small>
        </button>
        <div className="framed-card-specs">
          <span>
            <MapPin size={13} aria-hidden="true" />
            <span>{area}</span>
          </span>
          <span>
            <Navigation size={13} aria-hidden="true" />
            <span>{place.coordinates ? 'Pinned' : 'No pin'}</span>
          </span>
          <span>
            <Camera size={13} aria-hidden="true" />
            <span>{mediaLabel}</span>
          </span>
        </div>
        <button className="framed-card-cta" onClick={onOpen}>
          View Details
        </button>
      </div>
    </article>
  );
}
