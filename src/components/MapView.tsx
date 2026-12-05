import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  Bookmark,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  Info,
  Landmark,
  Layers,
  LocateFixed,
  MapPin,
  Minus,
  Mountain,
  Palette,
  Plus,
  RotateCcw,
  Route,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trees,
  Users,
  X,
} from 'lucide-react';
import L from 'leaflet';
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet';
import { dayPlan, type Place } from '../data';
import { MediaImage } from './MediaImage';

type MapStyleId = 'voyager' | 'osm' | 'topo';

const mapStyles: Record<MapStyleId, { label: string; url: string; attribution: string }> = {
  voyager: {
    label: 'Clean map',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>',
  },
  osm: {
    label: 'Street map',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>',
  },
  topo: {
    label: 'Terrain map',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> &copy; <a href="https://opentopomap.org" target="_blank" rel="noreferrer">OpenTopoMap</a>',
  },
};

const mapFilters = [
  { id: 'All places', label: 'All', Icon: Compass },
  { id: 'Park', label: 'Parks', Icon: Trees },
  { id: 'Heritage', label: 'Heritage', Icon: Landmark },
  { id: 'Museum', label: 'Museums', Icon: Building2 },
  { id: 'Nature', label: 'Nature', Icon: Mountain },
  { id: 'Crafts', label: 'Crafts', Icon: Palette },
  { id: 'Culture', label: 'Culture', Icon: Sparkles },
  { id: 'Family', label: 'Family', Icon: Users },
] as const;

function MapBridge({
  coordinates,
  onReady,
}: {
  coordinates?: [number, number] | null;
  onReady: (map: L.Map) => void;
}) {
  const map = useMap();

  useEffect(() => {
    onReady(map);
  }, [map, onReady]);

  useEffect(() => {
    if (coordinates) {
      map.flyTo(coordinates, Math.max(map.getZoom(), 12), { duration: 0.55 });
    }
  }, [coordinates, map]);

  return null;
}

