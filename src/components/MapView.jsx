import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Circle, Tooltip, useMap, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { nodes } from '../data/graphData.js';
import { CAMPUS_BOUNDARY_POLYGON } from '../hooks/useCampusBoundary.js';

// Verified reference: OSM way/636915223 – Sri Eshwar College of Engineering
const CAMPUS_CENTER = [10.82696, 77.06015];

// ── Icons ─────────────────────────────────────────────────────────────────────
function pinIcon(color, label = '') {
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.35))">
      <div style="width:32px;height:32px;background:${color};border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg)"></div>
      ${label ? `<div style="margin-top:3px;background:${color};color:white;border-radius:6px;padding:2px 7px;font-size:10px;font-weight:700;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.2)">${label}</div>` : ''}
    </div>`,
    iconSize: [32, label ? 54 : 38],
    iconAnchor: [16, label ? 54 : 38],
  });
}

function userIcon() {
  return L.divIcon({
    className: '',
    html: `<div style="position:relative;width:28px;height:28px">
      <div style="position:absolute;inset:0;background:rgba(37,99,235,0.25);border-radius:50%;animation:userPulse 1.8s ease-in-out infinite"></div>
      <div style="position:absolute;inset:4px;background:#2563eb;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(37,99,235,0.6)"></div>
      <div style="position:absolute;inset:10px;background:white;border-radius:50%"></div>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

// ── Map helpers ───────────────────────────────────────────────────────────────
function FitRoute({ positions }) {
  const map = useMap();
  const prevRef = useRef(null);
  useEffect(() => {
    if (positions?.length >= 2) {
      const key = positions.map(p => p.join(',')).join('|');
      if (key !== prevRef.current) {
        prevRef.current = key;
        map.fitBounds(L.latLngBounds(positions), { padding: [60, 60], maxZoom: 19 });
      }
    }
  }, [positions, map]);
  return null;
}

function RecenterOn({ pos, trigger }) {
  const map = useMap();
  const prevTrigger = useRef(0);
  useEffect(() => {
    if (pos && trigger !== prevTrigger.current) {
      prevTrigger.current = trigger;
      map.panTo(pos, { animate: true, duration: 0.7 });
    }
  }, [pos, trigger, map]);
  return null;
}

// Smoothly moves a Leaflet marker to new coordinates without React re-mounting
function SmoothMarker({ position, icon, children }) {
  const markerRef = useRef(null);
  useEffect(() => {
    if (markerRef.current && position) {
      markerRef.current.setLatLng(position);
    }
  }, [position]);
  return (
    <Marker ref={markerRef} position={position} icon={icon}>
      {children}
    </Marker>
  );
}

