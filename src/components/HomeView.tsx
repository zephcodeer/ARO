import { useState, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpCircle,
  ArrowUpRight,
  Bookmark,
  Building2,
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronRight,
  Compass,
  ExternalLink,
  Footprints,
  Globe2,
  Landmark,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  Trees,
  WalletCards,
} from 'lucide-react';
import { copy, places, seasonalFestival, travelPhrases, type Place } from '../data';
import type { Tab } from '../types';
import { MediaImage } from './MediaImage';

const homeStories = [
  {
    id: 'valley',
    placeId: 'babur-park',
    kicker: 'A PLACE TO BEGIN',
    location: 'FERGANA VALLEY · NAMANGAN',
    title: 'Let the valley\nset the pace.',
    action: 'Begin with the city',
    image: '/assets/editorial/fergana-spring.png',
    alt: 'Spring orchards and mountains in the Fergana Valley',
    artNote: 'VALLEY EDITORIAL LANDSCAPE',
    position: '52% 48%',
  },
  {
    id: 'heritage',
    placeId: 'mulla-qirgiz-madrasah',
    kicker: 'HISTORY IN EVERY TILE',
    location: 'NAMANGAN · OLD CITY',
    title: 'A story written\nin blue.',
    action: 'Explore the madrasah',
    image: '/assets/sayohat/namangan-architecture-illustration.jpg',
    alt: 'Illustrative architectural artwork inspired by Central Asian tilework',
    artNote: 'ILLUSTRATIVE ARTWORK · NOT A SITE PHOTOGRAPH',
    position: '50% 40%',
  },
  {
    id: 'festival',
    placeId: 'afsonalar-vodiysi',
    kicker: 'A CITY THAT BLOOMS',
    location: 'NAMANGAN · SPRING',
    title: 'Make room for\na little wonder.',
    action: 'Explore the festival',
    image: '/assets/sayohat/flower-park-illustration.jpg',
    alt: 'Illustrative flower park artwork',
    artNote: 'ILLUSTRATIVE ARTWORK · FESTIVAL DATES VARY',
    position: '50% 44%',
  },
];

const homeDiscoveryIds = ['mulla-qirgiz-madrasah', 'afsonalar-vodiysi', 'chust-craft-quarter', 'chodak-village'];