export function MapView({
  places,
  selectedId,
  saved,
  onSelect,
  onOpen,
  onSave,
  onToast,
}: {
  places: Place[];
  selectedId: string;
  saved: string[];
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
  onSave: (id: string) => void;
  onToast: (text: string) => void;
}) {
  const [filter, setFilter] = useState<string>('All places');
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [showRoute, setShowRoute] = useState(false);
  const [sheetCollapsed, setSheetCollapsed] = useState(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [tileStyle, setTileStyle] = useState<MapStyleId>('voyager');
  const mapInstanceRef = useRef<L.Map | null>(null);
  const searchBarRef = useRef<HTMLDivElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  useEffect(() => {
    if (!filterMenuOpen) return;
    function handleOutsidePointer(event: globalThis.PointerEvent) {
      if (searchBarRef.current && !searchBarRef.current.contains(event.target as Node)) {
        setFilterMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setFilterMenuOpen(false);
      }
    }
    document.addEventListener('pointerdown', handleOutsidePointer);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [filterMenuOpen]);

  function handleSheetPointerDown(event: PointerEvent<HTMLElement>) {
    dragStartYRef.current = event.clientY;
    didDragRef.current = false;
  }

  function handleSheetPointerMove(event: PointerEvent<HTMLElement>) {
    if (dragStartYRef.current === null) return;
    const delta = event.clientY - dragStartYRef.current;
    if (Math.abs(delta) > 4) {
      didDragRef.current = true;
      try {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
      } catch {
        // Ignore pointer capture errors on synthetic events
      }
    }
    const offset = sheetCollapsed
      ? delta <= 0
        ? Math.max(-160, delta)
        : Math.min(18, delta * 0.25)
      : delta >= 0
        ? Math.min(180, delta)
        : Math.max(-18, delta * 0.25);
    setDragOffset(offset);
  }

  function handleSheetPointerEnd(event: PointerEvent<HTMLElement>) {
    if (dragStartYRef.current === null) return;
    const delta = event.clientY - dragStartYRef.current;
    dragStartYRef.current = null;
    setDragOffset(0);
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore release errors
    }
    if (!sheetCollapsed && delta > 32) {
      setSheetCollapsed(true);
    } else if (sheetCollapsed && delta < -28) {
      setSheetCollapsed(false);
    }
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  }

  function handleSheetToggleClick() {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    setSheetCollapsed((current) => !current);
  }

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return places.filter((item) => {
      if (!item.coordinates) return false;
      if (savedOnly && !saved.includes(item.id)) return false;
      if (filter !== 'All places' && !item.kind.toLowerCase().includes(filter.toLowerCase())) return false;
      if (q) {
        const hay = `${item.name} ${item.kind} ${item.short}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [places, filter, query, savedOnly, saved]);

  const routeCoordinates = useMemo(
    () =>
      dayPlan
        .map((id) => places.find((item) => item.id === id))
        .filter((item): item is Place & { coordinates: [number, number] } => Boolean(item?.coordinates))
        .map((item) => item.coordinates),
    [places],
  );

  const selected =
    matches.find((item) => item.id === selectedId) ??
    matches[0] ??
    places.find((item) => item.id === selectedId) ??
    places[0];

  const routeStopIndex = dayPlan.indexOf(selected.id);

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
      (position) => {
        const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
        mapInstanceRef.current?.flyTo(coords, 13, { duration: 0.65 });
        onToast('Centered near your current location');
      },
      () => {
        fitAllPlaces();
        onToast('Location permission was not granted; showing mapped places');
      },
      { timeout: 8000, maximumAge: 60000 },
    );
  }

  function fitAllPlaces() {
    const points = matches
      .map((item) => item.coordinates)
      .filter((coords): coords is [number, number] => Boolean(coords));
    if (points.length > 0 && mapInstanceRef.current) {
      mapInstanceRef.current.fitBounds(L.latLngBounds(points), {
        paddingTopLeft: [48, 120],
        paddingBottomRight: [48, 220],
        maxZoom: 13,
        animate: true,
      });
    }
  }

  function toggleSavedOnly() {
    const next = !savedOnly;
    setSavedOnly(next);
    onToast(next ? 'Showing saved mapped places' : 'Showing all mapped places');
  }

  function cycleMapStyle() {
    const order: MapStyleId[] = ['voyager', 'osm', 'topo'];
    const next = order[(order.indexOf(tileStyle) + 1) % order.length];
    setTileStyle(next);
    onToast(`Switched to ${mapStyles[next].label}`);
  }

  function selectMapStyle(style: MapStyleId) {
    setTileStyle(style);
    onToast(`Switched to ${mapStyles[style].label}`);
  }

  function resetMapFilters() {
    setFilter('All places');
    setQuery('');
    setSavedOnly(false);
    setFilterMenuOpen(false);
    onToast('All map filters cleared');
  }

  function toggleRouteOverlay() {
    const next = !showRoute;
    setShowRoute(next);
    if (next && routeCoordinates.length > 0) {
      setFilter('All places');
      setQuery('');
      setSavedOnly(false);
      onSelect(dayPlan[0]);
      mapInstanceRef.current?.fitBounds(L.latLngBounds(routeCoordinates), {
        paddingTopLeft: [56, 130],
        paddingBottomRight: [56, 230],
        maxZoom: 14,
        animate: true,
      });
      onToast('City Day route displayed');
    } else {
      onToast('City Day route hidden');
    }
  }

  function marker(item: Place) {
    const isActive = item.id === selected.id;
    const isSaved = saved.includes(item.id);
    const isRouteStop = showRoute && dayPlan.includes(item.id);
    const safeName = item.name
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const safeImage =
      item.image &&
      (/^\//.test(item.image) || /^https?:\/\//i.test(item.image) || /^data:image\//i.test(item.image)) &&
      !/['"()<>\\]/.test(item.image)
        ? item.image
        : '';
    const thumb =
      isActive && safeImage
        ? `<span class="map-marker-thumb" style="background-image:url('${safeImage}')"></span>`
        : '<i></i>';
    const labelHtml = isActive ? `<span class="map-marker-label">${safeName}</span>` : '';
    return L.divIcon({
      className: 'aro-map-marker',
      html: `<span class="map-marker-wrap">${labelHtml}<span class="map-marker-dot ${isActive ? 'map-marker-dot--active' : ''} ${isSaved ? 'map-marker-dot--saved' : ''} ${isRouteStop ? 'map-marker-dot--route' : ''}">${thumb}</span></span>`,
      iconSize: isActive ? [38, 44] : [20, 20],
      iconAnchor: isActive ? [19, 38] : [10, 10],
    });
  }

  const activeStyle = mapStyles[tileStyle];

  return (
    <div className="map-page page-enter">
      <div className="map-frame">
        <MapContainer
          className="leaflet-map"
          center={[40.954, 71.58] as [number, number]}
          zoom={10}
          scrollWheelZoom
          zoomControl={false}
        >
          <TileLayer key={tileStyle} attribution={activeStyle.attribution} url={activeStyle.url} />
          <MapBridge
            coordinates={selected?.coordinates}
            onReady={(map) => {
              mapInstanceRef.current = map;
            }}
          />
          {showRoute && routeCoordinates.length >= 2 && (
            <>
              <Polyline
                positions={routeCoordinates}
                pathOptions={{ color: '#1b7a2f', weight: 8, opacity: 0.28, lineCap: 'round', lineJoin: 'round' }}
              />
              <Polyline
                positions={routeCoordinates}
                pathOptions={{ color: '#28cd41', weight: 4.5, opacity: 0.96, lineCap: 'round', lineJoin: 'round' }}
              />
            </>
          )}
          {matches.map(
            (item) =>
              item.coordinates && (
                <Marker
                  key={item.id}
                  position={item.coordinates}
                  icon={marker(item)}
                  eventHandlers={{
                    click: () => {
                      onSelect(item.id);
                      setSheetCollapsed(false);
                    },
                  }}
                />
              ),
          )}
        </MapContainer>

        <div className="map-top-overlay">
          <div className="map-search-bar" ref={searchBarRef}>
            <Search size={17} className="map-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Map area · Namangan"
              aria-label="Search mapped places"
            />
            {query && (
              <button
                type="button"
                className="map-search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear map search"
              >
                <X size={14} />
              </button>
            )}
            <button
              type="button"
              className={
                filterMenuOpen || savedOnly
                  ? 'map-search-filter is-active'
                  : 'map-search-filter'
              }
              onClick={() => setFilterMenuOpen((open) => !open)}
              aria-expanded={filterMenuOpen}
              aria-haspopup="menu"
              aria-label="Map filter and display menu"
              title="Map options"
            >
              <SlidersHorizontal size={15} />
              {(savedOnly || showRoute || filter !== 'All places') && (
                <span className="map-filter-dot" aria-hidden="true" />
              )}
            </button>

            {filterMenuOpen && (
              <div className="map-filter-menu" role="menu" aria-label="Map options menu">
                <div className="map-menu-group">
                  <span className="map-menu-label">Quick Filters</span>
                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={savedOnly}
                    className="map-menu-row"
                    onClick={toggleSavedOnly}
                  >
                    <span className="map-menu-row-main">
                      <span className="map-menu-icon map-menu-icon--blue">
                        <Bookmark size={14} />
                      </span>
                      <span className="map-menu-copy">
                        <strong>Saved places only</strong>
                        <small>{saved.length} bookmarked</small>
                      </span>
                    </span>
                    <span className={savedOnly ? 'map-switch is-on' : 'map-switch'} aria-hidden="true">
                      <span className="map-switch-knob" />
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={showRoute}
                    className="map-menu-row"
                    onClick={toggleRouteOverlay}
                  >
                    <span className="map-menu-row-main">
                      <span className="map-menu-icon map-menu-icon--green">
                        <Route size={14} />
                      </span>
                      <span className="map-menu-copy">
                        <strong>City Day route</strong>
                        <small>{dayPlan.length}-stop walking loop</small>
                      </span>
                    </span>
                    <span className={showRoute ? 'map-switch is-on' : 'map-switch'} aria-hidden="true">
                      <span className="map-switch-knob" />
                    </span>
                  </button>
                </div>

                <div className="map-menu-divider" />

                <div className="map-menu-group">
                  <span className="map-menu-label">Map Style</span>
                  <div className="map-menu-styles" role="group" aria-label="Map layer style">
                    {(['voyager', 'osm', 'topo'] as MapStyleId[]).map((styleId) => {
                      const active = tileStyle === styleId;
                      return (
                        <button
                          key={styleId}
                          type="button"
                          className={active ? 'map-menu-style-btn is-active' : 'map-menu-style-btn'}
                          onClick={() => selectMapStyle(styleId)}
                          aria-pressed={active}
                        >
                          <span>{mapStyles[styleId].label.replace(' map', '')}</span>
                          {active && <Check size={12} strokeWidth={2.6} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="map-menu-divider" />

                <div className="map-menu-actions">
                  <button
                    type="button"
                    role="menuitem"
                    className="map-menu-action-btn"
                    onClick={() => {
                      fitAllPlaces();
                      setFilterMenuOpen(false);
                    }}
                  >
                    <LocateFixed size={14} />
                    <span>Fit all pins</span>
                  </button>
                  {(savedOnly || query.trim() || filter !== 'All places') && (
                    <button
                      type="button"
                      role="menuitem"
                      className="map-menu-action-btn is-reset"
                      onClick={resetMapFilters}
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="map-filter-row" role="group" aria-label="Filter places on the map">
            {mapFilters.map(({ id, label, Icon }) => {
              const active = filter === id;
              return (
                <button
                  key={id}
                  className={active ? 'filter-chip filter-chip--active' : 'filter-chip'}
                  onClick={() => setFilter(id)}
                  aria-pressed={active}
                >
                  <Icon size={14} strokeWidth={2.1} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {showRoute && (
          <div className="map-route-banner" aria-live="polite">
            <span className="map-route-badge">
              <Route size={15} strokeWidth={2.2} aria-hidden="true" />
              <span>
                City Day · {routeStopIndex >= 0 ? `Stop ${routeStopIndex + 1} of ${dayPlan.length}` : `${dayPlan.length} stops`}
              </span>
            </span>
          </div>
        )}

        <div className="map-control-stack">
          <div className="map-control-pill">
            <button
              className="map-control-pill-btn"
              onClick={cycleMapStyle}
              aria-label={`Change map style (current: ${activeStyle.label})`}
              title={activeStyle.label}
            >
              <Layers size={17} />
            </button>
            <span className="map-control-divider" aria-hidden="true" />
            <button
              className="map-control-pill-btn map-control-pill-text"
              onClick={fitAllPlaces}
              aria-label="Fit all mapped places"
              title="Fit all places"
            >
              All
            </button>
          </div>
        </div>

        <div className="map-bottom-dock">
          <div className="map-bottom-controls">
            <button className="map-locate-btn" onClick={useLocation} aria-label="Center near my location">
              <LocateFixed size={18} />
            </button>

            <button
              className={showRoute ? 'map-tools-pill is-active' : 'map-tools-pill'}
              onClick={toggleRouteOverlay}
              aria-pressed={showRoute}
            >
              <Route size={15} strokeWidth={2.2} aria-hidden="true" />
              <span>{showRoute ? 'Route On' : 'City Route'}</span>
            </button>

            <div className="map-zoom-pill">
              <button
                className="map-control-pill-btn"
                onClick={() => mapInstanceRef.current?.zoomIn()}
                aria-label="Zoom in"
              >
                <Plus size={17} />
              </button>
              <span className="map-control-divider" aria-hidden="true" />
              <button
                className="map-control-pill-btn"
                onClick={() => mapInstanceRef.current?.zoomOut()}
                aria-label="Zoom out"
              >
                <Minus size={17} />
              </button>
            </div>
          </div>

          <div
            className={sheetCollapsed ? 'map-sheet is-collapsed' : 'map-sheet'}
            style={
              dragOffset !== 0
                ? { transform: `translateY(${dragOffset}px)`, transition: 'none' }
                : undefined
            }
          >
            <button
              type="button"
              className="sheet-handle-btn"
              onPointerDown={handleSheetPointerDown}
              onPointerMove={handleSheetPointerMove}
              onPointerUp={handleSheetPointerEnd}
              onPointerCancel={handleSheetPointerEnd}
              onClick={handleSheetToggleClick}
              aria-expanded={!sheetCollapsed}
              aria-label={sheetCollapsed ? 'Expand or drag up place details' : 'Collapse or drag down place details'}
            >
              <span className="sheet-handle" aria-hidden="true" />
            </button>
            {matches.length === 0 ? (
              <div className="map-empty-filter">
                <h2>{savedOnly ? 'No saved map pins match this filter' : 'No verified map pins for this search'}</h2>
                <p>
                  {savedOnly
                    ? 'Clear the saved-only filter or bookmark a mapped place to see it here.'
                    : 'Try another keyword or switch category back to All.'}
                </p>
              </div>
            ) : (
              <>
                <div
                  className="map-sheet-summary tabular-nums"
                  onPointerDown={handleSheetPointerDown}
                  onPointerMove={handleSheetPointerMove}
                  onPointerUp={handleSheetPointerEnd}
                  onPointerCancel={handleSheetPointerEnd}
                >
                  <button
                    type="button"
                    className="map-sheet-count-btn"
                    onClick={handleSheetToggleClick}
                    aria-expanded={!sheetCollapsed}
                  >
                    <MapPin size={13} aria-hidden="true" />
                    <span>
                      {matches.length} mapped {matches.length === 1 ? 'place' : 'places'}
                      {savedOnly ? ' · Saved' : ''}
                    </span>
                    {sheetCollapsed ? (
                      <ChevronUp size={14} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={14} aria-hidden="true" />
                    )}
                  </button>
                  <span className="map-sheet-style-tag">{activeStyle.label}</span>
                </div>

                {!sheetCollapsed && (
                  <>
                    <div className="map-sheet-inner">
                <div className="map-sheet-place">
                  {selected.image ? (
                    <button
                      className="map-sheet-thumb"
                      onClick={() => onOpen(selected.id)}
                      aria-label={`Open details for ${selected.name}`}
                    >
                      <MediaImage
                        src={selected.image}
                        alt=""
                        fallbackLabel={selected.name}
                        objectPosition={selected.imagePosition}
                      />
                    </button>
                  ) : null}
                  <div className="map-sheet-copy">
                    <span className="eyebrow">{selected.kind.toUpperCase()}</span>
                    <h2>{selected.name}</h2>
                    <p>{selected.short}</p>
                  </div>
                </div>
              </div>

              {showRoute && (
                <div className="map-route-progress" aria-hidden="true">
                  <div className="map-route-track">
                    <span
                      className="map-route-fill"
                      style={{
                        width: `${routeStopIndex >= 0 ? Math.round(((routeStopIndex + 1) / dayPlan.length) * 100) : 34}%`,
                      }}
                    />
                  </div>
                  <span className="map-route-meta">Babur Park → Namangani → Local Lore</span>
                </div>
              )}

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

              <div className="map-sheet-footer">
                <button className="map-primary-cta" onClick={() => onOpen(selected.id)}>
                  <span>Explore place</span>
                  <ChevronRight size={16} strokeWidth={2.3} aria-hidden="true" />
                </button>
                <button
                  className={saved.includes(selected.id) ? 'map-secondary-btn is-saved' : 'map-secondary-btn'}
                  onClick={() => onSave(selected.id)}
                  aria-label={saved.includes(selected.id) ? 'Remove selected place from saved' : 'Save selected place'}
                >
                  <Bookmark size={17} fill={saved.includes(selected.id) ? 'currentColor' : 'none'} />
                </button>
                <button
                  className="map-secondary-btn"
                  onClick={() => onToast('Hours and local access are unverified in this preview')}
                  aria-label="Preview details note"
                >
                      <Info size={17} />
                    </button>
                  </div>
                </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
