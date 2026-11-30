// DEMO GRAPH DATA – NOT TO SCALE
// Navigation graph for Sri Eshwar College of Engineering sample campus.
// All coordinates, distances and connections are illustrative only.

export const nodes = {
  // ── Outdoor pathway nodes ──────────────────────────────────────────────
  'main-entrance':    { id: 'main-entrance',    name: 'Main Entrance',           x: 400, y: 520, lat: 11.0340, lng: 77.0020, buildingId: 'main-entrance', floor: 0, type: 'entrance' },
  'parking':          { id: 'parking',          name: 'Parking Area',            x: 380, y: 460, lat: 11.0333, lng: 77.0022, buildingId: 'parking',       floor: 0, type: 'outdoor' },
  'main-path-1':      { id: 'main-path-1',      name: 'Main Pathway Junction',   x: 400, y: 420, lat: 11.0336, lng: 77.0020, buildingId: null,            floor: 0, type: 'junction' },
  'main-path-2':      { id: 'main-path-2',      name: 'Central Pathway',         x: 400, y: 360, lat: 11.0339, lng: 77.0020, buildingId: null,            floor: 0, type: 'junction' },
  'admin':            { id: 'admin',            name: 'Administrative Block',    x: 400, y: 310, lat: 11.0342, lng: 77.0018, buildingId: 'admin',         floor: 0, type: 'building' },
  'amenity':          { id: 'amenity',          name: 'Amenity Centre',          x: 310, y: 400, lat: 11.0335, lng: 77.0015, buildingId: 'amenity',       floor: 0, type: 'building' },
  'medical':          { id: 'medical',          name: 'Medical Centre',          x: 490, y: 390, lat: 11.0337, lng: 77.0028, buildingId: 'medical',       floor: 0, type: 'building' },
  'library':          { id: 'library',          name: 'Central Library',         x: 490, y: 310, lat: 11.0343, lng: 77.0030, buildingId: 'library',       floor: 0, type: 'building' },
  'cross-path-1':     { id: 'cross-path-1',     name: 'Cross Junction',          x: 400, y: 260, lat: 11.0345, lng: 77.0020, buildingId: null,            floor: 0, type: 'junction' },
  'block-a-entry':    { id: 'block-a-entry',    name: 'Block A Entrance',        x: 490, y: 240, lat: 11.0348, lng: 77.0025, buildingId: 'block-a',       floor: 0, type: 'entrance' },
  'block-b-entry':    { id: 'block-b-entry',    name: 'Block B Entrance',        x: 310, y: 240, lat: 11.0348, lng: 77.0010, buildingId: 'block-b',       floor: 0, type: 'entrance' },
  'block-c-entry':    { id: 'block-c-entry',    name: 'Block C Entrance',        x: 400, y: 200, lat: 11.0355, lng: 77.0018, buildingId: 'block-c',       floor: 0, type: 'entrance' },
  'che':              { id: 'che',              name: 'Centre for Higher Education', x: 530, y: 270, lat: 11.0345, lng: 77.0035, buildingId: 'che',       floor: 0, type: 'building' },
  'ignite':           { id: 'ignite',           name: 'Ignite Startup Accelerator', x: 510, y: 220, lat: 11.0350, lng: 77.0030, buildingId: 'ignite',    floor: 0, type: 'building' },
  'auditorium':       { id: 'auditorium',       name: 'Auditorium',              x: 290, y: 210, lat: 11.0352, lng: 77.0005, buildingId: 'auditorium',    floor: 0, type: 'building' },
  'sports':           { id: 'sports',           name: 'Sports Complex',          x: 490, y: 170, lat: 11.0360, lng: 77.0030, buildingId: 'sports',        floor: 0, type: 'building' },
  'hostel-boys':      { id: 'hostel-boys',      name: "Boys' Hostel",            x: 250, y: 460, lat: 11.0328, lng: 77.0005, buildingId: 'hostel-boys',   floor: 0, type: 'building' },
  'hostel-girls':     { id: 'hostel-girls',     name: "Girls' Hostel",           x: 550, y: 460, lat: 11.0328, lng: 77.0035, buildingId: 'hostel-girls',  floor: 0, type: 'building' },

  // ── Block A indoor nodes ───────────────────────────────────────────────
  'a-g-lobby':        { id: 'a-g-lobby',        name: 'Block A Ground Lobby',    x: 490, y: 250, buildingId: 'block-a', floor: 0, type: 'corridor' },
  'a-g-corridor':     { id: 'a-g-corridor',     name: 'Block A Ground Corridor', x: 490, y: 270, buildingId: 'block-a', floor: 0, type: 'corridor' },
  'a-g-101':          { id: 'a-g-101',          name: 'CSE Department Office',   x: 510, y: 270, buildingId: 'block-a', floor: 0, type: 'room' },
  'a-g-102':          { id: 'a-g-102',          name: 'Computer Lab 1',          x: 470, y: 270, buildingId: 'block-a', floor: 0, type: 'room' },
  'a-g-103':          { id: 'a-g-103',          name: 'Computer Lab 2',          x: 490, y: 290, buildingId: 'block-a', floor: 0, type: 'room' },
  'a-stairs-g':       { id: 'a-stairs-g',       name: 'Block A Stairs (Ground)', x: 500, y: 260, buildingId: 'block-a', floor: 0, type: 'stairs' },
  'a-elevator-g':     { id: 'a-elevator-g',     name: 'Block A Elevator (Ground)', x: 480, y: 260, buildingId: 'block-a', floor: 0, type: 'elevator' },

  'a-1-lobby':        { id: 'a-1-lobby',        name: 'Block A Floor 1 Lobby',   x: 490, y: 250, buildingId: 'block-a', floor: 1, type: 'corridor' },
  'a-1-corridor':     { id: 'a-1-corridor',     name: 'Block A Floor 1 Corridor',x: 490, y: 270, buildingId: 'block-a', floor: 1, type: 'corridor' },
  'a-1-101':          { id: 'a-1-101',          name: 'Cybersecurity Laboratory',x: 510, y: 270, buildingId: 'block-a', floor: 1, type: 'room' },
  'a-1-102':          { id: 'a-1-102',          name: 'AI & ML Laboratory',      x: 470, y: 270, buildingId: 'block-a', floor: 1, type: 'room' },
  'a-1-103':          { id: 'a-1-103',          name: 'Classroom A-103',         x: 510, y: 290, buildingId: 'block-a', floor: 1, type: 'room' },
  'a-1-104':          { id: 'a-1-104',          name: 'Classroom A-104',         x: 470, y: 290, buildingId: 'block-a', floor: 1, type: 'room' },
  'a-stairs-1':       { id: 'a-stairs-1',       name: 'Block A Stairs (Floor 1)',x: 500, y: 260, buildingId: 'block-a', floor: 1, type: 'stairs' },
  'a-elevator-1':     { id: 'a-elevator-1',     name: 'Block A Elevator (Floor 1)', x: 480, y: 260, buildingId: 'block-a', floor: 1, type: 'elevator' },

  'a-2-lobby':        { id: 'a-2-lobby',        name: 'Block A Floor 2 Lobby',   x: 490, y: 250, buildingId: 'block-a', floor: 2, type: 'corridor' },
  'a-2-corridor':     { id: 'a-2-corridor',     name: 'Block A Floor 2 Corridor',x: 490, y: 270, buildingId: 'block-a', floor: 2, type: 'corridor' },
  'a-2-201':          { id: 'a-2-201',          name: 'Data Science Lab',        x: 510, y: 270, buildingId: 'block-a', floor: 2, type: 'room' },
  'a-2-202':          { id: 'a-2-202',          name: 'IoT Laboratory',          x: 470, y: 270, buildingId: 'block-a', floor: 2, type: 'room' },
  'a-2-203':          { id: 'a-2-203',          name: 'Seminar Hall A',          x: 490, y: 290, buildingId: 'block-a', floor: 2, type: 'room' },
  'a-stairs-2':       { id: 'a-stairs-2',       name: 'Block A Stairs (Floor 2)',x: 500, y: 260, buildingId: 'block-a', floor: 2, type: 'stairs' },
  'a-elevator-2':     { id: 'a-elevator-2',     name: 'Block A Elevator (Floor 2)', x: 480, y: 260, buildingId: 'block-a', floor: 2, type: 'elevator' },

  // ── Block B indoor nodes ───────────────────────────────────────────────
  'b-g-lobby':        { id: 'b-g-lobby',        name: 'Block B Ground Lobby',    x: 310, y: 250, buildingId: 'block-b', floor: 0, type: 'corridor' },
  'b-g-corridor':     { id: 'b-g-corridor',     name: 'Block B Ground Corridor', x: 310, y: 270, buildingId: 'block-b', floor: 0, type: 'corridor' },
  'b-g-101':          { id: 'b-g-101',          name: 'ECE Department Office',   x: 330, y: 270, buildingId: 'block-b', floor: 0, type: 'room' },
  'b-g-102':          { id: 'b-g-102',          name: 'Electronics Lab',         x: 290, y: 270, buildingId: 'block-b', floor: 0, type: 'room' },
  'b-stairs-g':       { id: 'b-stairs-g',       name: 'Block B Stairs (Ground)', x: 320, y: 260, buildingId: 'block-b', floor: 0, type: 'stairs' },
  'b-1-lobby':        { id: 'b-1-lobby',        name: 'Block B Floor 1 Lobby',   x: 310, y: 250, buildingId: 'block-b', floor: 1, type: 'corridor' },
  'b-1-corridor':     { id: 'b-1-corridor',     name: 'Block B Floor 1 Corridor',x: 310, y: 270, buildingId: 'block-b', floor: 1, type: 'corridor' },
  'b-1-101':          { id: 'b-1-101',          name: 'VLSI Design Lab',         x: 330, y: 270, buildingId: 'block-b', floor: 1, type: 'room' },
  'b-1-102':          { id: 'b-1-102',          name: 'Communication Lab',       x: 290, y: 270, buildingId: 'block-b', floor: 1, type: 'room' },
  'b-stairs-1':       { id: 'b-stairs-1',       name: 'Block B Stairs (Floor 1)',x: 320, y: 260, buildingId: 'block-b', floor: 1, type: 'stairs' },

  // ── Library indoor nodes ───────────────────────────────────────────────
  'lib-g-lobby':      { id: 'lib-g-lobby',      name: 'Library Entrance',        x: 490, y: 315, buildingId: 'library', floor: 0, type: 'corridor' },
  'lib-g-reading':    { id: 'lib-g-reading',    name: 'Main Reading Hall',       x: 490, y: 330, buildingId: 'library', floor: 0, type: 'room' },
  'lib-stairs-g':     { id: 'lib-stairs-g',     name: 'Library Stairs (Ground)', x: 500, y: 315, buildingId: 'library', floor: 0, type: 'stairs' },
  'lib-1-lobby':      { id: 'lib-1-lobby',      name: 'Library Floor 1 Lobby',   x: 490, y: 315, buildingId: 'library', floor: 1, type: 'corridor' },
  'lib-1-digital':    { id: 'lib-1-digital',    name: 'Digital Library',         x: 490, y: 330, buildingId: 'library', floor: 1, type: 'room' },
  'lib-stairs-1':     { id: 'lib-stairs-1',     name: 'Library Stairs (Floor 1)',x: 500, y: 315, buildingId: 'library', floor: 1, type: 'stairs' },

  // ── Admin indoor nodes ─────────────────────────────────────────────────
  'adm-g-lobby':      { id: 'adm-g-lobby',      name: 'Admin Block Lobby',       x: 400, y: 315, buildingId: 'admin', floor: 0, type: 'corridor' },
  'adm-g-principal':  { id: 'adm-g-principal',  name: "Principal's Office",      x: 415, y: 315, buildingId: 'admin', floor: 0, type: 'room' },
  'adm-g-registrar':  { id: 'adm-g-registrar',  name: "Registrar's Office",      x: 385, y: 315, buildingId: 'admin', floor: 0, type: 'room' },
};

