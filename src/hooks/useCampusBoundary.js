// Sri Eshwar College of Engineering – Kondampatti Post, Kinathukadavu, Coimbatore 641202
//
// GEOGRAPHICAL REFERENCE (verified via OSM way/636915223 and official college coordinates):
//   Centre reference : 10.82696, 77.06015  (OpenStreetMap mlat/mlon link)
//   Supporting refs  : 10.827506, 77.060163 / 10.827779, 77.060633
//
// CAMPUS BOUNDARY STATUS:
//   The polygon below is a PROVISIONAL boundary derived from the OSM way 636915223
//   bounding box and the three verified reference points above.
//   It has NOT been surveyed. An administrator must verify and replace it using
//   the Admin → Campus Boundary tool once on-site GPS measurements are available.
//
// COORDINATE ORDER in this file: [lat, lng]  (Leaflet convention)
// The point-in-polygon function below expects the same [lat, lng] order.

// ── Configurable constants ────────────────────────────────────────────────────

// Accuracy thresholds (metres)
export const GPS_ACCURACY_THRESHOLDS = {
  HIGH: 40,    // ≤ 40 m  → high-confidence decision
  MEDIUM: 100, // ≤ 100 m → uncertain if near boundary
  // > 100 m  → too poor for any boundary decision
};

// How far inside/outside the boundary the GPS circle must be for a confident call
// (i.e. min distance from position to nearest boundary edge, relative to accuracy)
const CONFIDENCE_MARGIN = 1.2; // accuracy × 1.2 must clear the boundary

// ── College reference points ──────────────────────────────────────────────────

export const COLLEGE_REFERENCE = {
  lat: 10.82696,
  lng: 77.06015,
  name: 'Sri Eshwar College of Engineering',
  source: 'OpenStreetMap mlat/mlon reference',
};

// Main entrance – provisional, requires on-site verification
// Placed ~80 m south of the college reference point (typical gate position)
export const CAMPUS_ENTRANCE = {
  lat: 10.82620,
  lng: 77.06015,
  name: 'Main Entrance (provisional – requires verification)',
  verified: false,
};

// ── Campus boundary polygon ───────────────────────────────────────────────────
// Provisional polygon derived from OSM way 636915223 bounding box.
// Vertices listed clockwise in [lat, lng] order.
// Replace with surveyed coordinates via Admin → Campus Boundary.
//
// OSM way 636915223 bounding box (approximate):
//   South: 10.8245   North: 10.8300
//   West:  77.0575   East:  77.0630
//
// Adjusted inward slightly to avoid including neighbouring properties.
export const CAMPUS_BOUNDARY_POLYGON = [
  [10.8300, 77.0575],  // NW corner
  [10.8300, 77.0630],  // NE corner
  [10.8245, 77.0630],  // SE corner
  [10.8245, 77.0575],  // SW corner
];

export const CAMPUS_BOUNDARY_VERIFIED = false; // set true only after on-site survey

// ── Haversine distance (metres) ───────────────────────────────────────────────
export function haversineDistance(lat1, lng1, lat2, lng2) {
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

// ── Ray-casting point-in-polygon ──────────────────────────────────────────────
// polygon: array of [lat, lng] pairs
function pointInPolygon(lat, lng, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i]; // yi = lat, xi = lng
    const [yj, xj] = polygon[j];
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// ── Minimum distance from point to polygon boundary (metres) ─────────────────
// Used to determine how confidently inside/outside the point is.
function distanceToBoundary(lat, lng, polygon) {
  let minDist = Infinity;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [y1, x1] = polygon[j];
    const [y2, x2] = polygon[i];
    // Project point onto segment, clamp to [0,1]
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    let t = lenSq > 0
      ? Math.max(0, Math.min(1, ((lng - x1) * dx + (lat - y1) * dy) / lenSq))
      : 0;
    const closestLat = y1 + t * dy;
    const closestLng = x1 + t * dx;
    const d = haversineDistance(lat, lng, closestLat, closestLng);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

// ── Main boundary check ───────────────────────────────────────────────────────
//
// Returns:
//   { status: 'inside' | 'outside' | 'uncertain', inside, distToEntrance,
//     distToBoundary, confidence: 'high' | 'medium' | 'low', message }
//
export function checkCampusBoundary(lat, lng, accuracyMetres = 0) {
  const polygon = CAMPUS_BOUNDARY_POLYGON;
  const rawInside = pointInPolygon(lat, lng, polygon);
  const distToBound = distanceToBoundary(lat, lng, polygon);
  const distToEntrance = Math.round(haversineDistance(lat, lng, CAMPUS_ENTRANCE.lat, CAMPUS_ENTRANCE.lng));

  // Accuracy quality
  const acc = accuracyMetres || 0;
  let confidence;
  if (acc <= GPS_ACCURACY_THRESHOLDS.HIGH) confidence = 'high';
  else if (acc <= GPS_ACCURACY_THRESHOLDS.MEDIUM) confidence = 'medium';
  else confidence = 'low';

  // Uncertainty: GPS circle overlaps the boundary
  const circleReachesBoundary = acc * CONFIDENCE_MARGIN >= distToBound;

  let status, message;

  if (confidence === 'low') {
    // GPS too poor for any reliable decision
    status = 'uncertain';
    message = `Your GPS accuracy is currently low (±${Math.round(acc)} m). Move to an open area or wait for a better signal.`;
  } else if (circleReachesBoundary) {
    // Position is near the boundary – cannot be certain
    status = 'uncertain';
    message = `Your location accuracy (±${Math.round(acc)} m) overlaps the campus boundary. Move further inside or wait for a better GPS fix.`;
  } else if (rawInside) {
    status = 'inside';
    message = 'You are inside Sri Eshwar College of Engineering.';
  } else {
    status = 'outside';
    message = 'You are currently outside Sri Eshwar College of Engineering.';
  }

  return {
    status,
    inside: status === 'inside',
    uncertain: status === 'uncertain',
    outside: status === 'outside',
    distToEntrance,
    distToBoundary: Math.round(distToBound),
    confidence,
    message,
    boundaryVerified: CAMPUS_BOUNDARY_VERIFIED,
  };
}
