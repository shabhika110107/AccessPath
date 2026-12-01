// DEMO CAMPUS ARCHITECTURE – NOT TO SCALE
// Illustrative layout for Sri Eshwar College of Engineering.
// All building positions, dimensions and connections are sample data only.

const W = 900, H = 780;

// ── Colour palette ────────────────────────────────────────────────────────
const C = {
  ground:    '#e8ede8',
  boundary:  '#c5d5c5',
  road:      '#d4d0c8',
  roadLine:  '#f5f3ee',
  path:      '#ddd8cc',
  pathLine:  '#f0ede6',
  grass:     '#c8ddb0',
  grassDark: '#b8cd9e',
  water:     '#b8d4e8',
  academic:  '#3b6fd4',
  adminBld:  '#5a6a7a',
  library:   '#8b6914',
  amenity:   '#c0392b',
  medical:   '#e74c3c',
  hostel:    '#1a7a6e',
  sports:    '#27ae60',
  auditorium:'#7d3c98',
  innovation:'#d35400',
  parking:   '#7f8c8d',
  entrance:  '#27ae60',
  wall:      'rgba(0,0,0,0.12)',
  window:    'rgba(255,255,255,0.5)',
  shadow:    'rgba(0,0,0,0.08)',
};

function Building({ x, y, w, h, color, label, sublabel, rx = 4, windows = true, id, onClick }) {
  const cx = x + w / 2, cy = y + h / 2;
  const wRows = Math.floor(h / 18);
  const wCols = Math.floor(w / 16);
  return (
    <g onClick={() => onClick?.(id)} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      {/* Shadow */}
      <rect x={x + 3} y={y + 3} width={w} height={h} rx={rx} fill={C.shadow} />
      {/* Body */}
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={color} stroke="white" strokeWidth="1.5" />
      {/* Roof detail */}
      <rect x={x + 2} y={y + 2} width={w - 4} height={6} rx={rx - 1} fill="rgba(255,255,255,0.15)" />
      {/* Windows */}
      {windows && wRows > 1 && wCols > 1 && Array.from({ length: Math.min(wRows - 1, 3) }).map((_, r) =>
        Array.from({ length: Math.min(wCols - 1, 5) }).map((_, c) => (
          <rect
            key={`w${r}${c}`}
            x={x + 8 + c * 16}
            y={y + 14 + r * 16}
            width={8} height={10}
            rx={1}
            fill={C.window}
          />
        ))
      )}
      {/* Label */}
      <text x={cx} y={cy - (sublabel ? 6 : 0)} textAnchor="middle" dominantBaseline="middle"
        fill="white" fontSize={Math.min(11, w / label.length * 1.4)} fontWeight="700" fontFamily="system-ui">
        {label}
      </text>
      {sublabel && (
        <text x={cx} y={cy + 9} textAnchor="middle" dominantBaseline="middle"
          fill="rgba(255,255,255,0.8)" fontSize="8" fontFamily="system-ui">
          {sublabel}
        </text>
      )}
    </g>
  );
}

function Road({ d, wide = false }) {
  return (
    <>
      <path d={d} stroke={C.road} strokeWidth={wide ? 22 : 14} strokeLinecap="round" fill="none" />
      <path d={d} stroke={C.roadLine} strokeWidth={wide ? 14 : 8} strokeLinecap="round" fill="none" />
    </>
  );
}

function Pathway({ d }) {
  return (
    <>
      <path d={d} stroke={C.path} strokeWidth={10} strokeLinecap="round" fill="none" />
      <path d={d} stroke={C.pathLine} strokeWidth={5} strokeLinecap="round" fill="none" />
    </>
  );
}

