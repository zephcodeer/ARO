import { useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, ChevronRight, ExternalLink, Info, Navigation } from 'lucide-react';
import { seasonalFestival, type Place } from '../data';
import { MediaImage } from './MediaImage';

export function CategoryView({
  places,
  saved,
  onSave,
  onPlace,
  onMapPlace,
  onBack,
}: {
  places: Place[];
  saved: string[];
  onSave: (id: string) => void;
  onPlace: (id: string) => void;
  onMapPlace: (place: Place) => void;
  onBack: () => void;
}) {
  const [filter, setFilter] = useState('All places');
  const hasCustom = places.some((item) => item.isCustom);
  const filters = [
    'All places',
    ...(hasCustom ? ['AI Discovered'] : []),
    'Heritage',
    'Park',
    'Museum',
    'Archaeological site',
    'Nature',
    'Culture',
    'Crafts',
    'Family',
    'Events',
  ];
  const matches = places.filter((item) => {
    if (filter === 'All places') return true;
    if (filter === 'Events') return false;
    if (filter === 'AI Discovered') return Boolean(item.isCustom);
    return item.kind.toLowerCase().includes(filter.toLowerCase());
  });
  const showFestival = filter === 'All places' || filter === 'Events';

  return (
    <div className="categories-page page-enter">
      <div className="apple-subpage-topbar">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" /> Back
        </button>
        <span className="apple-topbar-count tabular-nums">
          {filter === 'Events'
            ? '1 seasonal event'
            : `${matches.length} ${matches.length === 1 ? 'place' : 'places'}${showFestival ? ' · 1 event' : ''}`}
        </span>
      </div>

      <div className="page-heading">
        <span className="eyebrow">A CURATED NAMANGAN GUIDE</span>
        <h1>
          Find a place
          <br />
          to pause.
        </h1>
        <p>Browse city landmarks, local crafts, gardens and regional day trips. Place notes link to their sources.</p>
      </div>

      <div className="apple-segmented category-segmented" role="tablist" aria-label="Filter destinations">
        {filters.map((item) => {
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
            </button>
          );
        })}
      </div>

      {showFestival && (
        <article className="festival-card">
          <div className="festival-art">
            <MediaImage src="/assets/sayohat/flower-park-illustration.jpg" alt="" fallbackLabel={seasonalFestival.title} />
            <span className="image-origin-label">Illustrative artwork</span>
          </div>
          <div className="festival-copy">
            <span className="eyebrow">{seasonalFestival.label}</span>
            <h2>{seasonalFestival.title}</h2>
            <p>{seasonalFestival.description}</p>
            <small>{seasonalFestival.status}</small>
            <div className="festival-actions">
              <button type="button" className="primary-button" onClick={() => onPlace('babur-park')}>
                <span>Explore Babur Park</span>
                <ArrowRight size={15} aria-hidden="true" />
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
            onMap={() => onMapPlace(item)}
            onSave={() => onSave(item.id)}
          />
        ))}
      </div>

      {matches.length === 0 && !showFestival && (
        <div className="phrase-empty-card">
          <p>No places match this category yet.</p>
          <button type="button" className="text-action" onClick={() => setFilter('All places')}>
            Show all places
          </button>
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
  onMap,
  onSave,
}: {
  place: Place;
  saved: boolean;
  onOpen: () => void;
  onMap: () => void;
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
        <button
          type="button"
          className="framed-card-media-open"
          onClick={onOpen}
          aria-label={'Open details for ' + place.name}
        >
          <MediaImage src={image} alt="" fallbackLabel={place.name} objectPosition={place.imagePosition} />
        </button>
        <button
          type="button"
          className={saved ? 'framed-card-save is-saved' : 'framed-card-save'}
          onClick={onSave}
          aria-label={saved ? 'Remove ' + place.name + ' from saved places' : 'Save ' + place.name}
        >
          <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="framed-card-body">
        <span className="framed-card-kicker">
          {category} · {area}
        </span>
        <button type="button" className="framed-card-title-btn" onClick={onOpen}>
          <strong>{place.name}</strong>
          <small>{place.short}</small>
        </button>
        <div className="framed-card-meta-inline">
          <span>{place.coordinates ? 'Pinned on map' : 'City note'}</span>
          <span aria-hidden="true">·</span>
          <span>{mediaLabel}</span>
          {place.isCustom && (
            <>
              <span aria-hidden="true">·</span>
              <span>AI Guide</span>
            </>
          )}
        </div>
        <div className="framed-card-footer">
          <button type="button" className="framed-card-cta" onClick={onOpen}>
            <span>Explore</span>
            <ChevronRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </button>
          {place.coordinates && (
            <button
              type="button"
              className="framed-card-map-btn"
              onClick={onMap}
              aria-label={'Show ' + place.name + ' on map'}
            >
              <Navigation size={15} strokeWidth={2.1} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
