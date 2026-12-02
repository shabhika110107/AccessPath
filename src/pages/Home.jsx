import { useState, useRef, useEffect } from 'react';
import {
  Navigation, LocateFixed, AlertCircle, ArrowLeft, List, Play, Pause,
  SkipForward, SkipBack, X, Volume2, VolumeX, RefreshCw, Clock, Footprints,
  ArrowRight, ArrowUp, CornerUpRight, MoveUp, Layers,
  ChevronUp, ChevronDown, MapPin, CheckCircle2, RotateCcw,
} from 'lucide-react';
import DestinationDropdown from '../components/DestinationDropdown.jsx';
import LocationCard from '../components/LocationCard.jsx';
import CampusTourViewer from '../components/CampusTourViewer.jsx';
import CampusTourMain from '../components/CampusTourMain.jsx';
import { getSceneForDestination, findVerifiedSceneForPosition, calculateVerifiedSceneRoute } from '../services/campusSceneService.js';
import SearchBar from '../components/SearchBar.jsx';
import { dijkstra } from '../algorithms/dijkstra.js';
import { generateDirections } from '../algorithms/directions.js';
import { useGeolocation } from '../hooks/useGeolocation.js';
import { useNavigation } from '../hooks/useNavigation.js';
import { useRouteTracking } from '../hooks/useRouteTracking.js';
import { useVoiceNavigation } from '../hooks/useVoiceNavigation.js';
import { useFloorNavigation } from '../hooks/useFloorNavigation.js';
import { checkCampusBoundary } from '../hooks/useCampusBoundary.js';
import { getAllLocations } from '../data/campusData.js';
import { nodes } from '../data/graphData.js';

const STEP_ICON = {
  start:    { Icon: MapPin,        color: '#16a34a' },
  walk:     { Icon: ArrowUp,       color: '#2563eb' },
  turn:     { Icon: CornerUpRight, color: '#7c3aed' },
  stairs:   { Icon: Layers,        color: '#f59e0b' },
  elevator: { Icon: MoveUp,        color: '#6366f1' },
  enter:    { Icon: ArrowRight,    color: '#0891b2' },
  arrive:   { Icon: CheckCircle2,  color: '#16a34a' },
};

function getStepEmoji(type) {
  return { start:'🟢', walk:'🚶', turn:'↩️', stairs:'🪜', elevator:'🛗', enter:'🚪', arrive:'📍' }[type] || '🚶';
}

function findNodeId(loc) {
  if (!loc) return null;
  if (nodes[loc.nodeId]) return loc.nodeId;
  if (nodes[loc.id]) return loc.id;
  if (nodes[loc.buildingId]) return loc.buildingId;
  return null;
}

function findNearestNode(lat, lng) {
  let best = null, bestDist = Infinity;
  Object.values(nodes).forEach(n => {
    if (!n.lat || !n.lng) return;
    const d = Math.hypot(n.lat - lat, n.lng - lng);
    if (d < bestDist) { bestDist = d; best = n.id; }
  });
  return best;
}

