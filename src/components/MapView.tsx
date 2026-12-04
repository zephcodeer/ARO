import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, Info, LocateFixed, Map as MapGlyph, MapPin, SlidersHorizontal } from 'lucide-react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { places, type Place } from '../data';

function MapFlyTo({ coordinates }: { coordinates: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(coordinates, Math.max(map.getZoom(), 12), { duration: 0.55 });
  }, [coordinates, map]);
  return null;
}

export function MapView({
  selectedId,
  saved,
  onSelect,
  onOpen,
  onSave,
  onToast,
}: {
  selectedId: string;
  saved: string[];
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
  onSave: (id: string) => void;
  onToast: (text: string) => void;
}) {
  const [filter, setFilter] = useState('All places');
  const [savedOnly, setSavedOnly] = useState(false);

  const filters = ['All places', 'Park', 'Heritage', 'Museum', 'Archaeological site', 'Nature', 'Culture', 'Crafts', 'Family'];

  const matches = useMemo(
    () =>
      places.filter((item) => {
        if (!item.coordinates) return false;
        if (savedOnly && !saved.includes(item.id)) return false;
        return filter === 'All places' || item.kind.toLowerCase().includes(filter.toLowerCase());
      }),
    [filter, savedOnly, saved],
  );

  const selected = matches.find((item) => item.id === selectedId) ?? matches[0] ?? places.find((item) => item.id === selectedId) ?? places[0];

  useEffect(() => {
    if (matches.length > 0 && !matches.some((item) => item.id === selectedId)) {
      onSelect(matches[0].id);
    }
  }, [matches, selectedId, onSelect]);

  function useLocation() {
    if (!navigator.geolocation) {
      onToast('Location is not available in this browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => onToast('Device location was read for this session only'),
      () => onToast('Location permission was not granted; the map still works'),
      { timeout: 8000, maximumAge: 60000 },
    );
  }

  function toggleSavedOnly() {
    const next = !savedOnly;
    setSavedOnly(next);
    onToast(next ? 'Showing saved mapped places' : 'Showing all mapped places');
  }

  function marker(item: Place) {
    return L.divIcon({
      className: 'aro-map-marker',
      html: `<span class="map-marker-dot ${item.id === selected.id ? 'map-marker-dot--active' : ''}"><i></i></span>`,
      iconSize: [32, 38],
      iconAnchor: [16, 34],
    });
  }

  return (
    <div className="map-page page-enter">
      <div className="page-heading map-heading">
        <div>
          <span className="eyebrow">ARO · NAMANGAN MAP</span>
          <h1>Find your way.</h1>
          <p>Explore the places in this local guide.</p>
        </div>
        <button
          className={savedOnly ? 'icon-button glass-orb is-active-control' : 'icon-button glass-orb'}
          onClick={toggleSavedOnly}
          aria-pressed={savedOnly}
          aria-label={savedOnly ? 'Show all mapped places' : 'Filter to saved places only'}
          title={savedOnly ? 'Showing saved places only' : 'Show saved places only'}
        >
          <SlidersHorizontal size={19} />
        </button>
      </div>

      <div className="map-filter-row" role="group" aria-label="Filter places on the map">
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

      <div className="map-frame">
        <MapContainer className="leaflet-map" center={[40.954, 71.58] as [number, number]} zoom={10} scrollWheelZoom zoomControl={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {selected.coordinates && <MapFlyTo coordinates={selected.coordinates} />}
          {matches.map(
            (item) =>
              item.coordinates && (
                <Marker
                  key={item.id}
                  position={item.coordinates}
                  icon={marker(item)}
                  eventHandlers={{ click: () => onSelect(item.id) }}
                />
              ),
          )}
        </MapContainer>

        <div className="map-control-stack">
          <button className="map-control" onClick={useLocation} aria-label="Use my location">
            <LocateFixed size={18} />
          </button>
          <button
            className="map-control"
            onClick={() => onToast('Map tiles are provided by OpenStreetMap')}
            aria-label="Map layer information"
          >
            <MapGlyph size={18} />
          </button>
        </div>

        <div className="map-legend tabular-nums">
          <MapPin size={13} aria-hidden="true" />
          <span>
            {matches.length} mapped {matches.length === 1 ? 'place' : 'places'}
            {savedOnly ? ' · Saved' : ''}
          </span>
        </div>

        <div className="map-sheet">
          <span className="sheet-handle" aria-hidden="true" />
          {matches.length === 0 ? (
            <div className="map-empty-filter">
              <h2>{savedOnly ? 'No saved map pins match this filter' : 'No verified map pins for this filter'}</h2>
              <p>
                {savedOnly
                  ? 'Clear the saved-only filter or bookmark a mapped place to see it here.'
                  : 'Some places remain available in Search and Explore without a precise mapped location.'}
              </p>
            </div>
          ) : (
            <>
              <div className="map-sheet-inner">
                <div>
                  <span className="eyebrow">{selected.kind.toUpperCase()}</span>
                  <h2>{selected.name}</h2>
                  <p>{selected.short}</p>
                  <span className="map-sheet-status">
                    <Info size={13} aria-hidden="true" /> Hours and access not verified
                  </span>
                </div>
                <div className="map-sheet-actions">
                  <button
                    className={saved.includes(selected.id) ? 'round-action is-saved' : 'round-action'}
                    onClick={() => onSave(selected.id)}
                    aria-label={saved.includes(selected.id) ? 'Remove selected place from saved' : 'Save selected place'}
                  >
                    <Bookmark size={17} fill={saved.includes(selected.id) ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    className="round-action"
                    onClick={() => onOpen(selected.id)}
                    aria-label={'Open details for ' + selected.name}
                  >
                    <ArrowUpRight size={18} />
                  </button>
                </div>
              </div>
              <div className="map-place-strip">
                {matches.map((item) => (
                  <button
                    key={item.id}
                    className={selected.id === item.id ? 'map-place-chip map-place-chip--active' : 'map-place-chip'}
                    onClick={() => onSelect(item.id)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <p className="source-note">
        <Info size={14} aria-hidden="true" />
        <span>Map data © OpenStreetMap contributors. Routes and offline maps are not included.</span>
      </p>
    </div>
  );
}
