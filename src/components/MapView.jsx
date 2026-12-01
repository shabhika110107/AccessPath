import { useEffect, useMemo } from 'react';
import { MapContainer, ImageOverlay, Marker, Polyline, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { NODE_SVG_POS } from './CampusArchSVG.jsx';

// Campus bounding box – illustrative, matches SVG layout
const SW = [11.0310, 76.9992];
const NE = [11.0375, 77.0055];
const CAMPUS_BOUNDS = L.latLngBounds(SW, NE);
const IMAGE_BOUNDS  = [SW, NE];
const CAMPUS_CENTER = [11.0343, 77.0023];
const SVG_W = 900, SVG_H = 780;

// Build the campus SVG as a data URL (architectural style)
function buildCampusSVG(activeFloor = 0) {
  const C = {
    ground: '#e8ede8', boundary: '#c5d5c5', road: '#d4d0c8', roadLine: '#f5f3ee',
    grass: '#c8ddb0', grassDark: '#b8cd9e', academic: '#3b6fd4', adminBld: '#5a6a7a',
    library: '#8b6914', amenity: '#c0392b', medical: '#e74c3c', hostel: '#1a7a6e',
    sports: '#27ae60', auditorium: '#7d3c98', innovation: '#d35400', parking: '#7f8c8d',
    entrance: '#27ae60',
  };

  const bldgs = [
    { x: 340, y: 510, w: 220, h: 70,  c: C.adminBld,  label: 'Admin Block' },
    { x: 60,  y: 390, w: 150, h: 70,  c: C.amenity,   label: 'Amenity Centre' },
    { x: 690, y: 395, w: 130, h: 65,  c: C.medical,   label: 'Medical Centre' },
    { x: 660, y: 300, w: 160, h: 75,  c: C.library,   label: 'Central Library' },
    { x: 60,  y: 185, w: 180, h: 100, c: C.academic,  label: 'Block B (ECE)' },
    { x: 660, y: 185, w: 180, h: 100, c: C.academic,  label: 'Block A (CSE)' },
    { x: 310, y: 175, w: 280, h: 90,  c: C.academic,  label: 'Block C (Civil/MBA)' },
    { x: 60,  y: 80,  w: 170, h: 80,  c: C.auditorium,label: 'Auditorium' },
    { x: 660, y: 100, w: 130, h: 60,  c: '#0891b2',   label: 'CHE' },
    { x: 660, y: 40,  w: 130, h: 55,  c: C.innovation,label: 'Ignite Hub' },
    { x: 280, y: 40,  w: 260, h: 80,  c: C.sports,    label: 'Sports Complex' },
    { x: 60,  y: 555, w: 130, h: 80,  c: C.parking,   label: 'Parking' },
  ];

  const roads = [
    'M450,760 L450,640', 'M450,640 L450,500', 'M450,500 L450,380',
    'M450,380 L450,260', 'M450,260 L450,140',
    'M120,500 L780,500', 'M120,380 L780,380', 'M120,260 L780,260', 'M120,140 L780,140',
    'M120,140 L120,640', 'M780,140 L780,640',
    'M60,600 L120,600', 'M780,600 L840,600',
  ];

  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_W} ${SVG_H}">`;
  s += `<rect width="${SVG_W}" height="${SVG_H}" fill="${C.ground}"/>`;
  s += `<rect x="10" y="10" width="${SVG_W-20}" height="${SVG_H-20}" rx="12" fill="${C.ground}" stroke="${C.boundary}" stroke-width="2"/>`;
  // Grass
  s += `<ellipse cx="450" cy="420" rx="160" ry="100" fill="${C.grass}" opacity="0.6"/>`;
  s += `<rect x="300" y="50" width="300" height="80" rx="8" fill="${C.grassDark}" opacity="0.5"/>`;
  // Roads
  roads.forEach(d => {
    s += `<path d="${d}" stroke="${C.road}" stroke-width="18" stroke-linecap="round" fill="none"/>`;
    s += `<path d="${d}" stroke="${C.roadLine}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
  });
  // Buildings
  bldgs.forEach(b => {
    s += `<rect x="${b.x+3}" y="${b.y+3}" width="${b.w}" height="${b.h}" rx="5" fill="rgba(0,0,0,0.1)"/>`;
    s += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="5" fill="${b.c}" stroke="white" stroke-width="1.5"/>`;
    s += `<rect x="${b.x+2}" y="${b.y+2}" width="${b.w-4}" height="7" rx="3" fill="rgba(255,255,255,0.15)"/>`;
    // Windows
    const wc = Math.min(Math.floor(b.w/18)-1, 5);
    const wr = Math.min(Math.floor(b.h/18)-1, 3);
    for (let r=0; r<wr; r++) for (let c=0; c<wc; c++) {
      s += `<rect x="${b.x+8+c*18}" y="${b.y+14+r*16}" width="9" height="10" rx="1" fill="rgba(255,255,255,0.4)"/>`;
    }
    const cx = b.x + b.w/2, cy = b.y + b.h/2;
    s += `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" fill="white" font-size="10" font-weight="700" font-family="system-ui">${b.label}</text>`;
  });
  // Main gate
  s += `<rect x="400" y="700" width="100" height="50" rx="4" fill="${C.entrance}" stroke="white" stroke-width="2"/>`;
  s += `<rect x="395" y="695" width="10" height="60" rx="2" fill="#1a5c2a"/>`;
  s += `<rect x="495" y="695" width="10" height="60" rx="2" fill="#1a5c2a"/>`;
  s += `<text x="450" y="728" text-anchor="middle" dominant-baseline="middle" fill="white" font-size="10" font-weight="700" font-family="system-ui">MAIN GATE</text>`;
  // Hostels
  s += `<rect x="30" y="560" width="25" height="100" rx="3" fill="${C.hostel}" stroke="white" stroke-width="1.5"/>`;
  s += `<rect x="845" y="560" width="25" height="100" rx="3" fill="${C.hostel}" stroke="white" stroke-width="1.5"/>`;
  // Floor plan overlay
  if (activeFloor > 0) {
    s += `<rect x="640" y="175" width="220" height="120" rx="6" fill="white" stroke="${C.academic}" stroke-width="2" opacity="0.95"/>`;
    s += `<text x="750" y="192" text-anchor="middle" fill="${C.academic}" font-size="9" font-weight="700" font-family="system-ui">Block A – Floor ${activeFloor}</text>`;
    s += `<rect x="650" y="200" width="200" height="12" rx="2" fill="#e0e8f8" stroke="${C.academic}" stroke-width="0.5"/>`;
    s += `<text x="750" y="207" text-anchor="middle" fill="${C.academic}" font-size="7" font-family="system-ui">Corridor</text>`;
    const rooms = activeFloor===1
      ? ['Cyber Lab','AI/ML Lab','Class 103','Class 104']
      : ['Data Sci','IoT Lab','Seminar','Staff Rm'];
    const rColors = ['#7c3aed','#7c3aed','#0891b2','#374151'];
    rooms.forEach((r,i) => {
      s += `<rect x="${650+i*40}" y="216" width="36" height="70" rx="2" fill="${rColors[i]}" opacity="0.85" stroke="white" stroke-width="1"/>`;
      s += `<text x="${668+i*40}" y="252" text-anchor="middle" fill="white" font-size="7" font-weight="600" font-family="system-ui">${r}</text>`;
    });
    s += `<rect x="810" y="216" width="20" height="70" rx="2" fill="#f59e0b" stroke="white" stroke-width="1"/>`;
    s += `<rect x="834" y="216" width="20" height="70" rx="2" fill="#6366f1" stroke="white" stroke-width="1"/>`;
  }
  s += `<text x="${SVG_W/2}" y="${SVG_H-8}" text-anchor="middle" fill="#9ca3af" font-size="8" font-family="system-ui">DEMO CAMPUS MAP – NOT TO SCALE</text>`;
  s += `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`;
}