export default function Home() {
  const {
    location: gpsLoc, accuracy: gpsAccuracy, error: gpsError, loading: gpsLoading,
    permissionStatus, lastUpdate, isTracking, getLocation, stopWatch: stopGpsWatch,
    gpsState, gpsStateLabel, heading, speed,
  } = useGeolocation();
  const voice = useVoiceNavigation();

  const [mode, setMode] = useState('browse');
  const [destination, setDestination] = useState(null);
  const [origin, setOrigin] = useState(null);
  const [route, setRoute] = useState(null);
  const [directions, setDirections] = useState([]);
  const [routeError, setRouteError] = useState('');
  const [accessible, setAccessible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [recenterTrigger, setRecenterTrigger] = useState(0);
  const [simMode, setSimMode] = useState(false);
  const [simIndex, setSimIndex] = useState(0);
  const [outsideCampus, setOutsideCampus] = useState(false);
  const [campusStatus, setCampusStatus] = useState(null); // null | 'inside' | 'outside' | 'uncertain'
  const [showGpsPanel, setShowGpsPanel] = useState(false);
  const [tourDestination, setTourDestination] = useState(null);
  const [currentScene, setCurrentScene] = useState(null);
  const [sceneRoute, setSceneRoute] = useState([]);
  const simRef = useRef(null);
  const prevStepRef = useRef(-1);

  const nav = useNavigation(directions);
  const allLocations = getAllLocations();
  const floorNav = useFloorNavigation(route?.path);

  const tracking = useRouteTracking({
    routePath: route?.path,
    destination,
    active: mode === 'navigate' && !simMode,
    onOffRoute: ({ lat, lng }) => {
      voice.announce('offroute');
      const nearest = findNearestNode(lat, lng);
      if (nearest && destination) {
        const nearestLoc = allLocations.find(l => findNodeId(l) === nearest);
        if (nearestLoc) calcRoute(nearestLoc, destination);
      }
    },
    onWrongDirection: () => {
      voice.announce('wrong_dir');
    },
    onArrival: () => {
      voice.announce('arrive', { dest: destination?.name });
      nav.markArrived();
    },
  });

  // GPS mode: sync segment → nav step
  const prevSegRef = useRef(-1);
  useEffect(() => {
    if (mode === 'navigate' && !simMode && tracking.currentSegment !== prevSegRef.current) {
      prevSegRef.current = tracking.currentSegment;
      const step = Math.min(tracking.currentSegment, directions.length - 1);
      nav.goToStep(step);
      const nodeId = route?.path?.[tracking.currentSegment]?.nodeId;
      if (nodeId) floorNav.updateFromNode(nodeId);
      announceStep(directions[step]);
    }
  }, [mode, simMode, tracking.currentSegment]); // eslint-disable-line

  // Demo mode: when simIndex changes, update nav step + floor + voice
  useEffect(() => {
    if (!simMode || mode !== 'navigate') return;
    if (simIndex === prevStepRef.current) return;
    prevStepRef.current = simIndex;
    const step = Math.min(simIndex, directions.length - 1);
    nav.goToStep(step);
    const nodeId = route?.path?.[simIndex]?.nodeId;
    if (nodeId) floorNav.updateFromNode(nodeId);
    announceStep(directions[step]);
    // Arrival only at final waypoint
    if (simIndex >= (route?.path?.length ?? 0) - 1) {
      nav.markArrived();
      voice.announce('arrive', { dest: destination?.name });
    }
  }, [simIndex, simMode, mode]); // eslint-disable-line

  function announceStep(step) {
    if (!step) return;
    if (step.type === 'turn') voice.announce(step.text.toLowerCase().includes('right') ? 'turn_right' : 'turn_left', { dist: step.distance });
    else if (step.type === 'stairs') voice.announce('stairs_up', { floor: step.floor });
    else if (step.type === 'elevator') voice.announce('elevator', { floor: step.floor });
    else if (step.type === 'walk') voice.announce('straight', { dist: step.distance });
    else if (step.type === 'arrive') voice.announce('arrive', { dest: destination?.name });
  }

  function calcRoute(orig, dest, acc) {
    if (!dest?.locationVerified || dest.latitude == null || dest.longitude == null) {
      setRouteError('Location mapping pending verification.');
      setRoute(null);
      setDirections([]);
      return;
    }
    const startId = findNodeId(orig);
    const endId = findNodeId(dest);
    if (!startId || !endId) { setRouteError('Could not find navigation nodes for these locations.'); return; }
    if (startId === endId) { setRouteError('Start and destination are the same location.'); return; }
    const result = dijkstra(startId, endId, acc ?? accessible);
    if (!result) { setRouteError('No route found. Try disabling accessible-only mode.'); return; }
    setRouteError('');
    setRoute(result);
    const visualRoute = calculateVerifiedSceneRoute(
      getSceneForDestination(orig)?.id,
      getSceneForDestination(dest)?.id
    );
    setSceneRoute(visualRoute || []);
    const dirs = generateDirections(result.path);
    setDirections(dirs);
    setMode('route');
    nav.reset();
    tracking.reset();
    setSimIndex(0);
    prevStepRef.current = -1;
  }

  function handleDestSelect(loc) {
    if (!loc) { setDestination(null); return; }
    setDestination(loc);
    setCurrentScene(getSceneForDestination(loc));
    setMode('selectOrigin');
  }

  function handleDestinationFindRoute(loc) {
    setDestination(loc);
    setMode('selectOrigin');
  }

  function handleOriginSelect(loc) {
    if (!loc) return;
    setOrigin(loc);
    if (destination) calcRoute(loc, destination);
  }

  // React to GPS location updates (fixes the async race condition)
  const gpsLocRef = useRef(null);
  useEffect(() => {
    if (!gpsLoc) return;
    const prev = gpsLocRef.current;
    if (prev && prev.lat === gpsLoc.lat && prev.lng === gpsLoc.lng) return;
    gpsLocRef.current = gpsLoc;

    // Pass accuracy so boundary check can apply uncertainty logic
    const check = checkCampusBoundary(gpsLoc.lat, gpsLoc.lng, gpsAccuracy || 0);
    setCampusStatus(check.status);
    setOutsideCampus(check.outside === true);
    const verifiedScene = findVerifiedSceneForPosition(gpsLoc.lat, gpsLoc.lng);
    if (verifiedScene?.scene) setCurrentScene(verifiedScene.scene);

    // Only auto-set origin if user clicked "Use my location" and we are confidently inside
    if (mode === 'selectOrigin' && !origin && check.inside) {
      const nearest = findNearestNode(gpsLoc.lat, gpsLoc.lng);
      const nearestLoc = allLocations.find(l => findNodeId(l) === nearest);
      if (nearestLoc) handleOriginSelect(nearestLoc);
    }
  }, [gpsLoc, gpsAccuracy]); // eslint-disable-line

  function handleUseGPS() {
    getLocation(); // starts watchPosition; gpsLoc updates via useEffect above
  }

  function startNavigation() {
    // enableVoice() must be called from a user gesture to unlock browser audio
    voice.enableVoice();
    setSimMode(false);
    setMode('navigate');
    nav.start();
    setSimIndex(0);
    prevStepRef.current = -1;
    voice.announce('start', { dest: destination?.name });
  }

  function startDemo() {
    voice.enableVoice();
    clearInterval(simRef.current);
    setSimMode(true);
    setMode('navigate');
    setSimIndex(0);
    prevStepRef.current = -1;
    nav.start();
    voice.announce('start', { dest: destination?.name });
  }

  // Demo: manual next step
  function demoNext() {
    if (!route?.path) return;
    setSimIndex(prev => {
      const next = Math.min(prev + 1, route.path.length - 1);
      return next;
    });
  }

  // Demo: manual prev step
  function demoPrev() {
    setSimIndex(prev => Math.max(0, prev - 1));
    nav.prevStep();
  }

  // Demo: restart
  function demoRestart() {
    clearInterval(simRef.current);
    setSimIndex(0);
    prevStepRef.current = -1;
    nav.restart();
    voice.announce('start', { dest: destination?.name });
  }

  function exitNavigation() {
    clearInterval(simRef.current);
    stopGpsWatch();
    setSimMode(false);
    setMode('route');
    nav.reset();
    tracking.reset();
    setSimIndex(0);
    prevStepRef.current = -1;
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
    setOutsideCampus(false);
    nav.reset();
    tracking.reset();
    setSimIndex(0);
    prevStepRef.current = -1;
    setShowInstructions(false);
  }

  function toggleAccessible() {
    const next = !accessible;
    setAccessible(next);
    if (origin && destination) calcRoute(origin, destination, next);
  }

  const isNavigating = mode === 'navigate';
  const hasRoute = !!route;

  // currentNodeId drives the demo marker; real GPS uses tracking.userPos
  const currentNodeId = isNavigating
    ? (simMode
        ? route?.path?.[simIndex]?.nodeId
        : route?.path?.[tracking.currentSegment]?.nodeId)
    : null;

  // Real GPS position: prefer tracking.userPos (active nav) else gpsLoc (idle)
  const realUserPos = isNavigating && !simMode ? tracking.userPos : gpsLoc;

  const remainingDist = isNavigating
    ? (simMode
        ? Math.round(route.totalDistance * (1 - simIndex / Math.max(route.path.length - 1, 1)))
        : (tracking.remainingDist ?? route?.totalDistance))
    : route?.totalDistance;

  const remainingMin = remainingDist != null ? Math.max(1, Math.ceil(remainingDist / 80)) : null;
  const currentStep = directions[nav.stepIndex];

  const sharedProps = {
    mode, destination, origin, route, directions, routeError, accessible,
    nav, gpsError, gpsLoading, remainingDist, remainingMin, simMode,
    isNavigating, hasRoute, allLocations, floorNav, voice,
    outsideCampus, tracking, showInstructions, currentStep,
    gpsAccuracy, permissionStatus, lastUpdate, isTracking, realUserPos,
    gpsState, gpsStateLabel, heading, speed,
    campusStatus,
    showGpsPanel, onToggleGpsPanel: () => setShowGpsPanel(s => !s),
    onDismissCampusStatus: () => setCampusStatus(null),
    onDestSelect: handleDestSelect, onOriginSelect: handleOriginSelect,
    onFindRoute: handleDestinationFindRoute,
    onUseGPS: handleUseGPS, onStartNav: startNavigation, onStartDemo: startDemo,
    onDemoNext: demoNext, onDemoPrev: demoPrev, onDemoRestart: demoRestart,
    onExitNav: exitNavigation, onClearAll: clearAll, onToggleAccessible: toggleAccessible,
    onToggleInstructions: () => setShowInstructions(s => !s),
    onViewTour: setTourDestination,
    currentScene, sceneRoute,
  };

  return (
    <div className="h-screen w-screen overflow-hidden relative" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <CampusTourMain
        destination={destination}
        currentScene={currentScene}
        gpsLoc={realUserPos}
        gpsAccuracy={gpsAccuracy}
        isNavigating={isNavigating}
        currentStep={currentStep}
        routeError={routeError}
        nextScene={sceneRoute?.[1] || sceneRoute?.[0] || null}
        voice={voice}
        onToggleInstructions={() => setShowInstructions(s => !s)}
        onUseGPS={handleUseGPS}
      >
        <div className="hidden md:block w-full max-w-md">
          <DestinationDropdown value={destination} onSelect={handleDestSelect} />
        </div>
      </CampusTourMain>

      {destination && (
        <div className="hidden md:block absolute left-4 top-32 z-[24] w-80">
          <LocationCard
            location={destination}
            onFindRoute={handleDestinationFindRoute}
            onViewTour={setTourDestination}
            onClose={clearAll}
          />
          {(mode === 'selectOrigin' || hasRoute) && !isNavigating && (
            <div className="mt-2 rounded-2xl bg-white/95 p-3 shadow-xl backdrop-blur">
              <SearchBar placeholder="Search starting point…" value={origin?.name || ''} onSelect={handleOriginSelect} onChange={() => {}} />
              <button onClick={handleUseGPS}
                className="mt-2 w-full flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-xs font-semibold text-blue-700">
                <LocateFixed size={13} /> {gpsLoading ? 'Getting location…' : 'Use my current location'}
              </button>
              {routeError && <ErrBanner msg={routeError} />}
              {hasRoute && (
                <button onClick={startNavigation}
                  className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white">
                  <Navigation size={15} /> Start Navigation
                </button>
              )}
            </div>
          )}

          {showInstructions && hasRoute && (
            <div className="hidden md:block absolute bottom-4 right-4 z-[25] w-96 max-h-[60vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <DirectionsPanel directions={directions} stepIndex={nav.stepIndex} isNavigating={isNavigating} onClose={() => setShowInstructions(false)} />
            </div>
          )}
          {isNavigating && (
            <div className="mt-2 rounded-2xl bg-white/95 p-3 shadow-xl backdrop-blur">
              <NavControls
                nav={nav} remainingDist={remainingDist} remainingMin={remainingMin}
                simMode={simMode} voice={voice} route={route}
                onDemoNext={demoNext} onDemoPrev={demoPrev} onDemoRestart={demoRestart}
                onExit={exitNavigation}
              />
            </div>
          )}
        </div>
      )}

        {/* Wrong-direction banner */}
        {isNavigating && tracking.isWrongDirection && !simMode && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-4 py-2.5 rounded-2xl text-white text-sm font-semibold shadow-xl"
            style={{ background: 'linear-gradient(135deg,#dc2626,#b91c1c)' }}>
            ↩ Wrong direction – turn around
          </div>
        )}

        {/* Off-route banner */}
        {isNavigating && tracking.isOffRoute && !tracking.isWrongDirection && !simMode && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-4 py-2.5 rounded-2xl text-white text-sm font-semibold shadow-xl"
            style={{ background: 'linear-gradient(135deg,#f97316,#ea580c)' }}>
            <RefreshCw size={14} className="animate-spin" /> Off route – recalculating…
          </div>
        )}

        {/* Campus status banner */}
        {campusStatus === 'outside' && (
          <div className="absolute top-16 left-4 right-4 z-30 rounded-2xl p-4 shadow-xl"
            style={{ background: 'linear-gradient(135deg,#fef3c7,#fde68a)', border: '1px solid #f59e0b' }}>
            <p className="font-bold text-amber-900 text-sm mb-1">📍 You are outside Sri Eshwar College</p>
            <p className="text-xs text-amber-800">Please enter the campus to start indoor navigation.</p>
            <button onClick={onDismissCampusStatus} className="mt-2 text-xs text-amber-700 underline">Dismiss</button>
          </div>
        )}
        {campusStatus === 'uncertain' && (
          <div className="absolute top-16 left-4 right-4 z-30 rounded-2xl p-4 shadow-xl"
            style={{ background: 'linear-gradient(135deg,#eff6ff,#dbeafe)', border: '1px solid #93c5fd' }}>
            <p className="font-bold text-blue-900 text-sm mb-1">📡 Location accuracy is low</p>
            <p className="text-xs text-blue-800">GPS accuracy: {gpsAccuracy ? `±${gpsAccuracy} m` : 'unknown'}. Move to an open area for a better signal.</p>
            <button onClick={onDismissCampusStatus} className="mt-2 text-xs text-blue-700 underline">Dismiss</button>
          </div>
        )}

        {/* Mobile overlay */}
        <MobileOverlay
          {...sharedProps}
          onRecenter={() => setRecenterTrigger(t => t + 1)}
        />
        {tourDestination && (
          <CampusTourViewer destination={tourDestination} onClose={() => setTourDestination(null)} />
        )}
    </div>
  );
}

