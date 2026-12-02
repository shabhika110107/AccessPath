import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, CircleMarker, Tooltip, useMap, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { nodes } from '../data/graphData.js';
import { CAMPUS_BOUNDARY_POLYGON } from '../hooks/useCampusBoundary.js';

// Sri Eshwar College of Engineering – approximate centre
const CAMPUS_CENTER = [11.0343, 77.0023];

// ── Custom icons ──────────────────────────────────────────────────────────────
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

function SmoothMarker({ position, icon }) {
  const markerRef = useRef(null);
  useEffect(() => {
    if (markerRef.current && position) {
      markerRef.current.setLatLng(position);
    }
  }, [position]);
  return <Marker ref={markerRef} position={position} icon={icon} />;
}

// ── Node → lat/lng ────────────────────────────────────────────────────────────
function nodeLatLng(nodeId) {
  if (!nodeId) return null;
  const n = nodes[nodeId];
  if (!n?.lat || !n?.lng) return null;
  return [n.lat, n.lng];
}

function locLatLng(loc) {
  if (!loc) return null;
  const id = loc.nodeId || loc.id || loc.buildingId;
  return nodeLatLng(id);
}

// ── Main component ────────────────────────────────────────────────────────────
export default function MapView({
  routePath,
  origin,
  destination,
  currentNodeId,
  userPos,
  recenterTrigger,
}) {
  // Route polyline from actual lat/lng
  const routeLatLngs = useMemo(() => {
    if (!routePath?.length) return [];
    return routePath
      .map(p => nodeLatLng(p.nodeId))
      .filter(Boolean);
  }, [routePath]);

  // Completed segment (up to currentNodeId)
  const completedLatLngs = useMemo(() => {
    if (!routePath?.length || !currentNodeId) return [];
    const idx = routePath.findIndex(p => p.nodeId === currentNodeId);
    if (idx <= 0) return [];
    return routePath.slice(0, idx + 1).map(p => nodeLatLng(p.nodeId)).filter(Boolean);
  }, [routePath, currentNodeId]);

  const originLL = useMemo(() => locLatLng(origin), [origin]);
  const destLL   = useMemo(() => locLatLng(destination), [destination]);
  const curLL    = useMemo(() => nodeLatLng(currentNodeId), [currentNodeId]);

  const recenterPos = recenterTrigger
    ? (userPos ? [userPos.lat, userPos.lng] : curLL || originLL)
    : null;

  return (
    <MapContainer
      center={CAMPUS_CENTER}
      zoom={17}
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
    >
      {/* Real OSM tiles */}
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

      {/* Fit map to route when route changes */}
      {routeLatLngs.length >= 2 && <FitRoute positions={routeLatLngs} />}

      {/* Recenter */}
      {recenterPos && <RecenterOn pos={recenterPos} trigger={recenterTrigger} />}

      {/* Full route – grey background line */}
      {routeLatLngs.length >= 2 && (
        <Polyline
          positions={routeLatLngs}
          pathOptions={{ color: '#93c5fd', weight: 8, opacity: 0.5, lineCap: 'round', lineJoin: 'round' }}
        />
      )}

      {/* Full route – blue line */}
      {routeLatLngs.length >= 2 && (
        <Polyline
          positions={routeLatLngs}
          pathOptions={{ color: '#1d4ed8', weight: 5, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }}
        />
      )}

      {/* Completed segment – green */}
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

      {/* Moving user marker (demo / GPS navigation) */}
      {curLL && (
        <SmoothMarker position={curLL} icon={userIcon()}>
          <Tooltip permanent direction="top" offset={[0, -18]}>
            <span style={{ fontSize: 10, fontWeight: 700 }}>You</span>
          </Tooltip>
        </SmoothMarker>
      )}

      {/* Real GPS dot */}
      {userPos && (
        <CircleMarker
          center={[userPos.lat, userPos.lng]}
          radius={8}
          pathOptions={{ color: '#16a34a', fillColor: '#4ade80', fillOpacity: 1, weight: 3 }}
        >
          <Tooltip permanent direction="top" offset={[0, -12]}>
            <span style={{ fontSize: 9 }}>GPS</span>
          </Tooltip>
        </CircleMarker>
      )}
    </MapContainer>
  );
}
