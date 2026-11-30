// Campus SVG map – illustrative layout, NOT TO SCALE
// All building positions are sample data for demonstration only.

export const CAMPUS_SVG_WIDTH = 800;
export const CAMPUS_SVG_HEIGHT = 700;

// Map SVG coordinate space to lat/lng for Leaflet integration
// SVG origin (0,0) = top-left of campus bounding box
export const SVG_BOUNDS = {
  topLeft:     [11.0368, 76.9998],
  bottomRight: [11.0318, 77.0048],
};

export default function CampusSVG({ routePathIds = [], currentNodeId = null, originId = null, destId = null, onBuildingClick }) {
  const buildings = [
    // id, label, x, y, w, h, color, rx
    { id: 'main-entrance', label: 'Main Gate', x: 355, y: 620, w: 90, h: 40, color: '#16a34a', rx: 8 },
    { id: 'parking',       label: 'Parking',   x: 100, y: 560, w: 110, h: 50, color: '#9ca3af', rx: 6 },
    { id: 'admin',         label: 'Admin Block', x: 320, y: 490, w: 160, h: 55, color: '#374151', rx: 8 },
    { id: 'amenity',       label: 'Amenity Centre', x: 80, y: 420, w: 130, h: 55, color: '#dc2626', rx: 8 },
    { id: 'medical',       label: 'Medical Centre', x: 590, y: 430, w: 120, h: 50, color: '#dc2626', rx: 8 },
    { id: 'library',       label: 'Central Library', x: 560, y: 340, w: 140, h: 60, color: '#b45309', rx: 8 },
    { id: 'block-b',       label: 'Block B\n(ECE/EEE)', x: 80, y: 230, w: 150, h: 80, color: '#2563eb', rx: 10 },
    { id: 'block-a',       label: 'Block A\n(CSE/IT)', x: 570, y: 230, w: 150, h: 80, color: '#2563eb', rx: 10 },
    { id: 'block-c',       label: 'Block C\n(Civil/MBA)', x: 310, y: 180, w: 180, h: 70, color: '#2563eb', rx: 10 },
    { id: 'auditorium',    label: 'Auditorium', x: 80, y: 120, w: 140, h: 60, color: '#9333ea', rx: 10 },
    { id: 'che',           label: 'CHE', x: 580, y: 140, w: 110, h: 50, color: '#0891b2', rx: 8 },
    { id: 'ignite',        label: 'Ignite Hub', x: 580, y: 80, w: 110, h: 50, color: '#ea580c', rx: 8 },
    { id: 'sports',        label: 'Sports Complex', x: 300, y: 60, w: 200, h: 60, color: '#15803d', rx: 10 },
    { id: 'hostel-boys',   label: "Boys' Hostel", x: 30, y: 560, w: 60, h: 80, color: '#0f766e', rx: 8 },
    { id: 'hostel-girls',  label: "Girls' Hostel", x: 710, y: 560, w: 60, h: 80, color: '#0f766e', rx: 8 },
  ];

  // Main pathways (SVG lines)
  const paths = [
    // Main road from gate
    { d: 'M400,620 L400,490' },
    { d: 'M400,490 L400,360' },
    { d: 'M400,360 L400,250' },
    { d: 'M400,250 L400,130' },
    // Cross paths
    { d: 'M155,490 L645,490' },
    { d: 'M155,360 L645,360' },
    { d: 'M155,250 L645,250' },
    { d: 'M155,130 L645,130' },
    // Vertical side paths
    { d: 'M155,130 L155,620' },
    { d: 'M645,130 L645,620' },
    // Hostel paths
    { d: 'M60,560 L155,560' },
    { d: 'M645,560 L740,560' },
  ];

  // Node positions for route overlay (matches graphData node IDs)
  const nodePos = {
    'main-entrance':  [400, 640],
    'parking':        [155, 585],
    'main-path-1':    [400, 560],
    'main-path-2':    [400, 490],
    'admin':          [400, 490],
    'amenity':        [145, 447],
    'medical':        [650, 455],
    'library':        [630, 370],
    'cross-path-1':   [400, 360],
    'block-a-entry':  [645, 270],
    'block-b-entry':  [155, 270],
    'block-c-entry':  [400, 215],
    'che':            [635, 165],
    'ignite':         [635, 105],
    'auditorium':     [150, 150],
    'sports':         [400, 90],
    'hostel-boys':    [60, 600],
    'hostel-girls':   [740, 600],
    // Block A indoor
    'a-g-lobby':      [645, 280], 'a-g-corridor': [645, 295], 'a-g-101': [660, 295],
    'a-g-102':        [630, 295], 'a-g-103':      [645, 310],
    'a-stairs-g':     [655, 285], 'a-elevator-g': [635, 285],
    'a-1-lobby':      [645, 280], 'a-1-corridor': [645, 295], 'a-1-101': [660, 295],
    'a-1-102':        [630, 295], 'a-1-103':      [660, 310], 'a-1-104': [630, 310],
    'a-stairs-1':     [655, 285], 'a-elevator-1': [635, 285],
    'a-2-lobby':      [645, 280], 'a-2-corridor': [645, 295], 'a-2-201': [660, 295],
    'a-2-202':        [630, 295], 'a-2-203':      [645, 310],
    'a-stairs-2':     [655, 285], 'a-elevator-2': [635, 285],
    // Block B indoor
    'b-g-lobby':      [155, 280], 'b-g-corridor': [155, 295], 'b-g-101': [170, 295],
    'b-g-102':        [140, 295], 'b-stairs-g':   [165, 285],
    'b-1-lobby':      [155, 280], 'b-1-corridor': [155, 295], 'b-1-101': [170, 295],
    'b-1-102':        [140, 295], 'b-stairs-1':   [165, 285],
    // Library indoor
    'lib-g-lobby':    [630, 370], 'lib-g-reading': [630, 385], 'lib-stairs-g': [640, 375],
    'lib-1-lobby':    [630, 370], 'lib-1-digital': [630, 385], 'lib-stairs-1': [640, 375],
    // Admin indoor
    'adm-g-lobby':    [400, 500], 'adm-g-principal': [415, 500], 'adm-g-registrar': [385, 500],
  };

  // Build route polyline points
  const routePoints = routePathIds
    .map(id => nodePos[id])
    .filter(Boolean)
    .map(([x, y]) => `${x},${y}`)
    .join(' ');

  const currentPos = currentNodeId ? nodePos[currentNodeId] : null;
  const originPos  = originId  ? nodePos[originId]  : null;
  const destPos    = destId    ? nodePos[destId]    : null;

  return (
    <svg
      viewBox={`0 0 ${CAMPUS_SVG_WIDTH} ${CAMPUS_SVG_HEIGHT}`}
      className="w-full h-full"
      style={{ background: '#f0f4f0' }}
    >
      {/* Campus boundary */}
      <rect x="20" y="20" width="760" height="660" rx="16" fill="#e8f0e8" stroke="#c8d8c8" strokeWidth="2" />

      {/* Green areas */}
      <ellipse cx="400" cy="400" rx="180" ry="120" fill="#d4edda" opacity="0.4" />
      <rect x="280" y="55" width="240" height="70" rx="8" fill="#bbf7d0" opacity="0.5" />

      {/* Pathways */}
      {paths.map((p, i) => (
        <path key={i} d={p.d} stroke="#d1d5db" strokeWidth="14" strokeLinecap="round" fill="none" />
      ))}
      {paths.map((p, i) => (
        <path key={`c${i}`} d={p.d} stroke="#f9fafb" strokeWidth="8" strokeLinecap="round" fill="none" />
      ))}

      {/* Buildings */}
      {buildings.map(b => (
        <g key={b.id} onClick={() => onBuildingClick?.(b.id)} style={{ cursor: 'pointer' }}>
          <rect
            x={b.x} y={b.y} width={b.w} height={b.h}
            rx={b.rx}
            fill={b.color}
            opacity={0.9}
            stroke="white"
            strokeWidth="2"
          />
          {b.label.split('\n').map((line, li) => (
            <text
              key={li}
              x={b.x + b.w / 2}
              y={b.y + b.h / 2 + (li - (b.label.split('\n').length - 1) / 2) * 13}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="white"
              fontSize="10"
              fontWeight="600"
              fontFamily="system-ui, sans-serif"
            >
              {line}
            </text>
          ))}
        </g>
      ))}

      {/* Route polyline */}
      {routePoints && (
        <>
          <polyline points={routePoints} fill="none" stroke="#1d4ed8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          <polyline points={routePoints} fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="8 6" opacity="0.8" />
        </>
      )}

      {/* Origin marker */}
      {originPos && (
        <g>
          <circle cx={originPos[0]} cy={originPos[1]} r="10" fill="#16a34a" stroke="white" strokeWidth="3" />
          <text x={originPos[0]} y={originPos[1] - 16} textAnchor="middle" fill="#16a34a" fontSize="9" fontWeight="700" fontFamily="system-ui">START</text>
        </g>
      )}

      {/* Destination marker */}
      {destPos && (
        <g>
          <circle cx={destPos[0]} cy={destPos[1]} r="10" fill="#dc2626" stroke="white" strokeWidth="3" />
          <text x={destPos[0]} y={destPos[1] - 16} textAnchor="middle" fill="#dc2626" fontSize="9" fontWeight="700" fontFamily="system-ui">END</text>
        </g>
      )}

      {/* Current position (navigation) */}
      {currentPos && (
        <g>
          <circle cx={currentPos[0]} cy={currentPos[1]} r="14" fill="#2563eb" opacity="0.2" />
          <circle cx={currentPos[0]} cy={currentPos[1]} r="8" fill="#2563eb" stroke="white" strokeWidth="3" />
        </g>
      )}

      {/* Watermark */}
      <text x="400" y="688" textAnchor="middle" fill="#9ca3af" fontSize="9" fontFamily="system-ui">
        DEMO CAMPUS MAP – NOT TO SCALE · Sri Eshwar College of Engineering
      </text>
    </svg>
  );
}
