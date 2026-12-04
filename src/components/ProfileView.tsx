import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  Compass,
  Globe2,
  Info,
  Settings,
  Ticket,
  UserRound,
} from 'lucide-react';
import { places } from '../data';

export function ProfileView({
  saved,
  visited,
  itinerarySaved,
  onLoadDemo,
  onClearDemo,
  onPhrasebook,
  onSettings,
  onPassport,
  onItinerary,
  onTickets,
  onHelp,
  onNotifications,
  onPlace,
}: {
  saved: string[];
  visited: string[];
  itinerarySaved: boolean;
  onLoadDemo: () => void;
  onClearDemo: () => void;
  onPhrasebook: () => void;
  onSettings: () => void;
  onPassport: () => void;
  onItinerary: () => void;
  onTickets: () => void;
  onHelp: () => void;
  onNotifications: () => void;
  onPlace: (id: string) => void;
}) {
  const visitedLabel = visited.length === 1 ? '1 place marked visited' : `${visited.length} places marked visited`;

  const actions = [
    {
      label: 'My trip',
      detail: itinerarySaved ? 'Namangan day outline' : 'Start a Namangan plan',
      Icon: CalendarDays,
      onClick: onItinerary,
    },
    {
      label: 'Pocket phrasebook',
      detail: 'Uzbek phrases with English and Russian',
      Icon: Globe2,
      onClick: onPhrasebook,
    },
    {
      label: 'Tickets & bookings',
      detail: 'No bookings in this preview',
      Icon: Ticket,
      onClick: onTickets,
    },
    {
      label: 'Travel passport',
      detail: visitedLabel,
      Icon: Compass,
      onClick: onPassport,
    },
  ];

  return (
    <div className="profile-page page-enter">
      <div className="page-heading">
        <span className="eyebrow">YOUR TRAVEL SPACE</span>
        <h1>
          A place for
          <br />
          your own journey.
        </h1>
      </div>

      <section className="profile-card">
        <div className="avatar" aria-hidden="true">
          <UserRound size={25} />
        </div>
        <div>
          <strong>Guest traveller</strong>
          <span>Exploring Namangan · Local preview</span>
        </div>
      </section>

      <div className="travel-counts tabular-nums">
        <div>
          <strong>{saved.length}</strong>
          <span>{saved.length === 1 ? 'Saved place' : 'Saved places'}</span>
        </div>
        <div>
          <strong>{visited.length}</strong>
          <span>Visited</span>
        </div>
        <div>
          <strong>{itinerarySaved ? 1 : 0}</strong>
          <span>{itinerarySaved ? 'Trip plan' : 'Trip plans'}</span>
        </div>
      </div>

      <section className="demo-fill-card">
        <div>
          <span className="eyebrow">LOCAL PREVIEW · SAMPLE DATA</span>
          <h2>Namangan demo trip</h2>
          <p>
            Load example saved places, one visited stop, a city itinerary, guide conversation, and an editable
            1,200,000 UZS planning estimate.
          </p>
        </div>
        <div className="demo-fill-actions">
          <button className="outline-button" onClick={onLoadDemo}>
            Load sample trip
          </button>
          {(saved.length > 0 || visited.length > 0 || itinerarySaved) && (
            <button className="text-action" onClick={onClearDemo}>
              Clear all
            </button>
          )}
        </div>
      </section>

      <section className="profile-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR TRAVEL SPACE</span>
            <h2>Pick up where you left off</h2>
          </div>
        </div>
        <div className="profile-shortcuts">
          {actions.map(({ label, detail, Icon, onClick }) => (
            <button key={label} onClick={onClick}>
              <span className="shortcut-icon" aria-hidden="true">
                <Icon size={19} />
              </span>
              <span>
                <b>{label}</b>
                <small>{detail}</small>
              </span>
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      <section className="profile-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">SAVED PLACES</span>
            <h2>{saved.length ? 'Keep exploring' : 'Start your own collection'}</h2>
          </div>
        </div>
        {saved.length ? (
          <div className="saved-compact-list">
            {saved.map((id) => {
              const item = places.find((candidate) => candidate.id === id);
              return item ? (
                <button key={id} onClick={() => onPlace(id)}>
                  <Bookmark size={15} fill="currentColor" aria-hidden="true" />
                  <span>{item.name}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              ) : null;
            })}
          </div>
        ) : (
          <div className="empty-inline">
            <span className="empty-icon" aria-hidden="true">
              <Bookmark size={19} />
            </span>
            <span>Save a place from Explore or the map and it will appear here.</span>
          </div>
        )}
      </section>

      <section className="settings-list" aria-label="Account settings">
        <button onClick={onNotifications}>
          <Info size={18} aria-hidden="true" />
          <span>Notifications</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button onClick={onSettings}>
          <Settings size={18} aria-hidden="true" />
          <span>Preferences &amp; privacy</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button onClick={onHelp}>
          <CircleHelp size={18} aria-hidden="true" />
          <span>Help and about</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </section>
      <p className="profile-footnote">ARO preview · Saved places and preferences stay in this browser.</p>
    </div>
  );
}