function svgToLatLng(svgX, svgY) {
  const lat = NE[0] - (svgY / SVG_H) * (NE[0] - SW[0]);
  const lng = SW[1] + (svgX / SVG_W) * (NE[1] - SW[1]);
  return [lat, lng];
}

function makePinIcon(color, label = '') {
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3))">
      <div style="width:30px;height:30px;background:${color};border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg)"></div>
      ${label ? `<div style="margin-top:2px;background:${color};color:white;border-radius:4px;padding:2px 6px;font-size:9px;font-weight:700;white-space:nowrap">${label}</div>` : ''}
    </div>`,
    iconSize: [30, label ? 50 : 36],
    iconAnchor: [15, label ? 50 : 36],
  });
}

function FitCampus() {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(IMAGE_BOUNDS, { padding: [8, 8] });
    map.setMaxBounds(CAMPUS_BOUNDS.pad(0.25));
    map.setMinZoom(15);
  }, [map]);
  return null;
}

function FitRoute({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions?.length >= 2) {
      map.fitBounds(L.latLngBounds(positions), { padding: [70, 70] });
    }
  }, [positions, map]);
  return null;
}

function RecenterOn({ pos }) {
  const map = useMap();
  useEffect(() => {
    if (pos) map.panTo(pos, { animate: true, duration: 0.6 });
  }, [pos, map]);
  return null;
}

export default function MapView({ routePath, origin, destination, currentNodeId, userPos, recenterTrigger, activeFloor = 0 }) {
  const svgUrl = useMemo(() => buildCampusSVG(activeFloor), [activeFloor]);

  const routeLatLngs = useMemo(() => {
    if (!routePath?.length) return [];
    return routePath.map(p => NODE_SVG_POS[p.nodeId]).filter(Boolean).map(([x, y]) => svgToLatLng(x, y));
  }, [routePath]);

  const originLL  = useMemo(() => { const id = origin?.nodeId||origin?.id||origin?.buildingId; const p=NODE_SVG_POS[id]; return p?svgToLatLng(p[0],p[1]):null; }, [origin]);
  const destLL    = useMemo(() => { const id = destination?.nodeId||destination?.id||destination?.buildingId; const p=NODE_SVG_POS[id]; return p?svgToLatLng(p[0],p[1]):null; }, [destination]);
  const curLL     = useMemo(() => { const p=NODE_SVG_POS[currentNodeId]; return p?svgToLatLng(p[0],p[1]):null; }, [currentNodeId]);
  const recenterPos = recenterTrigger ? (userPos ? [userPos.lat, userPos.lng] : curLL) : null;

  return (
    <MapContainer center={CAMPUS_CENTER} zoom={17} style={{ width:'100%', height:'100%' }} zoomControl={false} maxBounds={CAMPUS_BOUNDS.pad(0.25)} minZoom={15} maxZoom={20}>
      <ImageOverlay url={svgUrl} bounds={IMAGE_BOUNDS} opacity={1} />
      <FitCampus />
      {routeLatLngs.length >= 2 && <FitRoute positions={routeLatLngs} />}
      {recenterPos && <RecenterOn pos={recenterPos} />}

      {/* Route */}
      {routeLatLngs.length >= 2 && (
        <>
          <Polyline positions={routeLatLngs} pathOptions={{ color:'#1d4ed8', weight:7, opacity:0.9, lineCap:'round', lineJoin:'round' }} />
          <Polyline positions={routeLatLngs} pathOptions={{ color:'#93c5fd', weight:3, opacity:0.8, lineCap:'round', dashArray:'12 8' }} />
        </>
      )}

      {originLL && <Marker position={originLL} icon={makePinIcon('#16a34a','Start')}><Tooltip direction="top" offset={[0,-52]}><span style={{fontSize:11,fontWeight:600}}>{origin?.name}</span></Tooltip></Marker>}
      {destLL   && <Marker position={destLL}   icon={makePinIcon('#dc2626','End')}><Tooltip direction="top" offset={[0,-52]}><span style={{fontSize:11,fontWeight:600}}>{destination?.name}</span></Tooltip></Marker>}

      {curLL && (
        <CircleMarker center={curLL} radius={13} pathOptions={{ color:'#1d4ed8', fillColor:'#3b82f6', fillOpacity:1, weight:3 }}>
          <Tooltip permanent direction="top" offset={[0,-17]}><span style={{fontSize:10,fontWeight:700}}>You</span></Tooltip>
        </CircleMarker>
      )}

      {userPos && (
        <CircleMarker center={[userPos.lat, userPos.lng]} radius={9} pathOptions={{ color:'#16a34a', fillColor:'#4ade80', fillOpacity:1, weight:3 }}>
          <Tooltip permanent direction="top" offset={[0,-13]}><span style={{fontSize:9}}>GPS</span></Tooltip>
        </CircleMarker>
      )}
    </MapContainer>
  );
}