export default function CampusArchSVG({ routeNodeIds = [], currentNodeId, originId, destId, activeFloor = 0, onBuildingClick }) {
  // Node SVG positions (exported for MapView use)
  const nodePos = NODE_SVG_POS;

  // Route polyline
  const routePts = routeNodeIds
    .map(id => nodePos[id])
    .filter(Boolean)
    .map(([x, y]) => `${x},${y}`)
    .join(' ');

  const curPos  = currentNodeId ? nodePos[currentNodeId] : null;
  const origPos = originId  ? nodePos[originId]  : null;
  const dstPos  = destId    ? nodePos[destId]    : null;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" style={{ background: C.ground }}>
      {/* Campus boundary */}
      <rect x="10" y="10" width={W - 20} height={H - 20} rx="12" fill={C.ground} stroke={C.boundary} strokeWidth="2" />

      {/* Green areas / lawns */}
      <ellipse cx="450" cy="420" rx="160" ry="100" fill={C.grass} opacity="0.6" />
      <rect x="300" y="50" width="300" height="80" rx="8" fill={C.grassDark} opacity="0.5" />
      <rect x="30" y="300" width="80" height="120" rx="6" fill={C.grass} opacity="0.5" />
      <rect x="790" y="300" width="80" height="120" rx="6" fill={C.grass} opacity="0.5" />
      <ellipse cx="450" cy="680" rx="80" ry="30" fill={C.grass} opacity="0.4" />

      {/* Parking lot markings */}
      <rect x="60" y="560" width="130" height="80" rx="4" fill="#c8c4b8" opacity="0.7" />
      {[0,1,2,3,4].map(i => <line key={i} x1={75 + i * 22} y1="565" x2={75 + i * 22} y2="635" stroke="white" strokeWidth="1.5" opacity="0.6" />)}

      {/* Main roads */}
      <Road d="M450,760 L450,640" wide />
      <Road d="M450,640 L450,500" wide />
      <Road d="M450,500 L450,380" />
      <Road d="M450,380 L450,260" />
      <Road d="M450,260 L450,140" />
      {/* Cross roads */}
      <Road d="M120,500 L780,500" />
      <Road d="M120,380 L780,380" />
      <Road d="M120,260 L780,260" />
      <Road d="M120,140 L780,140" />
      {/* Side roads */}
      <Road d="M120,140 L120,640" />
      <Road d="M780,140 L780,640" />
      {/* Hostel access */}
      <Road d="M60,600 L120,600" />
      <Road d="M780,600 L840,600" />

      {/* Walking pathways */}
      <Pathway d="M450,500 L200,500" />
      <Pathway d="M450,380 L200,380" />
      <Pathway d="M450,260 L200,260" />
      <Pathway d="M450,500 L700,500" />
      <Pathway d="M450,380 L700,380" />
      <Pathway d="M450,260 L700,260" />

      {/* ── Buildings ── */}

      {/* Main Entrance Gate */}
      <g onClick={() => onBuildingClick?.('main-entrance')} style={{ cursor: 'pointer' }}>
        <rect x="400" y="700" width="100" height="50" rx="4" fill={C.entrance} stroke="white" strokeWidth="2" />
        <rect x="395" y="695" width="10" height="60" rx="2" fill="#1a5c2a" />
        <rect x="495" y="695" width="10" height="60" rx="2" fill="#1a5c2a" />
        <text x="450" y="728" textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="10" fontWeight="700" fontFamily="system-ui">MAIN GATE</text>
      </g>

      {/* Parking */}
      <Building x={60} y={555} w={130} h={80} color={C.parking} label="Parking" sublabel="2W & 4W" id="parking" onClick={onBuildingClick} windows={false} />

      {/* Admin Block */}
      <Building x={340} y={510} w={220} h={70} color={C.adminBld} label="Administrative Block" id="admin" onClick={onBuildingClick} />

      {/* Amenity Centre */}
      <Building x={60} y={390} w={150} h={70} color={C.amenity} label="Amenity Centre" sublabel="Food Court" id="amenity" onClick={onBuildingClick} />

      {/* Medical Centre */}
      <Building x={690} y={395} w={130} h={65} color={C.medical} label="Medical Centre" id="medical" onClick={onBuildingClick} />

      {/* Central Library */}
      <Building x={660} y={300} w={160} h={75} color={C.library} label="Central Library" sublabel="2 Floors" id="library" onClick={onBuildingClick} />

      {/* Block B (ECE/EEE) */}
      <Building x={60} y={185} w={180} h={100} color={C.academic} label="Block B" sublabel="ECE · EEE · Mech" id="block-b" onClick={onBuildingClick} />

      {/* Block A (CSE/IT) */}
      <Building x={660} y={185} w={180} h={100} color={C.academic} label="Block A" sublabel="CSE · IT · Cyber" id="block-a" onClick={onBuildingClick} />

      {/* Block C (Civil/MBA) */}
      <Building x={310} y={175} w={280} h={90} color={C.academic} label="Block C" sublabel="Civil · Chemical · MBA" id="block-c" onClick={onBuildingClick} />

      {/* Auditorium */}
      <Building x={60} y={80} w={170} h={80} color={C.auditorium} label="Auditorium" sublabel="Main Hall" id="auditorium" onClick={onBuildingClick} />

      {/* CHE */}
      <Building x={660} y={100} w={130} h={60} color="#0891b2" label="CHE" sublabel="Higher Education" id="che" onClick={onBuildingClick} />

      {/* Ignite Hub */}
      <Building x={660} y={40} w={130} h={55} color={C.innovation} label="Ignite Hub" sublabel="Startup Lab" id="ignite" onClick={onBuildingClick} />

      {/* Sports Complex */}
      <Building x={280} y={40} w={260} h={80} color={C.sports} label="Sports Complex" sublabel="Indoor · Outdoor" id="sports" onClick={onBuildingClick} />

      {/* Boys Hostel */}
      <Building x={30} y={560} w={25} h={100} color={C.hostel} label="" id="hostel-boys" onClick={onBuildingClick} windows={false} />
      <text x="42" y="615" textAnchor="middle" fill={C.hostel} fontSize="8" fontWeight="700" fontFamily="system-ui" transform="rotate(-90,42,615)">Boys Hostel</text>

      {/* Girls Hostel */}
      <Building x={845} y={560} w={25} h={100} color={C.hostel} label="" id="hostel-girls" onClick={onBuildingClick} windows={false} />
      <text x="857" y="615" textAnchor="middle" fill={C.hostel} fontSize="8" fontWeight="700" fontFamily="system-ui" transform="rotate(90,857,615)">Girls Hostel</text>

      {/* ── Floor plan overlay for active building ── */}
      {activeFloor > 0 && (
        <g opacity="0.92">
          <rect x="640" y="175" width="220" height="120" rx="6" fill="white" stroke={C.academic} strokeWidth="2" />
          <text x="750" y="192" textAnchor="middle" fill={C.academic} fontSize="9" fontWeight="700" fontFamily="system-ui">Block A – Floor {activeFloor}</text>
          {/* Corridor */}
          <rect x="650" y="200" width="200" height="12" rx="2" fill="#e0e8f8" stroke={C.academic} strokeWidth="0.5" />
          <text x="750" y="207" textAnchor="middle" fill={C.academic} fontSize="7" fontFamily="system-ui">Corridor</text>
          {/* Rooms */}
          {[
            { x: 650, label: activeFloor === 1 ? 'Cyber Lab' : 'Data Sci', color: '#7c3aed' },
            { x: 690, label: activeFloor === 1 ? 'AI/ML Lab' : 'IoT Lab', color: '#7c3aed' },
            { x: 730, label: activeFloor === 1 ? 'Class 103' : 'Seminar', color: '#0891b2' },
            { x: 770, label: activeFloor === 1 ? 'Class 104' : 'Staff Rm', color: '#374151' },
          ].map((r, i) => (
            <g key={i}>
              <rect x={r.x} y={216} width={36} height={70} rx="2" fill={r.color} opacity="0.85" stroke="white" strokeWidth="1" />
              <text x={r.x + 18} y={252} textAnchor="middle" fill="white" fontSize="7" fontWeight="600" fontFamily="system-ui">{r.label}</text>
            </g>
          ))}
          {/* Stairs */}
          <rect x="810" y="216" width="20" height="70" rx="2" fill="#f59e0b" stroke="white" strokeWidth="1" />
          <text x="820" y="252" textAnchor="middle" fill="white" fontSize="7" fontWeight="700" fontFamily="system-ui" transform="rotate(-90,820,252)">STAIRS</text>
          {/* Elevator */}
          <rect x="834" y="216" width="20" height="70" rx="2" fill="#6366f1" stroke="white" strokeWidth="1" />
          <text x="844" y="252" textAnchor="middle" fill="white" fontSize="7" fontWeight="700" fontFamily="system-ui" transform="rotate(-90,844,252)">LIFT</text>
        </g>
      )}

      {/* ── Route overlay ── */}
      {routePts && (
        <>
          <polyline points={routePts} fill="none" stroke="#1d4ed8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          <polyline points={routePts} fill="none" stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10 7" opacity="0.85" />
        </>
      )}

      {/* Origin marker */}
      {origPos && (
        <g>
          <circle cx={origPos[0]} cy={origPos[1]} r="12" fill="#16a34a" stroke="white" strokeWidth="3" />
          <text x={origPos[0]} y={origPos[1] + 1} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="9" fontWeight="800">S</text>
          <text x={origPos[0]} y={origPos[1] - 20} textAnchor="middle" fill="#16a34a" fontSize="9" fontWeight="700" fontFamily="system-ui">START</text>
        </g>
      )}

      {/* Destination marker */}
      {dstPos && (
        <g>
          <circle cx={dstPos[0]} cy={dstPos[1]} r="12" fill="#dc2626" stroke="white" strokeWidth="3" />
          <text x={dstPos[0]} y={dstPos[1] + 1} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="9" fontWeight="800">D</text>
          <text x={dstPos[0]} y={dstPos[1] - 20} textAnchor="middle" fill="#dc2626" fontSize="9" fontWeight="700" fontFamily="system-ui">DEST</text>
        </g>
      )}

      {/* Current position */}
      {curPos && (
        <g>
          <circle cx={curPos[0]} cy={curPos[1]} r="16" fill="#2563eb" opacity="0.2" />
          <circle cx={curPos[0]} cy={curPos[1]} r="9" fill="#2563eb" stroke="white" strokeWidth="3" />
          <circle cx={curPos[0]} cy={curPos[1]} r="3" fill="white" />
        </g>
      )}

      {/* Watermark */}
      <text x={W / 2} y={H - 8} textAnchor="middle" fill="#9ca3af" fontSize="8" fontFamily="system-ui">
        DEMO CAMPUS MAP – NOT TO SCALE · Sri Eshwar College of Engineering · Illustrative data only
      </text>
    </svg>
  );
}

