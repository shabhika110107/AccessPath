import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navigation, LocateFixed, AlertCircle, ArrowLeft, List, Play, Pause, SkipForward, X, Volume2, VolumeX, RefreshCw, Clock, Footprints } from 'lucide-react';
import MapView from '../components/MapView.jsx';
import DestinationDropdown from '../components/DestinationDropdown.jsx';
import SearchBar from '../components/SearchBar.jsx';
import RouteInstructions from '../components/RouteInstructions.jsx';
import { dijkstra } from '../algorithms/dijkstra.js';
import { generateDirections } from '../algorithms/directions.js';
import { useGeolocation } from '../hooks/useGeolocation.js';
import { useNavigation } from '../hooks/useNavigation.js';
import { useRouteTracking } from '../hooks/useRouteTracking.js';
import { getAllLocations } from '../data/campusData.js';
import { nodes } from '../data/graphData.js';


const POPULAR = ['Main Entrance', 'Central Library', 'Cybersecurity Laboratory', 'Amenity Centre', 'Administrative Block'];

export default function Home() {
  const navigate = useNavigate();
  const { location: gpsLoc, error: gpsError, loading: gpsLoading, getLocation } = useGeolocation();

  const [mode, setMode] = useState('browse'); // browse | selectOrigin | route | navigate
  const [destination, setDestination] = useState(null);
  const [origin, setOrigin] = useState(null);
  const [route, setRoute] = useState(null);
  const [directions, setDirections] = useState([]);
  const [routeError, setRouteError] = useState('');
  const [accessible, setAccessible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [recenterTrigger, setRecenterTrigger] = useState(0);
  const [simMode, setSimMode] = useState(false); // demo simulation mode
  const [simIndex, setSimIndex] = useState(0);
  const simRef = useRef(null);

  const nav = useNavigation(directions);
  const allLocations = getAllLocations();

  // GPS route tracking (real movement)
  const tracking = useRouteTracking({
    routePath: route?.path,
    destination,
    active: mode === 'navigate' && !simMode,
    onOffRoute: ({ lat, lng }) => {
      // Recalculate from nearest node
      const nearest = findNearestNode(lat, lng);
      if (nearest && destination) calcRoute({ ...origin, nodeId: nearest }, destination);
    },
    onArrival: () => nav.markArrived(),
  });

  // Sync GPS segment to nav step
  const prevSegRef = useRef(-1);
  useEffect(() => {
    if (mode === 'navigate' && !simMode && tracking.currentSegment !== prevSegRef.current) {
      prevSegRef.current = tracking.currentSegment;
      nav.goToStep(Math.min(tracking.currentSegment, directions.length - 1));
    }
  }, [mode, simMode, tracking.currentSegment]); // eslint-disable-line

  function findNearestNode(lat, lng) {
    let best = null, bestDist = Infinity;
    Object.values(nodes).forEach(n => {
      if (!n.lat || !n.lng) return;
      const d = Math.hypot(n.lat - lat, n.lng - lng);
      if (d < bestDist) { bestDist = d; best = n.id; }
    });
    return best;
  }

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
    if (!startId || !endId) { setRouteError('Could not find navigation nodes for these locations.'); return; }
    if (startId === endId) { setRouteError('Start and destination are the same.'); return; }
    const result = dijkstra(startId, endId, acc ?? accessible);
    if (!result) { setRouteError('No route found. Try disabling accessible-only mode.'); return; }
    setRouteError('');
    setRoute(result);
    setDirections(generateDirections(result.path));
    setMode('route');
    nav.reset();
    tracking.reset();
  }

  function handleDestSelect(loc) {
    if (!loc) { setDestination(null); return; }
    setDestination(loc);
    setMode('selectOrigin');
  }

  function handleOriginSelect(loc) {
    if (!loc) return;
    setOrigin(loc);
    if (destination) calcRoute(loc, destination);
  }

  function handleUseGPS() {
    getLocation();
    const fallback = allLocations.find(l => l.id === 'main-entrance');
    if (fallback) handleOriginSelect(fallback);
  }

  function startNavigation() {
    setMode('navigate');
    nav.start();
    setSimIndex(0);
  }

  function startSimulation() {
    setSimMode(true);
    setMode('navigate');
    nav.start();
    setSimIndex(0);
    let idx = 0;
    simRef.current = setInterval(() => {
      idx++;
      if (idx >= (route?.path?.length || 0)) {
        clearInterval(simRef.current);
        nav.markArrived();
        return;
      }
      setSimIndex(idx);
      nav.goToStep(Math.min(idx, directions.length - 1));
    }, 2500);
  }

  function exitNavigation() {
    clearInterval(simRef.current);
    setSimMode(false);
    setMode('route');
    nav.reset();
    tracking.reset();
    setSimIndex(0);
  }

  function clearAll() {
    clearInterval(simRef.current);
    setSimMode(false);
    setMode('browse');
    setDestination(null);
    setOrigin(null);
    setRoute(null);
    setDirections([]);
    setRouteError('');
    nav.reset();
    tracking.reset();
    setSimIndex(0);
    setShowInstructions(false);
  }

  function toggleAccessible() {
    const next = !accessible;
    setAccessible(next);
    if (origin && destination) calcRoute(origin, destination, next);
  }

  const currentNodeId = mode === 'navigate'
    ? (simMode ? route?.path?.[simIndex]?.nodeId : route?.path?.[tracking.currentSegment]?.nodeId)
    : null;

  const remainingDist = mode === 'navigate'
    ? (simMode
        ? Math.round(route.totalDistance * (1 - simIndex / Math.max(route.path.length - 1, 1)))
        : (tracking.remainingDist ?? route?.totalDistance))
    : route?.totalDistance;

  const remainingMin = remainingDist != null ? Math.max(1, Math.ceil(remainingDist / 80)) : null;

  return (
    <HomeLayout
      mode={mode} destination={destination} origin={origin} route={route}
      directions={directions} routeError={routeError} accessible={accessible}
      showInstructions={showInstructions} nav={nav} tracking={tracking}
      gpsLoc={gpsLoc} gpsError={gpsError} gpsLoading={gpsLoading}
      currentNodeId={currentNodeId} remainingDist={remainingDist} remainingMin={remainingMin}
      simMode={simMode} recenterTrigger={recenterTrigger}
      allLocations={allLocations}
      onDestSelect={handleDestSelect} onOriginSelect={handleOriginSelect}
      onUseGPS={handleUseGPS} onStartNav={startNavigation} onStartSim={startSimulation}
      onExitNav={exitNavigation} onClearAll={clearAll} onToggleAccessible={toggleAccessible}
      onToggleInstructions={() => setShowInstructions(s => !s)}
      onRecenter={() => setRecenterTrigger(t => t + 1)}
      navigate={navigate}
    />
  );
}