export function HomeView({
  t,
  saved,
  visited,
  itineraryCount,
  itinerarySaved,
  budget,
  days,
  onSearch,
  onPlace,
  onSave,
  onTab,
  onCategories,
  onItinerary,
  onPassport,
  onPhrasebook,
  onGuide,
}: {
  t: typeof copy.en;
  saved: string[];
  visited: string[];
  itineraryCount: number;
  itinerarySaved: boolean;
  budget: string;
  days: string;
  onSearch: () => void;
  onPlace: (id: string) => void;
  onSave: (id: string) => void;
  onTab: (tab: Tab) => void;
  onCategories: () => void;
  onItinerary: () => void;
  onPassport: () => void;
  onPhrasebook: () => void;
  onGuide: () => void;
}) {
  const [storyIndex, setStoryIndex] = useState(0);
  const story = homeStories[storyIndex];
  const storyPlace = places.find((item) => item.id === story.placeId) ?? places[0];
  const discoveries = homeDiscoveryIds
    .map((id) => places.find((item) => item.id === id))
    .filter((item): item is Place => Boolean(item));

  const mappedCount = places.filter((item) => Boolean(item.coordinates)).length;
  const savedPct = Math.min(1, Math.max(0.08, saved.length / places.length));
  const visitedPct = Math.min(1, Math.max(0.08, visited.length / places.length));
  const planPct = Math.min(1, Math.max(0.1, itineraryCount / 3));

  const numericBudget = Number(budget);
  const numericDays = Number(days);
  const validDays = Math.min(90, Math.max(1, Number.isFinite(numericDays) && numericDays >= 1 ? Math.round(numericDays) : 1));
  const dailyBudget = Number.isFinite(numericBudget) && numericBudget > 0 ? Math.round(numericBudget / validDays) : 0;
  const dailyK = dailyBudget >= 1000 ? `${Math.round(dailyBudget / 1000)}k` : dailyBudget > 0 ? `${dailyBudget}` : '—';
  const budgetGauge = dailyBudget > 0 ? Math.min(0.92, Math.max(0.24, dailyBudget / 1000000)) : 0.16;

  const moveStory = (offset: number) =>
    setStoryIndex((current) => (current + offset + homeStories.length) % homeStories.length);

  function handleHeroKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveStory(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveStory(1);
    }
  }

  return (
    <div className="home-page page-enter">
      <section className="home-intro">
        <div>
          <span className="eyebrow">{t.local.toUpperCase()}</span>
          <h1>{t.homeTitle}</h1>
          <p>{t.homeText}</p>
        </div>
        <button className="search-launch" onClick={onSearch} aria-label="Search destinations and local guide">
          <Search size={18} aria-hidden="true" />
          <span>Where would you like to go?</span>
          <span className="search-key">Ctrl / ⌘ K</span>
        </button>
      </section>

      <section className="bento-dashboard" aria-label="Namangan travel overview">
        <button className="bento-summary-card" onClick={onPassport}>
          <div className="bento-summary-body">
            <div className="bento-summary-head">
              <span className="bento-card-label">
                <Compass size={15} aria-hidden="true" />
                <span>Namangan Overview</span>
              </span>
              <span className="bento-summary-cue" aria-hidden="true">
                <span>Passport</span>
                <ChevronRight size={13} strokeWidth={2.4} />
              </span>
            </div>
            <div className="bento-summary-metrics tabular-nums">
              <div className="bento-metric-col">
                <span className="bento-metric-caption">
                  <i className="bento-ring-dot bento-ring-dot--pink" aria-hidden="true" />
                  <span>Saved</span>
                </span>
                <strong className="bento-metric-value">
                  {saved.length}
                  <small>{saved.length === 1 ? 'place' : 'places'}</small>
                </strong>
              </div>
              <div className="bento-metric-col">
                <span className="bento-metric-caption">
                  <i className="bento-ring-dot bento-ring-dot--green" aria-hidden="true" />
                  <span>Visited</span>
                </span>
                <strong className="bento-metric-value">
                  {visited.length}
                  <small>of {places.length}</small>
                </strong>
              </div>
              <div className="bento-metric-col">
                <span className="bento-metric-caption">
                  <i className="bento-ring-dot bento-ring-dot--cyan" aria-hidden="true" />
                  <span>Mapped</span>
                </span>
                <strong className="bento-metric-value">
                  {mappedCount}
                  <small>pins</small>
                </strong>
              </div>
            </div>
          </div>
          <div className="bento-rings" aria-hidden="true">
            <DiscoveryRings savedPct={savedPct} visitedPct={visitedPct} planPct={planPct} />
          </div>
        </button>

        <div className="bento-widget-grid">
          <BentoWidget
            label="Passport"
            Icon={Footprints}
            value={`${visited.length}`}
            unit={`/ ${places.length}`}
            status={visited.length > 0 ? 'Active' : 'Ready'}
            tone="green"
            fill={visited.length > 0 ? Math.max(0.28, visited.length / places.length) : 0.16}
            onClick={onPassport}
          />
          <BentoWidget
            label="City Day"
            Icon={CalendarDays}
            value={`${itinerarySaved ? itineraryCount : 3}`}
            unit="stops"
            status={itinerarySaved ? 'Saved' : 'Outline'}
            tone="blue"
            fill={itinerarySaved ? Math.max(0.4, itineraryCount / 4) : 0.52}
            onClick={onItinerary}
          />
          <BentoWidget
            label="Phrasebook"
            Icon={Globe2}
            value={`${travelPhrases.length}`}
            unit="phrases"
            status="UZ · EN · RU"
            tone="indigo"
            fill={0.62}
            onClick={onPhrasebook}
          />
          <BentoWidget
            label="Trip Note"
            Icon={WalletCards}
            value={dailyK}
            unit={dailyBudget > 0 ? 'UZS/d' : 'UZS'}
            status={dailyBudget > 0 ? `${validDays}d split` : 'Set note'}
            tone="amber"
            fill={budgetGauge}
            onClick={() => onTab('wallet')}
          />
        </div>
      </section>

      <section
        className="hero-card"
        aria-label="Featured Namangan stories"
        aria-roledescription="carousel"
        tabIndex={0}
        onKeyDown={handleHeroKeyDown}
      >
        <MediaImage
          key={story.id + '-image'}
          src={story.image}
          alt={story.alt}
          fallbackLabel={storyPlace.name}
          objectPosition={story.position}
        />
        <div className="hero-shade" />
        <div className="hero-topline">
          <span className="hero-kicker">
            <span>{story.kicker}</span>
            <span aria-hidden="true">·</span>
            <span className="hero-kicker-note">{story.artNote}</span>
          </span>
          <button
            className={saved.includes(storyPlace.id) ? 'hero-bookmark is-saved' : 'hero-bookmark'}
            onClick={() => onSave(storyPlace.id)}
            aria-label={
              saved.includes(storyPlace.id)
                ? 'Remove ' + storyPlace.name + ' from saved places'
                : 'Save ' + storyPlace.name
            }
          >
            <Bookmark size={18} fill={saved.includes(storyPlace.id) ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="hero-copy" key={story.id + '-copy'} aria-live="polite">
          <span className="hero-location">
            <MapPin size={14} aria-hidden="true" /> {story.location}
          </span>
          <h2>{story.title}</h2>
          <button className="hero-link" onClick={() => onPlace(story.placeId)}>
            <span>{story.action}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>
        <div className="hero-carousel-controls" aria-label="Featured story controls">
          <button className="hero-arrow" onClick={() => moveStory(-1)} aria-label="Previous featured story">
            <ArrowLeft size={16} />
          </button>
          <div className="hero-progress" role="group" aria-label="Choose a featured story">
            {homeStories.map((item, index) => (
              <button
                key={item.id}
                className={index === storyIndex ? 'hero-progress--active' : undefined}
                onClick={() => setStoryIndex(index)}
                aria-label={'Show featured story ' + (index + 1) + ': ' + item.kicker}
                aria-pressed={index === storyIndex}
              >
                <span />
              </button>
            ))}
          </div>
          <span className="hero-index tabular-nums">
            {String(storyIndex + 1).padStart(2, '0')} <i aria-hidden="true" />{' '}
            {String(homeStories.length).padStart(2, '0')}
          </span>
          <button className="hero-arrow" onClick={() => moveStory(1)} aria-label="Next featured story">
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <section className="home-discovery">
        <div className="section-heading">
          <div>
            <span className="eyebrow">A FEW STORIES FOR YOUR MAP</span>
            <h2>Pick a direction. Find a story.</h2>
          </div>
          <button className="text-action" onClick={onCategories}>
            All places <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
        <div className="home-discovery-row">
          {discoveries.map((item) => (
            <HomeStoryCard
              key={item.id}
              place={item}
              saved={saved.includes(item.id)}
              onOpen={() => onPlace(item.id)}
              onSave={() => onSave(item.id)}
            />
          ))}
        </div>
      </section>

      <div className="home-lower-grid">
        <div className="home-main-column">
          <section className="section-block civic-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">A LITTLE LOCAL CONTEXT</span>
                <h2>{t.nearby}</h2>
              </div>
              <button className="text-action" onClick={() => onTab('map')}>
                Open map <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
            <p className="section-intro">
              Three stops the national tourism guide groups around Babur Park. Check opening details locally before
              you set out.
            </p>
            <div className="place-list">
              {places.slice(0, 3).map((item, index) => {
                const ticketTones = ['sky', 'warm', 'peach'] as const;
                const TicketIcon = index === 0 ? Trees : index === 1 ? Landmark : Building2;
                const isSaved = saved.includes(item.id);
                return (
                  <article className={`place-row place-ticket place-ticket--${ticketTones[index % 3]}`} key={item.id}>
                    <div className="place-ticket-stub" aria-hidden="true">
                      <span className="place-ticket-badge">
                        <TicketIcon size={19} strokeWidth={2.05} />
                      </span>
                    </div>
                    <div className="place-ticket-panel">
                      <div className="place-ticket-head">
                        <div className="place-ticket-copy">
                          <span className="place-ticket-meta tabular-nums">
                            0{index + 1} · {item.kind}
                          </span>
                          <button className="place-ticket-title-btn" onClick={() => onPlace(item.id)}>
                            <strong>{item.name}</strong>
                            <span>{item.short}</span>
                          </button>
                        </div>
                        <button
                          className={isSaved ? 'place-save is-saved' : 'place-save'}
                          aria-label={isSaved ? 'Remove ' + item.name + ' from saved places' : 'Save ' + item.name}
                          onClick={() => onSave(item.id)}
                        >
                          <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <button className="place-ticket-cta" onClick={() => onPlace(item.id)}>
                        <span>Explore</span>
                        <ChevronRight size={14} strokeWidth={2.4} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
          <article className="regional-card">
            <div className="regional-media-box">
              <button
                className="regional-card-media"
                onClick={() => onPlace('axsikent')}
                aria-label="Open details for Axsikent"
              >
                <MediaImage
                  src="/assets/photography/axsikent-landscape.jpg"
                  alt=""
                  fallbackLabel="Axsikent"
                  objectPosition="center 12%"
                />
              </button>
              <span className="card-corner-badge">Beyond the city</span>
              <button
                className={saved.includes('axsikent') ? 'framed-card-save is-saved' : 'framed-card-save'}
                onClick={() => onSave('axsikent')}
                aria-label={
                  saved.includes('axsikent') ? 'Remove Axsikent from saved places' : 'Save Axsikent'
                }
              >
                <Bookmark size={16} fill={saved.includes('axsikent') ? 'currentColor' : 'none'} />
              </button>
              <span className="regional-credit">Photo · CC BY-SA 4.0</span>
            </div>
            <div className="regional-bottom">
              <span className="regional-kicker">Archaeological site · Namangan Region</span>
              <button className="regional-title-btn" onClick={() => onPlace('axsikent')}>
                <strong>Axsikent</strong>
                <span className="regional-sub">A slower day trip beyond the city.</span>
              </button>
              <div className="regional-specs">
                <span>
                  <MapPin size={13} aria-hidden="true" />
                  <span>Region</span>
                </span>
                <span>
                  <Navigation size={13} aria-hidden="true" />
                  <span>Pinned</span>
                </span>
                <span>
                  <Camera size={13} aria-hidden="true" />
                  <span>Photo</span>
                </span>
              </div>
              <div className="regional-cta-row">
                <span className="regional-tag-pill">Day trip</span>
                <button className="regional-cta" onClick={() => onPlace('axsikent')}>
                  <span>Explore place</span>
                  <ChevronRight size={15} strokeWidth={2.3} aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        </div>

        <aside className="home-side-column">
          <section className="guide-invite">
            <div className="guide-invite-top">
              <span className="eyebrow">YOUR LOCAL GUIDE</span>
              <span className="invite-icon" aria-hidden="true">
                <Sparkles size={18} strokeWidth={2.05} />
              </span>
            </div>
            <h3>
              Curious about
              <br />
              something nearby?
            </h3>
            <p>Ask a question and get an answer from the places in this guide.</p>
            <button className="guide-invite-cta" onClick={onGuide}>
              <span>Ask the guide</span>
              <ChevronRight size={15} strokeWidth={2.3} aria-hidden="true" />
            </button>
            <small>Preview · curated notes, no live AI connection</small>
          </section>
          <section className="plan-teaser">
            <div className="plan-teaser-top">
              <span className="eyebrow">A DAY, AT YOUR PACE</span>
              <span className="plan-teaser-icon" aria-hidden="true">
                <CalendarDays size={17} strokeWidth={2.05} />
              </span>
            </div>
            <h3>A gentle city day</h3>
            <p>Babur Park and nearby cultural stops, with time left to wander.</p>
            <div className="plan-mini-stops">
              <span className="plan-mini-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <b>3 nearby places</b>
            </div>
            <button className="plan-teaser-cta" onClick={onItinerary}>
              <span>{itinerarySaved ? 'Open your saved day' : 'Shape this day'}</span>
              <ChevronRight size={15} strokeWidth={2.3} aria-hidden="true" />
            </button>
          </section>
        </aside>
      </div>

      <section className="home-festival">
        <div className="home-festival-art">
          <MediaImage src="/assets/sayohat/flower-park-illustration.jpg" alt="" fallbackLabel={seasonalFestival.title} />
        </div>
        <div className="home-festival-shade" aria-hidden="true" />
        <div className="home-festival-topline">
          <span className="home-festival-brand">ARO</span>
          <a className="home-festival-calendar" href={seasonalFestival.sourceUrl} target="_blank" rel="noreferrer">
            <span>Official calendar</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
        <div className="home-festival-copy">
          <div className="home-festival-text">
            <h2>Namangan Flower Festival</h2>
            <p>Floral displays and cultural events every spring in Namangan.</p>
          </div>
          <div className="home-festival-actions">
            <button className="home-festival-cta" onClick={onCategories}>
              Explore More
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function HomeStoryCard({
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
    <article className="framed-place-card home-story-card">
      <div className="framed-card-media">
        <button className="framed-card-media-open" onClick={onOpen} aria-label={'Explore ' + place.name}>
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
          <span>View Details</span>
          <ChevronRight size={14} strokeWidth={2.3} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

function DiscoveryRings({ savedPct, visitedPct, planPct }: { savedPct: number; visitedPct: number; planPct: number }) {
  const rings = [
    { r: 30, pct: savedPct, stroke: '#ff2d55', track: 'rgba(255, 45, 85, .16)' },
    { r: 21, pct: visitedPct, stroke: '#62c92b', track: 'rgba(98, 201, 43, .16)' },
    { r: 12, pct: planPct, stroke: '#00c4df', track: 'rgba(0, 196, 223, .18)' },
  ];

  return (
    <svg viewBox="0 0 76 76" width="72" height="72" className="discovery-rings-svg">
      {rings.map((ring) => {
        const c = 2 * Math.PI * ring.r;
        const offset = c * (1 - ring.pct);
        return (
          <g key={ring.r} transform="rotate(-90 38 38)">
            <circle cx="38" cy="38" r={ring.r} fill="none" stroke={ring.track} strokeWidth="7" />
            <circle
              cx="38"
              cy="38"
              r={ring.r}
              fill="none"
              stroke={ring.stroke}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={offset}
            />
          </g>
        );
      })}
    </svg>
  );
}

function BentoWidget({
  label,
  Icon,
  value,
  unit,
  status,
  tone,
  fill,
  onClick,
}: {
  label: string;
  Icon: typeof Footprints;
  value: string;
  unit: string;
  status: string;
  tone: 'green' | 'blue' | 'indigo' | 'amber';
  fill: number;
  onClick: () => void;
}) {
  const clamped = Math.min(0.88, Math.max(0.14, fill));
  const StatusIcon = tone === 'green' ? ArrowUpCircle : CheckCircle2;

  return (
    <button className={`bento-widget bento-widget--${tone}`} onClick={onClick}>
      <div className="bento-widget-copy">
        <span className="bento-card-label">
          <span className="bento-widget-icon" aria-hidden="true">
            <Icon size={13} strokeWidth={2.2} />
          </span>
          <span>{label}</span>
        </span>
        <strong className="bento-widget-metric tabular-nums">
          {value}
          <small>{unit}</small>
        </strong>
        <span className="bento-widget-status">
          <StatusIcon size={14} aria-hidden="true" />
          <span>{status}</span>
        </span>
      </div>
      <div className="bento-gauge" aria-hidden="true">
        <span className="bento-gauge-fill" style={{ height: `${Math.round(clamped * 100)}%` }}>
          <i className="bento-gauge-knob" />
        </span>
      </div>
    </button>
  );
}