// Exported node positions for MapView lat/lng conversion
export const NODE_SVG_POS = {
  'main-entrance':  [450, 725], 'parking':        [125, 595], 'main-path-1':    [450, 640],
  'main-path-2':    [450, 500], 'admin':          [450, 545], 'amenity':        [135, 425],
  'medical':        [755, 427], 'library':        [740, 337], 'cross-path-1':   [450, 380],
  'block-a-entry':  [750, 285], 'block-b-entry':  [150, 285], 'block-c-entry':  [450, 265],
  'che':            [725, 130], 'ignite':         [725, 67],  'auditorium':     [145, 120],
  'sports':         [410, 80],  'hostel-boys':    [42, 610],  'hostel-girls':   [857, 610],
  // Block A indoor
  'a-g-lobby':      [750, 295], 'a-g-corridor':   [750, 310], 'a-g-101':        [770, 310],
  'a-g-102':        [730, 310], 'a-g-103':        [750, 325], 'a-stairs-g':     [760, 300],
  'a-elevator-g':   [740, 300], 'a-1-lobby':      [750, 295], 'a-1-corridor':   [750, 310],
  'a-1-101':        [770, 310], 'a-1-102':        [730, 310], 'a-1-103':        [770, 325],
  'a-1-104':        [730, 325], 'a-stairs-1':     [760, 300], 'a-elevator-1':   [740, 300],
  'a-2-lobby':      [750, 295], 'a-2-corridor':   [750, 310], 'a-2-201':        [770, 310],
  'a-2-202':        [730, 310], 'a-2-203':        [750, 325], 'a-stairs-2':     [760, 300],
  'a-elevator-2':   [740, 300],
  // Block B indoor
  'b-g-lobby':      [150, 295], 'b-g-corridor':   [150, 310], 'b-g-101':        [170, 310],
  'b-g-102':        [130, 310], 'b-stairs-g':     [160, 300], 'b-1-lobby':      [150, 295],
  'b-1-corridor':   [150, 310], 'b-1-101':        [170, 310], 'b-1-102':        [130, 310],
  'b-stairs-1':     [160, 300],
  // Library
  'lib-g-lobby':    [740, 340], 'lib-g-reading':  [740, 355], 'lib-stairs-g':   [750, 345],
  'lib-1-lobby':    [740, 340], 'lib-1-digital':  [740, 355], 'lib-stairs-1':   [750, 345],
  // Admin
  'adm-g-lobby':    [450, 545], 'adm-g-principal':[470, 545], 'adm-g-registrar':[430, 545],
};