function HomeLayout(props) {
  const {
    mode, destination, origin, route, directions, routeError, accessible,
    showInstructions, nav, tracking, gpsLoc, gpsError, gpsLoading,
    currentNodeId, remainingDist, remainingMin, simMode, recenterTrigger,
    allLocations, onDestSelect, onOriginSelect, onUseGPS, onStartNav, onStartSim,
    onExitNav, onClearAll, onToggleAccessible, onToggleInstructions, onRecenter, navigate,
  } = props;

  const isNavigating = mode === 'navigate';
  const hasRoute = !!route;

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-gray-100">
      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex flex-col w-80 lg:w-96 bg-white border-r border-gray-100 z-10 shrink-0 shadow-sm overflow-hidden">
        <DesktopSidebar {...props} isNavigating={isNavigating} hasRoute={hasRoute} />
      </aside>

      {/* ── Map ── */}
      <div className="flex-1 relative">
        <MapView
          routePath={route?.path}
          origin={origin}
          destination={destination}
          currentNodeId={currentNodeId}
          userPos={gpsLoc}
          recenterTrigger={recenterTrigger}
        />

        {/* Floating buttons (desktop) */}
        <div className="hidden md:flex absolute bottom-8 right-4 z-20 flex-col gap-2">
          <button onClick={onRecenter} title="Re-center" className="w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center hover:bg-gray-50 border border-gray-200 transition-colors">
            <LocateFixed size={18} className={gpsLoading ? 'text-blue-600 animate-pulse' : 'text-gray-600'} />
          </button>
          {hasRoute && (
            <button onClick={onToggleInstructions} title="Route instructions" className={`w-10 h-10 rounded-xl shadow-lg flex items-center justify-center border transition-colors ${showInstructions ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              <List size={18} />
            </button>
          )}
        </div>

        {/* Desktop instructions panel */}
        {showInstructions && hasRoute && (
          <div className="hidden md:flex absolute top-4 right-16 z-30 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 flex-col overflow-hidden" style={{ maxHeight: 'calc(100vh - 2rem)' }}>
            <RouteInstructions directions={directions} stepIndex={nav.stepIndex} isNavigating={isNavigating} onClose={onToggleInstructions} />
          </div>
        )}

        {/* Off-route banner */}
        {isNavigating && tracking.isOffRoute && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-orange-500 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-lg flex items-center gap-2">
            <RefreshCw size={14} /> You are off route – recalculating…
          </div>
        )}

        {/* Mobile overlay */}
        <MobileOverlay {...props} isNavigating={isNavigating} hasRoute={hasRoute} />
      </div>
    </div>
  );
}

function DesktopSidebar(props) {
  const {
    mode, destination, origin, route, directions, routeError, accessible,
    showInstructions, nav, gpsError, gpsLoading, remainingDist, remainingMin,
    simMode, isNavigating, hasRoute, allLocations,
    onDestSelect, onOriginSelect, onUseGPS, onStartNav, onStartSim,
    onExitNav, onClearAll, onToggleAccessible, navigate,
  } = props;

  return (
    <div className="flex flex-col h-full">
      {/* Logo header */}
      <div className="px-5 py-4 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm shrink-0">
            <Navigation size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 leading-tight text-sm">AccessPath</p>
            <p className="text-xs text-gray-400 leading-tight truncate">Sri Eshwar College of Engineering</p>
          </div>
          <button onClick={() => navigate('/admin')} className="text-xs text-gray-400 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors shrink-0">Admin</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
        {/* Destination */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Destination</p>
          <DestinationDropdown value={destination} onSelect={onDestSelect} />
        </div>

        {/* Origin */}
        {(mode === 'selectOrigin' || hasRoute) && (
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Starting Point</p>
            <SearchBar
              placeholder="Search starting point…"
              value={origin?.name || ''}
              onSelect={onOriginSelect}
              onChange={q => { if (!q) {} }}
            />
            <button onClick={onUseGPS} className="mt-2 w-full flex items-center gap-2 text-xs text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2.5 rounded-xl transition-colors font-medium">
              <LocateFixed size={13} />
              {gpsLoading ? 'Getting location…' : 'Use my current location'}
            </button>
            {gpsError && <ErrorBanner msg={gpsError} />}
          </div>
        )}

        {/* Accessible toggle */}
        {(mode === 'selectOrigin' || hasRoute) && !isNavigating && (
          <AccessibleToggle value={accessible} onToggle={onToggleAccessible} />
        )}

        {routeError && <ErrorBanner msg={routeError} />}

        {/* Route summary */}
        {hasRoute && !isNavigating && (
          <RouteSummary route={route} origin={origin} destination={destination} onClear={onClearAll} />
        )}

        {/* Navigation controls */}
        {hasRoute && !isNavigating && (
          <div className="flex flex-col gap-2">
            <button onClick={onStartNav} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-3 rounded-xl transition-colors shadow-sm">
              <Navigation size={16} /> Start Navigation (GPS)
            </button>
            <button onClick={onStartSim} className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-xl transition-colors">
              <Play size={14} /> Demo Simulation
            </button>
          </div>
        )}

        {/* Active navigation */}
        {isNavigating && (
          <ActiveNavPanel nav={nav} remainingDist={remainingDist} remainingMin={remainingMin} simMode={simMode} onExit={onExitNav} />
        )}

        {/* Popular locations */}
        {mode === 'browse' && (
          <PopularList allLocations={allLocations} onSelect={onDestSelect} />
        )}
      </div>
    </div>
  );
}

function MobileOverlay(props) {
  const {
    mode, destination, origin, route, directions, routeError, accessible,
    showInstructions, nav, gpsError, gpsLoading, remainingDist, remainingMin,
    simMode, isNavigating, hasRoute, allLocations,
    onDestSelect, onOriginSelect, onUseGPS, onStartNav, onStartSim,
    onExitNav, onClearAll, onToggleAccessible, onToggleInstructions, onRecenter, navigate,
  } = props;

  return (
    <div className="md:hidden">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-30 p-3 flex items-center gap-2">
        {mode !== 'browse' ? (
          <button onClick={onClearAll} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center shrink-0 border border-gray-100">
            <ArrowLeft size={18} className="text-gray-700" />
          </button>
        ) : (
          <div className="w-10 h-10 bg-blue-600 rounded-xl shadow-md flex items-center justify-center shrink-0">
            <Navigation size={16} className="text-white" />
          </div>
        )}

        {/* Navigation status bar during active nav */}
        {isNavigating && directions[nav.stepIndex] ? (
          <div className="flex-1 bg-blue-600 rounded-xl shadow-md px-3 py-2 flex items-center gap-2">
            <span className="text-lg leading-none">{getStepEmoji(directions[nav.stepIndex]?.type)}</span>
            <p className="text-white text-xs font-semibold flex-1 truncate">{directions[nav.stepIndex]?.text}</p>
          </div>
        ) : (
          <div className="flex-1">
            <DestinationDropdown value={destination} onSelect={onDestSelect} />
          </div>
        )}

        <button onClick={() => navigate('/admin')} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center shrink-0 border border-gray-100">
          <span className="text-xs font-bold text-gray-500">⚙</span>
        </button>
      </div>

      {/* Floating action buttons */}
      <div className="absolute right-4 z-30 flex flex-col gap-2" style={{ bottom: 'calc(44vh + 12px)' }}>
        <button onClick={onRecenter} className="w-11 h-11 bg-white rounded-xl shadow-lg flex items-center justify-center border border-gray-200">
          <LocateFixed size={18} className={gpsLoading ? 'text-blue-600 animate-pulse' : 'text-gray-600'} />
        </button>
        {hasRoute && (
          <button onClick={onToggleInstructions} className={`w-11 h-11 rounded-xl shadow-lg flex items-center justify-center border transition-colors ${showInstructions ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-200 text-gray-600'}`}>
            <List size={18} />
          </button>
        )}
      </div>

      {/* Bottom sheet */}
      <div className="absolute bottom-0 left-0 right-0 z-30 bg-white rounded-t-2xl shadow-2xl overflow-hidden" style={{ maxHeight: '44vh' }}>
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mt-2.5 mb-1 shrink-0" />

        {showInstructions && hasRoute ? (
          <div className="overflow-y-auto" style={{ maxHeight: 'calc(44vh - 20px)' }}>
            <RouteInstructions directions={directions} stepIndex={nav.stepIndex} isNavigating={isNavigating} onClose={onToggleInstructions} />
          </div>
        ) : (
          <div className="overflow-y-auto px-4 pb-5 pt-1 flex flex-col gap-3" style={{ maxHeight: 'calc(44vh - 20px)' }}>
            {/* Origin selector */}
            {(mode === 'selectOrigin' || hasRoute) && !isNavigating && (
              <>
                <SearchBar placeholder="Search starting point…" value={origin?.name || ''} onSelect={onOriginSelect} onChange={() => {}} />
                <button onClick={onUseGPS} className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 px-4 py-2.5 rounded-xl font-medium">
                  <LocateFixed size={15} /> {gpsLoading ? 'Getting location…' : 'Use my current location'}
                </button>
              </>
            )}

            {gpsError && <ErrorBanner msg={gpsError} />}
            {routeError && <ErrorBanner msg={routeError} />}

            {(mode === 'selectOrigin' || hasRoute) && !isNavigating && (
              <AccessibleToggle value={accessible} onToggle={onToggleAccessible} />
            )}

            {hasRoute && !isNavigating && (
              <>
                <RouteSummary route={route} origin={origin} destination={destination} onClear={onClearAll} />
                <div className="flex gap-2">
                  <button onClick={onStartNav} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-3 rounded-xl transition-colors">
                    <Navigation size={15} /> Navigate
                  </button>
                  <button onClick={onStartSim} className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-700 text-sm font-medium py-3 rounded-xl transition-colors">
                    <Play size={14} /> Demo
                  </button>
                </div>
              </>
            )}

            {isNavigating && (
              <ActiveNavPanel nav={nav} remainingDist={remainingDist} remainingMin={remainingMin} simMode={simMode} onExit={onExitNav} />
            )}

            {mode === 'browse' && (
              <PopularList allLocations={allLocations} onSelect={onDestSelect} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Shared sub-components ────────────────────────────────────────────────────

function getStepEmoji(type) {
  const m = { start: '🟢', walk: '🚶', turn: '↩️', stairs: '🪜', elevator: '🛗', enter: '🚪', arrive: '📍' };
  return m[type] || '🚶';
}

function ErrorBanner({ msg }) {
  return (
    <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">
      <AlertCircle size={13} className="text-red-500 mt-0.5 shrink-0" />
      <p className="text-xs text-red-600">{msg}</p>
    </div>
  );
}

function AccessibleToggle({ value, onToggle }) {
  return (
    <button onClick={onToggle} className="flex items-center gap-2.5 w-full text-left">
      <div className={`w-10 h-5 rounded-full transition-colors relative shrink-0 ${value ? 'bg-blue-600' : 'bg-gray-300'}`}>
        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${value ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </div>
      <span className="text-xs text-gray-600">Accessible route (avoid stairs)</span>
    </button>
  );
}

function RouteSummary({ route, origin, destination, onClear }) {
  return (
    <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Route</p>
        <button onClick={onClear} className="text-xs text-gray-400 hover:text-red-500 transition-colors">Clear</button>
      </div>
      <div className="flex items-center gap-2 text-xs text-gray-600 mb-3">
        <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
        <span className="truncate">{origin?.name}</span>
        <span className="text-gray-300 shrink-0">→</span>
        <div className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
        <span className="truncate">{destination?.name}</span>
      </div>
      <div className="flex gap-2">
        <div className="flex-1 bg-white rounded-xl px-3 py-2 flex items-center gap-2 border border-gray-100">
          <Footprints size={14} className="text-blue-500" />
          <div>
            <p className="text-xs text-gray-400">Distance</p>
            <p className="text-sm font-bold text-gray-800">{route.totalDistance}m</p>
          </div>
        </div>
        <div className="flex-1 bg-white rounded-xl px-3 py-2 flex items-center gap-2 border border-gray-100">
          <Clock size={14} className="text-green-500" />
          <div>
            <p className="text-xs text-gray-400">Est. Time</p>
            <p className="text-sm font-bold text-gray-800">{route.estimatedMinutes} min</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActiveNavPanel({ nav, remainingDist, remainingMin, simMode, onExit }) {
  if (nav.finished) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
        <div className="text-3xl mb-2">🎉</div>
        <p className="font-bold text-green-800">You've Arrived!</p>
        <p className="text-xs text-green-600 mt-1 mb-3">You have reached your destination.</p>
        <button onClick={onExit} className="w-full bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">Done</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {simMode && (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          <span className="text-xs text-amber-700 font-medium">🎬 Demo simulation mode</span>
        </div>
      )}
      <div className="flex gap-2">
        <div className="flex-1 bg-blue-50 rounded-xl px-3 py-2 flex items-center gap-2">
          <Footprints size={14} className="text-blue-500" />
          <div>
            <p className="text-xs text-blue-400">Remaining</p>
            <p className="text-sm font-bold text-blue-700">{remainingDist ?? '—'}m</p>
          </div>
        </div>
        <div className="flex-1 bg-green-50 rounded-xl px-3 py-2 flex items-center gap-2">
          <Clock size={14} className="text-green-500" />
          <div>
            <p className="text-xs text-green-400">ETA</p>
            <p className="text-sm font-bold text-green-700">{remainingMin ?? '—'} min</p>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${nav.progress}%` }} />
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => nav.running ? nav.pause() : nav.resume()} className={`flex-1 flex items-center justify-center gap-2 text-sm font-semibold py-2.5 rounded-xl transition-colors ${nav.running ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
          {nav.running ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Resume</>}
        </button>
        <button onClick={nav.nextStep} className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-colors" title="Next step">
          <SkipForward size={16} className="text-gray-600" />
        </button>
        <button onClick={() => nav.setVoiceEnabled(v => !v)} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${nav.voiceEnabled ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`} title="Toggle voice">
          {nav.voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <button onClick={onExit} className="w-10 h-10 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl flex items-center justify-center transition-colors" title="Exit">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

function PopularList({ allLocations, onSelect }) {
  const POPULAR = ['Main Entrance', 'Central Library', 'Cybersecurity Laboratory', 'Amenity Centre', 'Administrative Block'];
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Popular Locations</p>
      <div className="flex flex-wrap gap-2">
        {POPULAR.map(name => {
          const loc = allLocations.find(l => l.name === name);
          return loc ? (
            <button key={name} onClick={() => onSelect(loc)} className="text-xs bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5 text-gray-700 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-colors">
              {name}
            </button>
          ) : null;
        })}
      </div>
    </div>
  );
}