// Auto-follow: pan map whenever GPS position updates during active navigation
function FollowUser({ pos, active }) {
  const map = useMap();
  const prevRef = useRef(null);
  useEffect(() => {
    if (!active || !pos) return;
    const key = `${pos[0].toFixed(5)},${pos[1].toFixed(5)}`;
    if (key !== prevRef.current) {
      prevRef.current = key;
      map.panTo(pos, { animate: true, duration: 0.5 });
    }
  }, [pos, active, map]);
  return null;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function nodeLatLng(nodeId) {
  if (!nodeId) return null;
  const n = nodes[nodeId];
  if (!n?.lat || !n?.lng) return null;
  return [n.lat, n.lng];
}

function locLatLng(loc) {
  if (!loc) return null;
  if (loc.locationVerified && loc.latitude != null && loc.longitude != null) {
    return [Number(loc.latitude), Number(loc.longitude)];
  }
  if (loc.locationVerified && loc.lat != null && loc.lng != null) {
    return [Number(loc.lat), Number(loc.lng)];
  }
  if (loc.locationVerified) {
    return null;
  }
  const id = loc.nodeId || loc.id || loc.buildingId;
  return nodeLatLng(id);
}

// ── Main component ────────────────────────────────────────────────────────────
export default function MapView({
  routePath,
  origin,
  destination,
  currentNodeId,   // demo mode: current waypoint node
  userPos,         // real GPS: { lat, lng } — THIS is the primary user position
  gpsAccuracy,     // metres
  isNavigating,
  recenterTrigger,
}) {
  const routeLatLngs = useMemo(() => {
    if (!routePath?.length) return [];
    return routePath.map(p => nodeLatLng(p.nodeId)).filter(Boolean);
  }, [routePath]);

  // Completed segment: up to real GPS position (or demo node)
  const completedLatLngs = useMemo(() => {
    if (!routePath?.length || !currentNodeId) return [];
    const idx = routePath.findIndex(p => p.nodeId === currentNodeId);
    if (idx <= 0) return [];
    return routePath.slice(0, idx + 1).map(p => nodeLatLng(p.nodeId)).filter(Boolean);
  }, [routePath, currentNodeId]);

  const originLL = useMemo(() => locLatLng(origin), [origin]);
  const destLL   = useMemo(() => locLatLng(destination), [destination]);

  // Real GPS position takes priority; fall back to demo node
  const gpsLL = userPos ? [userPos.lat, userPos.lng] : null;
  const demoLL = useMemo(() => nodeLatLng(currentNodeId), [currentNodeId]);
  const displayUserLL = gpsLL || demoLL;

  const recenterPos = recenterTrigger
    ? (displayUserLL || originLL)
    : null;

  return (
    <MapContainer
      center={CAMPUS_CENTER}
      zoom={17}
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />

      {/* Campus boundary */}
      {CAMPUS_BOUNDARY_POLYGON?.length > 0 && (
        <Polygon
          positions={CAMPUS_BOUNDARY_POLYGON}
          pathOptions={{ color: '#2563eb', weight: 2.5, opacity: 0.7, fillColor: '#3b82f6', fillOpacity: 0.06 }}
        />
      )}

      {/* Fit map to route */}
      {routeLatLngs.length >= 2 && <FitRoute positions={routeLatLngs} />}

      {/* Recenter on demand */}
      {recenterPos && <RecenterOn pos={recenterPos} trigger={recenterTrigger} />}

      {/* Auto-follow GPS during real navigation */}
      {gpsLL && <FollowUser pos={gpsLL} active={isNavigating && !!userPos} />}

      {/* Route: background halo */}
      {routeLatLngs.length >= 2 && (
        <Polyline
          positions={routeLatLngs}
          pathOptions={{ color: '#93c5fd', weight: 8, opacity: 0.5, lineCap: 'round', lineJoin: 'round' }}
        />
      )}

      {/* Route: blue line */}
      {routeLatLngs.length >= 2 && (
        <Polyline
          positions={routeLatLngs}
          pathOptions={{ color: '#1d4ed8', weight: 5, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }}
        />
      )}

      {/* Completed segment: green */}
      {completedLatLngs.length >= 2 && (
        <Polyline
          positions={completedLatLngs}
          pathOptions={{ color: '#16a34a', weight: 5, opacity: 0.85, lineCap: 'round', lineJoin: 'round' }}
        />
      )}

      {/* Origin marker */}
      {originLL && (
        <Marker position={originLL} icon={pinIcon('#16a34a', 'Start')}>
          <Tooltip direction="top" offset={[0, -56]}>
            <span style={{ fontSize: 11, fontWeight: 600 }}>{origin?.name}</span>
          </Tooltip>
        </Marker>
      )}

      {/* Destination marker */}
      {destLL && (
        <Marker position={destLL} icon={pinIcon('#dc2626', 'End')}>
          <Tooltip direction="top" offset={[0, -56]}>
            <span style={{ fontSize: 11, fontWeight: 600 }}>{destination?.name}</span>
          </Tooltip>
        </Marker>
      )}

      {/* GPS accuracy circle */}
      {gpsLL && gpsAccuracy && (
        <Circle
          center={gpsLL}
          radius={gpsAccuracy}
          pathOptions={{ color: '#2563eb', fillColor: '#3b82f6', fillOpacity: 0.1, weight: 1, opacity: 0.4 }}
        />
      )}

      {/* User position marker — real GPS or demo node */}
      {displayUserLL && (
        <SmoothMarker position={displayUserLL} icon={userIcon()}>
          <Tooltip permanent direction="top" offset={[0, -18]}>
            <span style={{ fontSize: 10, fontWeight: 700 }}>
              {gpsLL ? '📍 You' : '🚶 Demo'}
            </span>
          </Tooltip>
        </SmoothMarker>
      )}
    </MapContainer>
  );
}
