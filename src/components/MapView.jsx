import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, ImageOverlay, Marker, Polyline, CircleMarker, Tooltip, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { nodes } from '../data/graphData.js';
import { buildings, categoryConfig } from '../data/campusData.js';

// Campus bounding box (illustrative – matches SVG layout)
const CAMPUS_BOUNDS = L.latLngBounds(
  [11.0318, 76.9998], // SW
  [11.0368, 77.0048]  // NE
);
const CAMPUS_CENTER = [11.0343, 77.0023];

// Generate inline SVG data URL for the campus map
function buildSVGDataURL() {
  const W = 800, H = 700;
  const bldgs = [
    { label: 'Main Gate',       x: 355, y: 620, w: 90,  h: 40, c: '#16a34a' },
    { label: 'Parking',         x: 100, y: 560, w: 110, h: 50, c: '#9ca3af' },
    { label: 'Admin Block',     x: 320, y: 490, w: 160, h: 55, c: '#4b5563' },
    { label: 'Amenity Centre',  x: 80,  y: 420, w: 130, h: 55, c: '#dc2626' },
    { label: 'Medical Centre',  x: 590, y: 430, w: 120, h: 50, c: '#dc2626' },
    { label: 'Central Library', x: 560, y: 340, w: 140, h: 60, c: '#b45309' },
    { label: 'Block B',         x: 80,  y: 230, w: 150, h: 80, c: '#2563eb' },
    { label: 'Block A',         x: 570, y: 230, w: 150, h: 80, c: '#2563eb' },
    { label: 'Block C',         x: 310, y: 180, w: 180, h: 70, c: '#2563eb' },
    { label: 'Auditorium',      x: 80,  y: 120, w: 140, h: 60, c: '#9333ea' },
    { label: 'CHE',             x: 580, y: 140, w: 110, h: 50, c: '#0891b2' },
    { label: 'Ignite Hub',      x: 580, y: 80,  w: 110, h: 50, c: '#ea580c' },
    { label: 'Sports Complex',  x: 300, y: 60,  w: 200, h: 60, c: '#15803d' },
    { label: "Boys' Hostel",    x: 30,  y: 560, w: 60,  h: 80, c: '#0f766e' },
    { label: "Girls' Hostel",   x: 710, y: 560, w: 60,  h: 80, c: '#0f766e' },
  ];

  const pathLines = [
    'M400,620 L400,490', 'M400,490 L400,360', 'M400,360 L400,250', 'M400,250 L400,130',
    'M155,490 L645,490', 'M155,360 L645,360', 'M155,250 L645,250', 'M155,130 L645,130',
    'M155,130 L155,620', 'M645,130 L645,620',
    'M60,560 L155,560',  'M645,560 L740,560',
  ];

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">`;
  svg += `<rect width="${W}" height="${H}" fill="#e8f0e8"/>`;
  svg += `<rect x="20" y="20" width="760" height="660" rx="16" fill="#eef4ee" stroke="#c8d8c8" stroke-width="2"/>`;
  svg += `<ellipse cx="400" cy="400" rx="180" ry="120" fill="#d4edda" opacity="0.4"/>`;
  svg += `<rect x="280" y="55" width="240" height="70" rx="8" fill="#bbf7d0" opacity="0.5"/>`;

  pathLines.forEach(d => {
    svg += `<path d="${d}" stroke="#d1d5db" stroke-width="14" stroke-linecap="round" fill="none"/>`;
    svg += `<path d="${d}" stroke="#f9fafb" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  });

  bldgs.forEach(b => {
    svg += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${b.c}" opacity="0.9" stroke="white" stroke-width="2"/>`;
    svg += `<text x="${b.x + b.w / 2}" y="${b.y + b.h / 2}" text-anchor="middle" dominant-baseline="middle" fill="white" font-size="10" font-weight="600" font-family="system-ui">${b.label}</text>`;
  });

  svg += `<text x="400" y="688" text-anchor="middle" fill="#9ca3af" font-size="9" font-family="system-ui">DEMO CAMPUS MAP – NOT TO SCALE</text>`;
  svg += `</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const CAMPUS_SVG_URL = buildSVGDataURL();

// Node SVG positions mapped to lat/lng
const NODE_SVG_POS = {
  'main-entrance': [400, 640], 'parking': [155, 585], 'main-path-1': [400, 560],
  'main-path-2': [400, 490], 'admin': [400, 490], 'amenity': [145, 447],
  'medical': [650, 455], 'library': [630, 370], 'cross-path-1': [400, 360],
  'block-a-entry': [645, 270], 'block-b-entry': [155, 270], 'block-c-entry': [400, 215],
  'che': [635, 165], 'ignite': [635, 105], 'auditorium': [150, 150],
  'sports': [400, 90], 'hostel-boys': [60, 600], 'hostel-girls': [740, 600],
  'a-g-lobby': [645, 280], 'a-g-corridor': [645, 295], 'a-g-101': [660, 295],
  'a-g-102': [630, 295], 'a-g-103': [645, 310], 'a-stairs-g': [655, 285], 'a-elevator-g': [635, 285],
  'a-1-lobby': [645, 280], 'a-1-corridor': [645, 295], 'a-1-101': [660, 295],
  'a-1-102': [630, 295], 'a-1-103': [660, 310], 'a-1-104': [630, 310],
  'a-stairs-1': [655, 285], 'a-elevator-1': [635, 285],
  'a-2-lobby': [645, 280], 'a-2-corridor': [645, 295], 'a-2-201': [660, 295],
  'a-2-202': [630, 295], 'a-2-203': [645, 310], 'a-stairs-2': [655, 285], 'a-elevator-2': [635, 285],
  'b-g-lobby': [155, 280], 'b-g-corridor': [155, 295], 'b-g-101': [170, 295],
  'b-g-102': [140, 295], 'b-stairs-g': [165, 285],
  'b-1-lobby': [155, 280], 'b-1-corridor': [155, 295], 'b-1-101': [170, 295],
  'b-1-102': [140, 295], 'b-stairs-1': [165, 285],
  'lib-g-lobby': [630, 370], 'lib-g-reading': [630, 385], 'lib-stairs-g': [640, 375],
  'lib-1-lobby': [630, 370], 'lib-1-digital': [630, 385], 'lib-stairs-1': [640, 375],
  'adm-g-lobby': [400, 500], 'adm-g-principal': [415, 500], 'adm-g-registrar': [385, 500],
};

// Convert SVG [x,y] to lat/lng within campus bounds
function svgToLatLng(svgX, svgY, W = 800, H = 700) {
  const sw = CAMPUS_BOUNDS.getSouthWest();
  const ne = CAMPUS_BOUNDS.getNorthEast();
  const lat = ne.lat - (svgY / H) * (ne.lat - sw.lat);
  const lng = sw.lng + (svgX / W) * (ne.lng - sw.lng);
  return [lat, lng];
}

function makeIcon(color, pulse = false) {
  return L.divIcon({
    className: '',
    html: `<div style="width:20px;height:20px;background:${color};border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.35);${pulse ? 'animation:pulse 1.5s infinite' : ''}"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function makePinIcon(color, label = '') {
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;flex-direction:column;align-items:center">
      <div style="width:28px;height:28px;background:${color};border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>
      ${label ? `<div style="margin-top:2px;background:${color};color:white;border-radius:4px;padding:1px 5px;font-size:9px;font-weight:700;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,0.2)">${label}</div>` : ''}
    </div>`,
    iconSize: [28, label ? 46 : 34],
    iconAnchor: [14, label ? 46 : 34],
  });
}

function FitCampus() {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(CAMPUS_BOUNDS, { padding: [10, 10] });
    map.setMaxBounds(CAMPUS_BOUNDS.pad(0.3));
    map.setMinZoom(15);
  }, [map]);
  return null;
}

function FitRoute({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions?.length >= 2) {
      map.fitBounds(L.latLngBounds(positions), { padding: [60, 60] });
    }
  }, [positions, map]);
  return null;
}

function RecenterOn({ pos }) {
  const map = useMap();
  useEffect(() => {
    if (pos) map.panTo(pos, { animate: true, duration: 0.5 });
  }, [pos, map]);
  return null;
}

export default function MapView({
  routePath,
  origin,
  destination,
  currentNodeId,
  userPos,
  recenterTrigger,
}) {
  // Convert route path to lat/lng via SVG positions
  const routeLatLngs = useMemo(() => {
    if (!routePath?.length) return [];
    return routePath
      .map(p => NODE_SVG_POS[p.nodeId])
      .filter(Boolean)
      .map(([x, y]) => svgToLatLng(x, y));
  }, [routePath]);

  const originLatLng = useMemo(() => {
    if (!origin) return null;
    const id = origin.nodeId || origin.id || origin.buildingId;
    const pos = NODE_SVG_POS[id];
    return pos ? svgToLatLng(pos[0], pos[1]) : null;
  }, [origin]);

  const destLatLng = useMemo(() => {
    if (!destination) return null;
    const id = destination.nodeId || destination.id || destination.buildingId;
    const pos = NODE_SVG_POS[id];
    return pos ? svgToLatLng(pos[0], pos[1]) : null;
  }, [destination]);

  const currentLatLng = useMemo(() => {
    if (!currentNodeId) return null;
    const pos = NODE_SVG_POS[currentNodeId];
    return pos ? svgToLatLng(pos[0], pos[1]) : null;
  }, [currentNodeId]);

  const recenterPos = recenterTrigger && (userPos || currentLatLng);

  return (
    <MapContainer
      center={CAMPUS_CENTER}
      zoom={17}
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
      maxBounds={CAMPUS_BOUNDS.pad(0.3)}
      minZoom={15}
      maxZoom={20}
    >
      {/* Campus SVG as image overlay – no OSM tiles, campus only */}
      <ImageOverlay url={CAMPUS_SVG_URL} bounds={CAMPUS_BOUNDS} opacity={1} />

      <ZoomControl position="bottomright" />
      <FitCampus />

      {routeLatLngs.length >= 2 && <FitRoute positions={routeLatLngs} />}
      {recenterPos && <RecenterOn pos={recenterPos} />}

      {/* Route line */}
      {routeLatLngs.length >= 2 && (
        <>
          <Polyline positions={routeLatLngs} pathOptions={{ color: '#1d4ed8', weight: 7, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }} />
          <Polyline positions={routeLatLngs} pathOptions={{ color: '#93c5fd', weight: 3, opacity: 0.8, lineCap: 'round', dashArray: '10 8' }} />
        </>
      )}

      {/* Origin */}
      {originLatLng && (
        <Marker position={originLatLng} icon={makePinIcon('#16a34a', 'Start')}>
          <Tooltip direction="top" offset={[0, -48]} permanent={false}>
            <span className="text-xs font-semibold">{origin?.name}</span>
          </Tooltip>
        </Marker>
      )}

      {/* Destination */}
      {destLatLng && (
        <Marker position={destLatLng} icon={makePinIcon('#dc2626', 'End')}>
          <Tooltip direction="top" offset={[0, -48]} permanent={false}>
            <span className="text-xs font-semibold">{destination?.name}</span>
          </Tooltip>
        </Marker>
      )}

      {/* Current nav position */}
      {currentLatLng && (
        <CircleMarker
          center={currentLatLng}
          radius={12}
          pathOptions={{ color: '#1d4ed8', fillColor: '#3b82f6', fillOpacity: 1, weight: 3 }}
        >
          <Tooltip permanent direction="top" offset={[0, -16]}>
            <span className="text-xs font-semibold">You</span>
          </Tooltip>
        </CircleMarker>
      )}

      {/* Real GPS position */}
      {userPos && (
        <CircleMarker
          center={[userPos.lat, userPos.lng]}
          radius={9}
          pathOptions={{ color: '#16a34a', fillColor: '#4ade80', fillOpacity: 1, weight: 3 }}
        >
          <Tooltip permanent direction="top" offset={[0, -13]}>
            <span className="text-xs">GPS</span>
          </Tooltip>
        </CircleMarker>
      )}
    </MapContainer>
  );
}
