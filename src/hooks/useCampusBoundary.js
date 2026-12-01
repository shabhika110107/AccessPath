// DEMO CAMPUS BOUNDARY – NOT TO SCALE
// These coordinates are illustrative sample data for Sri Eshwar College of Engineering.
// Replace with verified GPS survey coordinates before production use.

export const CAMPUS_BOUNDARY_POLYGON = [
  [11.0315, 76.9995],
  [11.0315, 77.0052],
  [11.0372, 77.0052],
  [11.0372, 76.9995],
];

export const CAMPUS_ENTRANCE = { lat: 11.0340, lng: 77.0020, name: 'Main Entrance' };

// Ray-casting point-in-polygon
function pointInPolygon(lat, lng, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i];
    const [yj, xj] = polygon[j];
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function checkCampusBoundary(lat, lng) {
  const inside = pointInPolygon(lat, lng, CAMPUS_BOUNDARY_POLYGON);
  const distToEntrance = haversine(lat, lng, CAMPUS_ENTRANCE.lat, CAMPUS_ENTRANCE.lng);
  return {
    inside,
    distToEntrance: Math.round(distToEntrance),
  };
}