// Edges: [from, to, distance(m), type, accessible]
// type: 'path'|'corridor'|'stairs'|'elevator'|'entrance'
const rawEdges = [
  // ── Outdoor paths ──────────────────────────────────────────────────────
  ['main-entrance', 'parking',       20,  'path',     true],
  ['main-entrance', 'main-path-1',   30,  'path',     true],
  ['main-path-1',   'amenity',       50,  'path',     true],
  ['main-path-1',   'main-path-2',   40,  'path',     true],
  ['main-path-1',   'hostel-boys',   80,  'path',     true],
  ['main-path-1',   'hostel-girls',  90,  'path',     true],
  ['main-path-2',   'admin',         30,  'path',     true],
  ['main-path-2',   'medical',       50,  'path',     true],
  ['main-path-2',   'library',       60,  'path',     true],
  ['main-path-2',   'cross-path-1',  50,  'path',     true],
  ['cross-path-1',  'block-a-entry', 60,  'path',     true],
  ['cross-path-1',  'block-b-entry', 60,  'path',     true],
  ['cross-path-1',  'block-c-entry', 50,  'path',     true],
  ['cross-path-1',  'che',           70,  'path',     true],
  ['block-a-entry', 'ignite',        40,  'path',     true],
  ['block-a-entry', 'sports',        80,  'path',     true],
  ['block-b-entry', 'auditorium',    60,  'path',     true],
  ['library',       'che',           40,  'path',     true],

  // ── Block A: entry → indoor ────────────────────────────────────────────
  ['block-a-entry', 'a-g-lobby',     5,   'entrance', true],
  ['a-g-lobby',     'a-g-corridor',  10,  'corridor', true],
  ['a-g-corridor',  'a-g-101',       8,   'corridor', true],
  ['a-g-corridor',  'a-g-102',       8,   'corridor', true],
  ['a-g-corridor',  'a-g-103',       12,  'corridor', true],
  ['a-g-lobby',     'a-stairs-g',    5,   'corridor', true],
  ['a-g-lobby',     'a-elevator-g',  5,   'corridor', true],

  // Block A: stairs/elevator between floors
  ['a-stairs-g',    'a-stairs-1',    15,  'stairs',   false],
  ['a-stairs-1',    'a-stairs-2',    15,  'stairs',   false],
  ['a-elevator-g',  'a-elevator-1',  10,  'elevator', true],
  ['a-elevator-1',  'a-elevator-2',  10,  'elevator', true],

  // Block A Floor 1
  ['a-stairs-1',    'a-1-lobby',     5,   'corridor', true],
  ['a-elevator-1',  'a-1-lobby',     5,   'corridor', true],
  ['a-1-lobby',     'a-1-corridor',  10,  'corridor', true],
  ['a-1-corridor',  'a-1-101',       8,   'corridor', true],
  ['a-1-corridor',  'a-1-102',       8,   'corridor', true],
  ['a-1-corridor',  'a-1-103',       12,  'corridor', true],
  ['a-1-corridor',  'a-1-104',       15,  'corridor', true],

  // Block A Floor 2
  ['a-stairs-2',    'a-2-lobby',     5,   'corridor', true],
  ['a-elevator-2',  'a-2-lobby',     5,   'corridor', true],
  ['a-2-lobby',     'a-2-corridor',  10,  'corridor', true],
  ['a-2-corridor',  'a-2-201',       8,   'corridor', true],
  ['a-2-corridor',  'a-2-202',       8,   'corridor', true],
  ['a-2-corridor',  'a-2-203',       12,  'corridor', true],

  // ── Block B: entry → indoor ────────────────────────────────────────────
  ['block-b-entry', 'b-g-lobby',     5,   'entrance', true],
  ['b-g-lobby',     'b-g-corridor',  10,  'corridor', true],
  ['b-g-corridor',  'b-g-101',       8,   'corridor', true],
  ['b-g-corridor',  'b-g-102',       8,   'corridor', true],
  ['b-g-lobby',     'b-stairs-g',    5,   'corridor', true],
  ['b-stairs-g',    'b-stairs-1',    15,  'stairs',   false],
  ['b-stairs-1',    'b-1-lobby',     5,   'corridor', true],
  ['b-1-lobby',     'b-1-corridor',  10,  'corridor', true],
  ['b-1-corridor',  'b-1-101',       8,   'corridor', true],
  ['b-1-corridor',  'b-1-102',       8,   'corridor', true],

  // ── Library: entry → indoor ────────────────────────────────────────────
  ['library',       'lib-g-lobby',   5,   'entrance', true],
  ['lib-g-lobby',   'lib-g-reading', 10,  'corridor', true],
  ['lib-g-lobby',   'lib-stairs-g',  5,   'corridor', true],
  ['lib-stairs-g',  'lib-stairs-1',  15,  'stairs',   false],
  ['lib-stairs-1',  'lib-1-lobby',   5,   'corridor', true],
  ['lib-1-lobby',   'lib-1-digital', 10,  'corridor', true],

  // ── Admin: entry → indoor ──────────────────────────────────────────────
  ['admin',         'adm-g-lobby',   5,   'entrance', true],
  ['adm-g-lobby',   'adm-g-principal', 8, 'corridor', true],
  ['adm-g-lobby',   'adm-g-registrar', 8, 'corridor', true],
];

// Build adjacency list (bidirectional)
export function buildGraph(accessibleOnly = false) {
  const graph = {};
  Object.keys(nodes).forEach(id => { graph[id] = []; });

  rawEdges.forEach(([from, to, dist, type, accessible]) => {
    if (accessibleOnly && !accessible) return;
    if (!graph[from]) graph[from] = [];
    if (!graph[to]) graph[to] = [];
    graph[from].push({ to, dist, type, accessible });
    graph[to].push({ to: from, dist, type, accessible });
  });
  return graph;
}

export { rawEdges };