// ── MapFab ────────────────────────────────────────────────────────────────────
function MapFab({ onClick, title, active, children }) {
  return (
    <button onClick={onClick} title={title}
      className="w-11 h-11 rounded-2xl flex items-center justify-center transition-all shadow-lg"
      style={{
        background: active ? '#2563eb' : 'white',
        color: active ? 'white' : '#374151',
        border: active ? '1px solid #2563eb' : '1px solid #e5e7eb',
        boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
      }}>
      {children}
    </button>
  );
}

// ── DesktopSidebar ────────────────────────────────────────────────────────────
function DesktopSidebar(props) {
  const {
    mode, destination, origin, route, directions, routeError, accessible,
    nav, gpsError, gpsLoading, remainingDist, remainingMin, simMode,
    isNavigating, hasRoute, allLocations, floorNav, voice, outsideCampus,
    showInstructions, gpsAccuracy, permissionStatus, lastUpdate, isTracking,
    realUserPos, showGpsPanel, onToggleGpsPanel, campusStatus, onDismissCampusStatus,
    gpsState, gpsStateLabel, heading, speed,
    onDestSelect, onOriginSelect, onUseGPS, onStartNav,
    onStartDemo, onDemoNext, onDemoPrev, onDemoRestart, onExitNav, onClearAll,
    onToggleAccessible, onToggleInstructions,
    onViewTour, onFindRoute,
  } = props;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 shrink-0" style={{ borderBottom: '1px solid #e8edf5' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
            style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
            <Navigation size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 text-sm leading-tight">AccessPath</p>
            <p className="text-xs leading-tight truncate" style={{ color: '#6b7280' }}>Sri Eshwar College of Engineering</p>
          </div>
          {mode !== 'browse' && (
            <button onClick={onClearAll} className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: '#f1f5f9' }}>
              <ArrowLeft size={15} style={{ color: '#374151' }} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
        {/* Destination */}
        <div>
          <Label>Where do you want to go?</Label>
          <DestinationDropdown value={destination} onSelect={onDestSelect} />
        </div>

        {destination && (
          <LocationCard
            location={destination}
            onFindRoute={onFindRoute}
            onViewTour={onViewTour}
            onClose={onClearAll}
          />
        )}

        {/* Origin */}
        {(mode === 'selectOrigin' || hasRoute) && !isNavigating && (
          <div>
            <Label>Starting from</Label>
            <SearchBar placeholder="Search starting point…" value={origin?.name || ''} onSelect={onOriginSelect} onChange={() => {}} />
            <button onClick={onUseGPS}
              className="mt-2 w-full flex items-center gap-2 text-xs font-semibold px-3 py-2.5 rounded-xl transition-all"
              style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
              <LocateFixed size={13} />
              {gpsLoading ? 'Getting location…' : 'Use my current location'}
            </button>
            {gpsError && <ErrBanner msg={gpsError} />}
            {outsideCampus && <ErrBanner msg="You are outside the campus." warn />}
          </div>
        )}

        {(mode === 'selectOrigin' || hasRoute) && !isNavigating && (
          <AccessToggle value={accessible} onToggle={onToggleAccessible} />
        )}

        {routeError && <ErrBanner msg={routeError} />}

        {hasRoute && !isNavigating && (
          <RouteSummaryCard route={route} origin={origin} destination={destination} onClear={onClearAll} />
        )}

        {/* Start buttons */}
        {hasRoute && !isNavigating && (
          <div className="flex flex-col gap-2">
            <button onClick={onStartNav}
              className="w-full flex items-center justify-center gap-2 text-white text-sm font-bold py-3.5 rounded-2xl shadow-md"
              style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
              <Navigation size={16} /> Start Navigation (GPS)
            </button>
            <button onClick={onStartDemo}
              className="w-full flex items-center justify-center gap-2 text-sm font-semibold py-2.5 rounded-2xl"
              style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' }}>
              <Play size={14} /> Demo Mode (Step-by-Step)
            </button>
          </div>
        )}

        {/* Active navigation controls */}
        {isNavigating && (
          <NavControls
            nav={nav} remainingDist={remainingDist} remainingMin={remainingMin}
            simMode={simMode} voice={voice} route={route}
            onDemoNext={onDemoNext} onDemoPrev={onDemoPrev} onDemoRestart={onDemoRestart}
            onExit={onExitNav}
          />
        )}

        {/* Floor selector */}
        {hasRoute && floorNav.routeFloors.length > 1 && (
          <FloorSelector floors={floorNav.routeFloors} active={floorNav.activeFloor} onSelect={floorNav.goToFloor} />
        )}

        {/* Route instructions toggle – only one place */}
        {hasRoute && (
          <div>
            <button onClick={onToggleInstructions}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all"
              style={{ background: showInstructions ? '#eff6ff' : '#f8faff', border: '1px solid #e0e8ff' }}>
              <div className="flex items-center gap-2">
                <List size={14} style={{ color: '#2563eb' }} />
                <span className="text-xs font-semibold" style={{ color: '#2563eb' }}>Route Instructions</span>
                <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: '#dbeafe', color: '#1d4ed8' }}>{directions.length}</span>
              </div>
              {showInstructions ? <ChevronUp size={14} style={{ color: '#6b7280' }} /> : <ChevronDown size={14} style={{ color: '#6b7280' }} />}
            </button>
            {showInstructions && (
              <div className="mt-2 rounded-2xl overflow-hidden" style={{ border: '1px solid #e0e8ff' }}>
                <DirectionsPanel directions={directions} stepIndex={nav.stepIndex} isNavigating={isNavigating} />
              </div>
            )}
          </div>
        )}

        {mode === 'browse' && <PopularList allLocations={allLocations} onSelect={onDestSelect} />}

        {/* GPS Status Panel */}
        <div>
          <button onClick={onToggleGpsPanel}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all"
            style={{ background: showGpsPanel ? '#f0fdf4' : '#f8faff', border: `1px solid ${isTracking ? '#86efac' : '#e0e8ff'}` }}>
            <div className="flex items-center gap-2">
              <LocateFixed size={14} style={{ color: isTracking ? '#16a34a' : gpsState === 'denied' ? '#dc2626' : '#6b7280' }} />
              <span className="text-xs font-semibold" style={{ color: isTracking ? '#15803d' : gpsState === 'denied' ? '#dc2626' : '#6b7280' }}>
                GPS: {gpsStateLabel}
              </span>
              {gpsAccuracy && <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: gpsAccuracy < 30 ? '#dcfce7' : '#fef3c7', color: gpsAccuracy < 30 ? '#15803d' : '#92400e' }}>±{gpsAccuracy}m</span>}
            </div>
            {showGpsPanel ? <ChevronUp size={14} style={{ color: '#6b7280' }} /> : <ChevronDown size={14} style={{ color: '#6b7280' }} />}
          </button>
          {showGpsPanel && (
            <GpsStatusPanel
              gpsState={gpsState}
              gpsStateLabel={gpsStateLabel}
              accuracy={gpsAccuracy}
              userPos={realUserPos}
              lastUpdate={lastUpdate}
              isTracking={isTracking}
              heading={heading}
              speed={speed}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ── GpsStatusPanel ─────────────────────────────────────────────────────────────────────────────
function GpsStatusPanel({ permissionStatus, accuracy, userPos, lastUpdate, isTracking }) {
  const statusColor = isTracking ? '#15803d' : permissionStatus === 'denied' ? '#dc2626' : '#6b7280';
  const statusLabel = isTracking ? 'Connected' : permissionStatus === 'denied' ? 'Permission Denied' : permissionStatus === 'granted' ? 'Idle' : 'Not Started';
  const movementLabel = isTracking ? (accuracy && accuracy < 15 ? 'Walking' : 'Stationary') : '—';

  return (
    <div className="mt-2 rounded-2xl p-3 flex flex-col gap-2" style={{ background: '#f8faff', border: '1px solid #e0e8ff' }}>
      <Row label="GPS" value={statusLabel} valueColor={statusColor} />
      <Row label="Accuracy" value={accuracy ? `±${accuracy} metres` : '—'} />
      <Row label="Tracking" value={isTracking ? 'Active' : 'Inactive'} valueColor={isTracking ? '#15803d' : '#6b7280'} />
      <Row label="Movement" value={movementLabel} />
      {userPos && (
        <>
          <Row label="Latitude" value={userPos.lat.toFixed(6)} mono />
          <Row label="Longitude" value={userPos.lng.toFixed(6)} mono />
        </>
      )}
      <Row label="Last Update" value={lastUpdate ? lastUpdate.toLocaleTimeString() : '—'} />
      {permissionStatus === 'denied' && (
        <p className="text-xs mt-1" style={{ color: '#dc2626' }}>
          Location access is blocked. Enable it in your browser’s site settings, then reload.
        </p>
      )}
    </div>
  );
}

function Row({ label, value, valueColor, mono }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs" style={{ color: '#9ca3af' }}>{label}</span>
      <span className="text-xs font-semibold" style={{ color: valueColor || '#111827', fontFamily: mono ? 'monospace' : undefined }}>{value}</span>
    </div>
  );
}

// ── DirectionsPanel ───────────────────────────────────────────────────────────
function DirectionsPanel({ directions, stepIndex, isNavigating, onClose }) {
  const listRef = useRef(null);
  useEffect(() => {
    if (listRef.current) {
      const active = listRef.current.querySelector('[data-active="true"]');
      active?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [stepIndex]);

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 shrink-0"
        style={{ borderBottom: '1px solid #e0e8ff', background: '#f0f7ff' }}>
        <div className="flex items-center gap-2">
          <Navigation size={14} style={{ color: '#2563eb' }} />
          <span className="font-bold text-sm" style={{ color: '#1e3a8a' }}>Your Route</span>
          <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: '#dbeafe', color: '#1d4ed8' }}>{directions.length} steps</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="w-6 h-6 flex items-center justify-center rounded-lg text-gray-400">
            <X size={14} />
          </button>
        )}
      </div>
      <div ref={listRef} className="overflow-y-auto" style={{ maxHeight: '50vh' }}>
        {directions.map((step, i) => {
          const done = isNavigating && i < stepIndex;
          const active = isNavigating && i === stepIndex;
          const cfg = STEP_ICON[step.type] || STEP_ICON.walk;
          const Icon = cfg.Icon;
          return (
            <div key={i} data-active={active}
              className="flex items-start gap-3 px-4 py-3 transition-colors"
              style={{
                borderBottom: '1px solid #f0f4ff',
                background: active ? '#eff6ff' : 'white',
                borderLeft: active ? '3px solid #2563eb' : '3px solid transparent',
                opacity: done ? 0.45 : 1,
              }}>
              <div className="flex flex-col items-center shrink-0 mt-0.5">
                {done
                  ? <CheckCircle2 size={18} style={{ color: '#16a34a' }} />
                  : active
                    ? <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: '#2563eb' }}><Icon size={10} color="white" /></div>
                    : <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center" style={{ borderColor: '#e2e8f0' }}><span className="text-xs font-bold" style={{ color: '#9ca3af' }}>{i + 1}</span></div>
                }
                {i < directions.length - 1 && <div className="w-px mt-1" style={{ height: 16, background: done ? '#bbf7d0' : '#e2e8f0' }} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <Icon size={12} style={{ color: cfg.color, flexShrink: 0 }} />
                  <p className="text-xs leading-snug" style={{ color: active ? '#1e3a8a' : '#374151', fontWeight: active ? 700 : 500 }}>{step.text}</p>
                </div>
                {step.distance && <p className="text-xs mt-0.5 ml-4" style={{ color: '#9ca3af' }}>{step.distance}m</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── NavControls ───────────────────────────────────────────────────────────────
function NavControls({ nav, remainingDist, remainingMin, simMode, voice, route, onDemoNext, onDemoPrev, onDemoRestart, onExit }) {
  if (nav.finished) {
    return (
      <div className="rounded-2xl p-5 text-center" style={{ background: 'linear-gradient(135deg,#f0fdf4,#dcfce7)', border: '1px solid #86efac' }}>
        <div className="text-4xl mb-2">🎉</div>
        <p className="font-bold text-green-800 text-base">You've Arrived!</p>
        <p className="text-xs text-green-600 mt-1 mb-4">
          {simMode ? 'Demo complete – destination reached.' : 'You have reached your destination.'}
        </p>
        <button onClick={onExit} className="w-full text-white text-sm font-bold py-3 rounded-2xl" style={{ background: 'linear-gradient(135deg,#16a34a,#15803d)' }}>Done</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {simMode && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: '#fffbeb', border: '1px solid #fcd34d' }}>
          <span className="text-xs font-semibold" style={{ color: '#92400e' }}>🎬 Demo mode – not real GPS tracking</span>
        </div>
      )}

      <div className="flex gap-2">
        <StatChip icon={<Footprints size={13} />} label="Remaining" value={`${remainingDist ?? '—'}m`} color="#2563eb" bg="#eff6ff" />
        <StatChip icon={<Clock size={13} />} label="ETA" value={`${remainingMin ?? '—'} min`} color="#16a34a" bg="#f0fdf4" />
      </div>

      <div className="h-2 rounded-full overflow-hidden" style={{ background: '#e0e8ff' }}>
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${nav.progress}%`, background: 'linear-gradient(90deg,#2563eb,#60a5fa)' }} />
      </div>

      {/* Demo step controls */}
      {simMode && (
        <div className="flex gap-2">
          <button onClick={onDemoPrev} title="Previous step"
            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2.5 rounded-xl"
            style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' }}>
            <SkipBack size={13} /> Prev
          </button>
          <button onClick={onDemoNext} title="Next step"
            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl text-white"
            style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
            <SkipForward size={13} /> Next Step
          </button>
          <button onClick={onDemoRestart} title="Restart"
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: '#f1f5f9', border: '1px solid #e2e8f0' }}>
            <RotateCcw size={14} style={{ color: '#475569' }} />
          </button>
        </div>
      )}

      {/* Pause/Resume + voice + exit */}
      <div className="flex items-center gap-2">
        {!simMode && (
          <button onClick={() => nav.running ? nav.pause() : nav.resume()}
            className="flex-1 flex items-center justify-center gap-2 text-white text-sm font-bold py-2.5 rounded-2xl"
            style={{ background: nav.running ? 'linear-gradient(135deg,#f97316,#ea580c)' : 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
            {nav.running ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Resume</>}
          </button>
        )}
        <button onClick={voice.toggle} title="Toggle voice"
          className="w-10 h-10 rounded-2xl flex items-center justify-center"
          style={{ background: voice.enabled ? '#eff6ff' : '#f1f5f9', border: `1px solid ${voice.enabled ? '#bfdbfe' : '#e2e8f0'}` }}>
          {voice.enabled ? <Volume2 size={15} style={{ color: '#2563eb' }} /> : <VolumeX size={15} style={{ color: '#9ca3af' }} />}
        </button>
        <button onClick={onExit} title="Exit navigation"
          className="w-10 h-10 rounded-2xl flex items-center justify-center"
          style={{ background: '#fff1f2', border: '1px solid #fecdd3' }}>
          <X size={15} style={{ color: '#ef4444' }} />
        </button>
      </div>
    </div>
  );
}

// ── MobileOverlay ─────────────────────────────────────────────────────────────
function MobileOverlay(props) {
  const {
    mode, destination, origin, route, directions, routeError, accessible,
    nav, gpsError, gpsLoading, remainingDist, remainingMin, simMode,
    isNavigating, hasRoute, allLocations, floorNav, voice, outsideCampus,
    showInstructions, currentStep, gpsAccuracy, isTracking, campusStatus, onDismissCampusStatus,
    onDestSelect, onOriginSelect, onUseGPS, onStartNav, onStartDemo,
    onDemoNext, onDemoPrev, onDemoRestart, onExitNav, onClearAll,
    onToggleAccessible, onToggleInstructions, onRecenter,
    onViewTour, onFindRoute,
  } = props;

  return (
    <div className="md:hidden">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-30 p-3 flex items-center gap-2">
        {mode !== 'browse'
          ? <button onClick={onClearAll} className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-md"
              style={{ background: 'white', border: '1px solid #e5e7eb' }}>
              <ArrowLeft size={18} style={{ color: '#374151' }} />
            </button>
          : <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-md"
              style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
              <Navigation size={16} className="text-white" />
            </div>
        }

        {isNavigating && currentStep
          ? <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-2xl shadow-md"
              style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
              <span className="text-lg leading-none">{getStepEmoji(currentStep?.type)}</span>
              <p className="text-white text-xs font-bold flex-1 truncate">{currentStep?.text}</p>
            </div>
          : <div className="flex-1"><DestinationDropdown value={destination} onSelect={onDestSelect} /></div>
        }
      </div>

      {/* Campus status banners – mobile */}
      {campusStatus === 'outside' && (
        <div className="absolute top-16 left-3 right-3 z-30 rounded-2xl p-3 shadow-xl"
          style={{ background: '#fef3c7', border: '1px solid #f59e0b' }}>
          <p className="font-bold text-amber-900 text-xs mb-0.5">📍 You are outside Sri Eshwar College</p>
          <p className="text-xs text-amber-800">Enter the campus or select a starting point manually.</p>
          <button onClick={onDismissCampusStatus} className="mt-1.5 text-xs text-amber-700 underline">Dismiss</button>
        </div>
      )}
      {campusStatus === 'uncertain' && (
        <div className="absolute top-16 left-3 right-3 z-30 rounded-2xl p-3 shadow-xl"
          style={{ background: '#eff6ff', border: '1px solid #93c5fd' }}>
          <p className="font-bold text-blue-900 text-xs mb-0.5">📡 GPS accuracy is low</p>
          <p className="text-xs text-blue-800">{gpsAccuracy ? `±${gpsAccuracy} m` : 'Unknown accuracy'} – move to an open area.</p>
          <button onClick={onDismissCampusStatus} className="mt-1.5 text-xs text-blue-700 underline">Dismiss</button>
        </div>
      )}

      {/* Floating FABs */}
      <div className="absolute right-3 z-30 flex flex-col gap-2" style={{ bottom: 'calc(44vh + 12px)' }}>
        <MapFab onClick={onRecenter} title="Re-centre">
          <LocateFixed size={17} className={gpsLoading ? 'text-blue-600 animate-pulse' : isTracking ? 'text-green-600' : 'text-gray-600'} />
        </MapFab>
        {hasRoute && (
          <MapFab onClick={onToggleInstructions} title="Route instructions" active={showInstructions}>
            <List size={17} />
          </MapFab>
        )}
        {hasRoute && floorNav.routeFloors.length > 1 && (
          <MapFab onClick={() => floorNav.goToFloor(floorNav.activeFloor === 0 ? 1 : 0)} title="Switch floor">
            <Layers size={17} />
          </MapFab>
        )}
      </div>

      {/* Bottom sheet */}
      <div className="absolute bottom-0 left-0 right-0 z-30 rounded-t-3xl overflow-hidden"
        style={{ maxHeight: '44vh', background: 'white', boxShadow: '0 -8px 32px rgba(37,99,235,0.12)', border: '1px solid #e0e8ff' }}>
        <div className="w-10 h-1 rounded-full mx-auto mt-2.5 mb-1 shrink-0" style={{ background: '#d1d5db' }} />

        {showInstructions && hasRoute
          ? <div className="overflow-y-auto" style={{ maxHeight: 'calc(44vh - 20px)' }}>
              <DirectionsPanel directions={directions} stepIndex={nav.stepIndex} isNavigating={isNavigating} onClose={onToggleInstructions} />
            </div>
          : <div className="overflow-y-auto px-4 pb-5 pt-1 flex flex-col gap-3" style={{ maxHeight: 'calc(44vh - 20px)' }}>

              {destination && mode === 'selectOrigin' && (
                <LocationCard
                  location={destination}
                  onFindRoute={onFindRoute}
                  onViewTour={onViewTour}
                  onClose={onClearAll}
                />
              )}

              {(mode === 'selectOrigin' || hasRoute) && !isNavigating && (
                <>
                  <SearchBar placeholder="Search starting point…" value={origin?.name || ''} onSelect={onOriginSelect} onChange={() => {}} />
                  <button onClick={onUseGPS} className="flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl"
                    style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
                    <LocateFixed size={15} /> {gpsLoading ? 'Getting location…' : 'Use my current location'}
                  </button>
                </>
              )}

              {gpsError && <ErrBanner msg={gpsError} />}
              {routeError && <ErrBanner msg={routeError} />}

              {(mode === 'selectOrigin' || hasRoute) && !isNavigating && (
                <AccessToggle value={accessible} onToggle={onToggleAccessible} />
              )}

              {hasRoute && !isNavigating && (
                <>
                  <RouteSummaryCard route={route} origin={origin} destination={destination} onClear={onClearAll} />
                  <div className="flex gap-2">
                    <button onClick={onStartNav} className="flex-1 flex items-center justify-center gap-2 text-white text-sm font-bold py-3 rounded-2xl shadow-md"
                      style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}>
                      <Navigation size={15} /> Navigate
                    </button>
                    <button onClick={onStartDemo} className="flex-1 flex items-center justify-center gap-2 text-sm font-semibold py-3 rounded-2xl"
                      style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' }}>
                      <Play size={14} /> Demo
                    </button>
                  </div>
                </>
              )}

              {isNavigating && (
                <NavControls
                  nav={nav} remainingDist={remainingDist} remainingMin={remainingMin}
                  simMode={simMode} voice={voice} route={route}
                  onDemoNext={onDemoNext} onDemoPrev={onDemoPrev} onDemoRestart={onDemoRestart}
                  onExit={onExitNav}
                />
              )}

              {mode === 'browse' && <PopularList allLocations={allLocations} onSelect={onDestSelect} />}
            </div>
        }
      </div>
    </div>
  );
}

// ── Shared sub-components ─────────────────────────────────────────────────────
function Label({ children }) {
  return <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#6b7280' }}>{children}</p>;
}

function ErrBanner({ msg, warn }) {
  return (
    <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl"
      style={{ background: warn ? '#fffbeb' : '#fff1f2', border: `1px solid ${warn ? '#fcd34d' : '#fecdd3'}` }}>
      <AlertCircle size={13} style={{ color: warn ? '#d97706' : '#ef4444', marginTop: 1, flexShrink: 0 }} />
      <p className="text-xs" style={{ color: warn ? '#92400e' : '#dc2626' }}>{msg}</p>
    </div>
  );
}

function AccessToggle({ value, onToggle }) {
  return (
    <button onClick={onToggle} className="flex items-center gap-2.5 w-full text-left px-1">
      <div className="w-10 h-5 rounded-full transition-colors relative shrink-0" style={{ background: value ? '#2563eb' : '#d1d5db' }}>
        <div className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
          style={{ transform: value ? 'translateX(20px)' : 'translateX(2px)' }} />
      </div>
      <span className="text-xs" style={{ color: '#6b7280' }}>Accessible route (avoid stairs)</span>
    </button>
  );
}

function RouteSummaryCard({ route, origin, destination, onClear }) {
  return (
    <div className="rounded-2xl p-3" style={{ background: 'linear-gradient(135deg,#f0f7ff,#e8f0ff)', border: '1px solid #c7d7f8' }}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#3b5bdb' }}>Route Found</span>
        <button onClick={onClear} className="text-xs underline" style={{ color: '#9ca3af' }}>Clear</button>
      </div>
      <div className="flex items-center gap-2 text-xs mb-3" style={{ color: '#374151' }}>
        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: '#16a34a' }} />
        <span className="truncate">{origin?.name}</span>
        <ArrowRight size={10} style={{ color: '#9ca3af', flexShrink: 0 }} />
        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: '#dc2626' }} />
        <span className="truncate">{destination?.name}</span>
      </div>
      <div className="flex gap-2">
        <StatChip icon={<Footprints size={13} />} label="Distance" value={`${route.totalDistance}m`} color="#2563eb" bg="white" />
        <StatChip icon={<Clock size={13} />} label="Est. Time" value={`${route.estimatedMinutes} min`} color="#16a34a" bg="white" />
      </div>
    </div>
  );
}

function StatChip({ icon, label, value, color, bg }) {
  return (
    <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: bg, border: '1px solid #e5e7eb' }}>
      <span style={{ color }}>{icon}</span>
      <div>
        <p className="text-xs" style={{ color: '#9ca3af' }}>{label}</p>
        <p className="text-sm font-bold" style={{ color: '#111827' }}>{value}</p>
      </div>
    </div>
  );
}

function FloorSelector({ floors, active, onSelect }) {
  return (
    <div>
      <Label>Floor</Label>
      <div className="flex gap-1.5">
        {floors.map(f => (
          <button key={f} onClick={() => onSelect(f)}
            className="flex-1 py-2 rounded-xl text-xs font-bold transition-all"
            style={{
              background: active === f ? '#2563eb' : '#f1f5f9',
              color: active === f ? 'white' : '#475569',
              border: `1px solid ${active === f ? '#2563eb' : '#e2e8f0'}`,
            }}>
            {f === 0 ? 'G' : `F${f}`}
          </button>
        ))}
      </div>
    </div>
  );
}

function PopularList({ allLocations, onSelect }) {
  const POPULAR = ['Main Entrance', 'Central Library', 'Cybersecurity Laboratory', 'Amenity Centre', 'Administrative Block', 'Auditorium'];
  return (
    <div>
      <Label>Popular Locations</Label>
      <div className="flex flex-wrap gap-2">
        {POPULAR.map(name => {
          const loc = allLocations.find(l => l.name === name);
          return loc ? (
            <button key={name} onClick={() => onSelect(loc)}
              className="text-xs px-3 py-1.5 rounded-full transition-all"
              style={{ background: '#f0f7ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
              {name}
            </button>
          ) : null;
        })}
      </div>
    </div>
  );
}
