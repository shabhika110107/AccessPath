import { useEffect, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, CircleMarker, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { buildings, categoryConfig } from '../data/campusData.js';
import { nodes } from '../data/graphData.js';

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function makeIcon(color, size = 28) {
  return L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;background:${color};border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function makePinIcon(color, label = '') {
  return L.divIcon({
    className: '',
    html: `<div style="position:relative;display:flex;flex-direction:column;align-items:center">
      <div style="width:32px;height:32px;background:${color};border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>
      ${label ? `<div style="margin-top:2px;background:white;border-radius:4px;padding:1px 4px;font-size:10px;font-weight:600;color:${color};white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,0.2)">${label}</div>` : ''}
    </div>`,
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -42],
  });
}

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions?.length >= 2) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [60, 60] });
    }
  }, [positions, map]);
  return null;
}

function RecenterMap({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, zoom || map.getZoom());
  }, [center, zoom, map]);
  return null;
}

export default function MapView({
  routePath,
  origin,
  destination,
  currentNodeIndex,
  userLocation,
  onBuildingClick,
  center,
  zoom,
}) {
  const CAMPUS_CENTER = [11.0340, 77.0020];

  // Build route lat/lng array from path nodes
  const routeLatLngs = useMemo(() => {
    if (!routePath?.length) return [];
    return routePath
      .map(p => nodes[p.nodeId])
      .filter(n => n?.lat && n?.lng)
      .map(n => [n.lat, n.lng]);
  }, [routePath]);

  // Current position marker
  const currentNode = routePath && currentNodeIndex != null ? nodes[routePath[currentNodeIndex]?.nodeId] : null;

  // Fit bounds to route
  const fitPositions = routeLatLngs.length >= 2 ? routeLatLngs : null;

  return (
    <MapContainer
      center={CAMPUS_CENTER}
      zoom={17}
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {fitPositions && <FitBounds positions={fitPositions} />}
      {center && <RecenterMap center={center} zoom={zoom} />}

      {/* Campus building markers */}
      {buildings.map(b => (
        <Marker
          key={b.id}
          position={[b.lat, b.lng]}
          icon={makePinIcon(categoryConfig[b.category]?.color || '#2563eb')}
          eventHandlers={{ click: () => onBuildingClick?.(b) }}
        >
          <Tooltip permanent={false} direction="top" offset={[0, -44]}>
            <span className="text-xs font-medium">{b.shortName}</span>
          </Tooltip>
          <Popup>
            <div className="text-sm">
              <p className="font-semibold">{b.name}</p>
              <p className="text-gray-500 text-xs">{categoryConfig[b.category]?.label}</p>
              {b.description && <p className="text-gray-600 text-xs mt-1">{b.description}</p>}
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Route polyline */}
      {routeLatLngs.length >= 2 && (
        <Polyline
          positions={routeLatLngs}
          pathOptions={{ color: '#2563eb', weight: 6, opacity: 0.85, lineCap: 'round', lineJoin: 'round', dashArray: null }}
        />
      )}

      {/* Origin marker */}
      {origin?.lat && origin?.lng && (
        <Marker position={[origin.lat, origin.lng]} icon={makePinIcon('#16a34a', 'Start')}>
          <Popup><p className="text-sm font-semibold text-green-700">{origin.name}</p></Popup>
        </Marker>
      )}

      {/* Destination marker */}
      {destination?.lat && destination?.lng && (
        <Marker position={[destination.lat, destination.lng]} icon={makePinIcon('#dc2626', 'End')}>
          <Popup><p className="text-sm font-semibold text-red-700">{destination.name}</p></Popup>
        </Marker>
      )}

      {/* Live navigation current position */}
      {currentNode?.lat && currentNode?.lng && (
        <CircleMarker
          center={[currentNode.lat, currentNode.lng]}
          radius={10}
          pathOptions={{ color: '#2563eb', fillColor: '#60a5fa', fillOpacity: 1, weight: 3 }}
        >
          <Tooltip permanent direction="top" offset={[0, -14]}>
            <span className="text-xs">You are here</span>
          </Tooltip>
        </CircleMarker>
      )}

      {/* User GPS location */}
      {userLocation && (
        <CircleMarker
          center={[userLocation.lat, userLocation.lng]}
          radius={8}
          pathOptions={{ color: '#16a34a', fillColor: '#4ade80', fillOpacity: 1, weight: 3 }}
        >
          <Tooltip permanent direction="top" offset={[0, -12]}>
            <span className="text-xs">GPS Location</span>
          </Tooltip>
        </CircleMarker>
      )}

      {/* Demo watermark */}
      <div
        style={{
          position: 'absolute', bottom: 30, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(255,255,255,0.85)', padding: '3px 10px', borderRadius: 6,
          fontSize: 10, color: '#6b7280', zIndex: 1000, pointerEvents: 'none', whiteSpace: 'nowrap',
        }}
      >
        DEMO CAMPUS MAP – NOT TO SCALE
      </div>
    </MapContainer>
  );
}
