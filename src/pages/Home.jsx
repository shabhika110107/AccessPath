import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navigation, LocateFixed, AlertCircle, ArrowLeft, LayoutGrid, ArrowRight } from 'lucide-react';
import MapView from '../components/MapView.jsx';
import SearchBar from '../components/SearchBar.jsx';
import LocationCard from '../components/LocationCard.jsx';
import RouteInfo from '../components/RouteInfo.jsx';
import NavigationPanel from '../components/NavigationPanel.jsx';
import VideoPreview from '../components/VideoPreview.jsx';
import { dijkstra } from '../algorithms/dijkstra.js';
import { generateDirections } from '../algorithms/directions.js';
import { useGeolocation } from '../hooks/useGeolocation.js';
import { useNavigation } from '../hooks/useNavigation.js';
import { getAllLocations } from '../data/campusData.js';
import { nodes } from '../data/graphData.js';

const POPULAR = ['Main Entrance', 'Central Library', 'Cybersecurity Laboratory', 'Amenity Centre', 'Administrative Block'];

// mode: 'browse' | 'selectOrigin' | 'route' | 'navigate'

export default function Home() {
  const navigate = useNavigate();
  const { location: gpsLoc, error: gpsError, loading: gpsLoading, getLocation } = useGeolocation();

  const [mode, setMode] = useState('browse');
  const [destination, setDestination] = useState(null);
  const [origin, setOrigin] = useState(null);
  const [route, setRoute] = useState(null);
  const [directions, setDirections] = useState([]);
  const [routeError, setRouteError] = useState('');
  const [accessible, setAccessible] = useState(false);
  const [mapCenter, setMapCenter] = useState(null);

  const nav = useNavigation(route?.path, directions);
  const allLocations = getAllLocations();

  function findNodeId(loc) {
    if (!loc) return null;
    if (nodes[loc.nodeId]) return loc.nodeId;
    if (nodes[loc.id]) return loc.id;
    if (nodes[loc.buildingId]) return loc.buildingId;
    return null;
  }

  function calcRoute(orig, dest, acc) {
    const startId = findNodeId(orig);
    const endId = findNodeId(dest);
    if (!startId || !endId) { setRouteError('Could not find navigation nodes for selected locations.'); return; }
    if (startId === endId) { setRouteError('Start and destination are the same location.'); return; }
    const result = dijkstra(startId, endId, acc ?? accessible);
    if (!result) { setRouteError('No route found. Try disabling accessible-only mode.'); return; }
    setRouteError('');
    setRoute(result);
    setDirections(generateDirections(result.path));
    setMode('route');
  }

  function handleDestSelect(loc) {
    if (!loc) return;
    setDestination(loc);
    setMode('selectOrigin');
    if (loc.lat) setMapCenter([loc.lat, loc.lng]);
  }

  function handleOriginSelect(loc) {
    if (!loc) return;
    setOrigin(loc);
    calcRoute(loc, destination);
  }

  function handleFindRoute(dest) {
    setDestination(dest);
    setMode('selectOrigin');
  }

  function handleBuildingClick(building) {
    const loc = allLocations.find(l => l.id === building.id);
    if (loc) { setDestination(loc); setMode('selectOrigin'); }
  }

  function handleUseGPS() {
    getLocation();
    // Fallback: snap to Main Entrance as nearest known point
    const fallback = allLocations.find(l => l.id === 'main-entrance');
    if (fallback) handleOriginSelect(fallback);
  }

  function startNavigation() {
    setMode('navigate');
    nav.start();
  }

  function exitNavigation() {
    setMode('route');
    nav.reset();
  }

  function clearAll() {
    setMode('browse');
    setDestination(null);
    setOrigin(null);
    setRoute(null);
    setDirections([]);
    setRouteError('');
    nav.reset();
  }

  function toggleAccessible() {
    const next = !accessible;
    setAccessible(next);
    if (origin && destination) calcRoute(origin, destination, next);
  }

  const currentNavNodeIndex = mode === 'navigate' ? nav.stepIndex : null;

  // ── Sidebar (desktop) ────────────────────────────────────────────────────
  function Sidebar() {
    return (
      <div className="flex flex-col gap-4 h-full overflow-y-auto pb-4">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm">
            <Navigation size={18} className="text-white" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-gray-900 leading-tight">AccessPath</p>
            <p className="text-xs text-gray-500 leading-tight">Sri Eshwar College of Engineering</p>
          </div>
          <button
            onClick={() => navigate('/admin')}
            className="text-xs text-gray-400 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Admin
          </button>
        </div>

        {/* Destination search */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Destination</p>
          <SearchBar
            placeholder="Search destination..."
            value={destination?.name || ''}
            onSelect={handleDestSelect}
            onChange={(q) => { if (!q) { setDestination(null); if (mode === 'selectOrigin') setMode('browse'); } }}
          />
        </div>

        {/* Origin search */}
        {(mode === 'selectOrigin' || mode === 'route' || mode === 'navigate') && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Starting Point</p>
            <SearchBar
              placeholder="Search starting point..."
              value={origin?.name || ''}
              onSelect={handleOriginSelect}
              onChange={(q) => { if (!q) setOrigin(null); }}
            />
            <button
              onClick={handleUseGPS}
              className="mt-2 w-full flex items-center gap-2 text-xs text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-2.5 rounded-xl transition-colors font-medium"
            >
              <LocateFixed size={14} />
              {gpsLoading ? 'Getting location…' : 'Use my current location'}
            </button>
            {gpsError && (
              <div className="mt-2 flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                <AlertCircle size={13} className="text-red-500 mt-0.5 shrink-0" />
                <p className="text-xs text-red-600">{gpsError}</p>
              </div>
            )}
          </div>
        )}

        {/* Accessible toggle */}
        {(mode === 'selectOrigin' || mode === 'route') && (
          <label className="flex items-center gap-2.5 cursor-pointer">
            <button
              role="switch"
              aria-checked={accessible}
              onClick={toggleAccessible}
              className={`w-10 h-5 rounded-full transition-colors relative shrink-0 ${accessible ? 'bg-blue-600' : 'bg-gray-300'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${accessible ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
            <span className="text-xs text-gray-600">Accessible route (avoid stairs)</span>
          </label>
        )}

        {/* Route error */}
        {routeError && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
            <AlertCircle size={13} className="text-red-500 mt-0.5 shrink-0" />
            <p className="text-xs text-red-600">{routeError}</p>
          </div>
        )}

        {/* Route info */}
        {route && (mode === 'route' || mode === 'navigate') && (
          <RouteInfo
            route={route}
            directions={directions}
            origin={origin}
            destination={destination}
            onStartNavigation={startNavigation}
            onClear={clearAll}
          />
        )}

        {/* Navigation panel */}
        {mode === 'navigate' && (
          <NavigationPanel directions={directions} nav={nav} route={route} onExit={exitNavigation} />
        )}

        {/* Location card when destination selected but no origin yet */}
        {destination && mode === 'selectOrigin' && !route && (
          <LocationCard
            location={destination}
            onFindRoute={handleFindRoute}
            onClose={clearAll}
          />
        )}

        {/* Video preview & popular */}
        {mode === 'browse' && (
          <>
            <VideoPreview />
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Popular Locations</p>
              <div className="flex flex-col gap-0.5">
                {POPULAR.map(name => {
                  const loc = allLocations.find(l => l.name === name);
                  return loc ? (
                    <button
                      key={name}
                      onClick={() => handleDestSelect(loc)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-blue-50 text-left transition-colors group"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                      <span className="text-sm text-gray-700 group-hover:text-blue-700">{name}</span>
                      <ArrowRight size={12} className="ml-auto text-gray-300 group-hover:text-blue-400" />
                    </button>
                  ) : null;
                })}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // ── Mobile top bar ───────────────────────────────────────────────────────
  function MobileTopBar() {
    return (
      <div className="absolute top-0 left-0 right-0 z-30 p-3 flex items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 flex-1">
          {mode !== 'browse' ? (
            <button
              onClick={clearAll}
              className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center shrink-0 border border-gray-100"
            >
              <ArrowLeft size={18} className="text-gray-700" />
            </button>
          ) : (
            <div className="w-10 h-10 bg-blue-600 rounded-xl shadow-md flex items-center justify-center shrink-0">
              <Navigation size={16} className="text-white" />
            </div>
          )}
          <div className="flex-1">
            <SearchBar
              placeholder={mode === 'selectOrigin' ? 'Search starting point…' : 'Search destination…'}
              value={mode === 'selectOrigin' ? (origin?.name || '') : (destination?.name || '')}
              onSelect={mode === 'selectOrigin' ? handleOriginSelect : handleDestSelect}
              onChange={() => {}}
            />
          </div>
          <button
            onClick={() => navigate('/admin')}
            className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center shrink-0 border border-gray-100"
          >
            <LayoutGrid size={16} className="text-gray-600" />
          </button>
        </div>
      </div>
    );
  }

  // ── Mobile bottom sheet content ──────────────────────────────────────────
  function MobileBottom() {
    return (
      <div className="px-4 pb-5 pt-1 flex flex-col gap-3">
        {mode === 'selectOrigin' && (
          <>
            <SearchBar
              placeholder="Search starting point…"
              value={origin?.name || ''}
              onSelect={handleOriginSelect}
              onChange={() => {}}
            />
            <button
              onClick={handleUseGPS}
              className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 px-4 py-2.5 rounded-xl font-medium"
            >
              <LocateFixed size={16} />
              {gpsLoading ? 'Getting location…' : 'Use my current location'}
            </button>
          </>
        )}

        {gpsError && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
            <AlertCircle size={13} className="text-red-500 mt-0.5 shrink-0" />
            <p className="text-xs text-red-600">{gpsError}</p>
          </div>
        )}

        {routeError && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
            <AlertCircle size={13} className="text-red-500 mt-0.5 shrink-0" />
            <p className="text-xs text-red-600">{routeError}</p>
          </div>
        )}

        {destination && mode === 'selectOrigin' && !route && (
          <LocationCard location={destination} onFindRoute={handleFindRoute} onClose={clearAll} />
        )}

        {(mode === 'selectOrigin' || mode === 'route') && (
          <label className="flex items-center gap-2.5 cursor-pointer">
            <button
              role="switch"
              aria-checked={accessible}
              onClick={toggleAccessible}
              className={`w-10 h-5 rounded-full transition-colors relative shrink-0 ${accessible ? 'bg-blue-600' : 'bg-gray-300'}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${accessible ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
            <span className="text-xs text-gray-600">Accessible route (avoid stairs)</span>
          </label>
        )}

        {route && (mode === 'route' || mode === 'navigate') && (
          <RouteInfo
            route={route}
            directions={directions}
            origin={origin}
            destination={destination}
            onStartNavigation={startNavigation}
            onClear={clearAll}
          />
        )}

        {mode === 'navigate' && (
          <NavigationPanel directions={directions} nav={nav} route={route} onExit={exitNavigation} />
        )}

        {mode === 'browse' && (
          <>
            <VideoPreview />
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Popular</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map(name => {
                  const loc = allLocations.find(l => l.name === name);
                  return loc ? (
                    <button
                      key={name}
                      onClick={() => handleDestSelect(loc)}
                      className="text-xs bg-white border border-gray-200 rounded-full px-3 py-1.5 text-gray-700 hover:bg-blue-50 hover:border-blue-300 transition-colors shadow-sm"
                    >
                      {name}
                    </button>
                  ) : null;
                })}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-gray-100">
      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex flex-col w-80 lg:w-96 bg-white border-r border-gray-200 p-4 z-10 shrink-0 shadow-sm">
        <Sidebar />
      </aside>

      {/* ── Map area ── */}
      <div className="flex-1 relative">
        <MapView
          routePath={route?.path}
          origin={origin}
          destination={destination}
          currentNodeIndex={currentNavNodeIndex}
          userLocation={gpsLoc}
          onBuildingClick={handleBuildingClick}
          center={mapCenter}
        />

        {/* Desktop GPS button */}
        <button
          onClick={getLocation}
          title="My location"
          className="hidden md:flex absolute bottom-8 right-4 z-20 w-10 h-10 bg-white rounded-xl shadow-lg items-center justify-center hover:bg-gray-50 transition-colors border border-gray-200"
        >
          <LocateFixed size={18} className={gpsLoading ? 'text-blue-600 animate-pulse' : 'text-gray-600'} />
        </button>
      </div>

      {/* ── Mobile overlay ── */}
      <div className="md:hidden">
        <MobileTopBar />

        {/* Floating GPS button */}
        <button
          onClick={handleUseGPS}
          className="absolute right-4 z-30 w-11 h-11 bg-white rounded-xl shadow-lg flex items-center justify-center border border-gray-200"
          style={{ bottom: 'calc(40vh + 16px)' }}
        >
          <LocateFixed size={18} className={gpsLoading ? 'text-blue-600 animate-pulse' : 'text-gray-600'} />
        </button>

        {/* Bottom sheet */}
        <div
          className="absolute bottom-0 left-0 right-0 z-30 bg-white rounded-t-2xl shadow-2xl overflow-y-auto"
          style={{ maxHeight: '42vh' }}
        >
          <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mt-2.5 mb-1 shrink-0" />
          <MobileBottom />
        </div>
      </div>
    </div>
  );
}
