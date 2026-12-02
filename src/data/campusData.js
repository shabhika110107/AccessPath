// Sri Eshwar College of Engineering, Coimbatore – Kondampatti Post, Kinathukadavu 641202
// CAMPUS_CENTER: verified reference from OpenStreetMap way/636915223
// Building coordinates are PROVISIONAL offsets from the verified centre.
// They require on-site GPS verification before production use.

export const CAMPUS_CENTER = [10.82696, 77.06015]; // verified OSM reference

export const buildings = [
  // Coordinates: verified centre 10.82696, 77.06015
  // Building offsets are provisional – replace with surveyed values.
  { id: 'main-entrance', name: 'Main Entrance', shortName: 'Gate', category: 'entrance', description: 'Main security gate and visitor reception', floor: 0, lat: 10.82620, lng: 77.06015 },
  { id: 'block-a', name: 'Academic Block A', shortName: 'Block A', category: 'academic', description: 'Houses CSE, IT and Cybersecurity departments', floors: 4, lat: 10.82750, lng: 77.06050 },
  { id: 'block-b', name: 'Academic Block B', shortName: 'Block B', category: 'academic', description: 'Houses ECE, EEE and Mechanical departments', floors: 4, lat: 10.82750, lng: 77.05980 },
  { id: 'block-c', name: 'Academic Block C', shortName: 'Block C', category: 'academic', description: 'Houses Civil, Chemical and MBA departments', floors: 3, lat: 10.82820, lng: 77.06015 },
  { id: 'library', name: 'Central Library', shortName: 'Library', category: 'library', description: 'Central library with digital resources and reading halls', floors: 2, lat: 10.82760, lng: 77.06080 },
  { id: 'amenity', name: 'Amenity Centre', shortName: 'Amenity', category: 'amenity', description: 'Food court, canteen and student recreation area', floors: 1, lat: 10.82680, lng: 77.05970 },
  { id: 'medical', name: 'Medical Centre', shortName: 'Medical', category: 'medical', description: 'Campus health centre with first aid and doctor consultation', floors: 1, lat: 10.82700, lng: 77.06090 },
  { id: 'hostel-boys', name: "Boys' Hostel", shortName: 'Boys Hostel', category: 'hostel', description: "Boys' residential hostel", floors: 4, lat: 10.82580, lng: 77.05960 },
  { id: 'hostel-girls', name: "Girls' Hostel", shortName: 'Girls Hostel', category: 'hostel', description: "Girls' residential hostel", floors: 4, lat: 10.82580, lng: 77.06080 },
  { id: 'sports', name: 'Sports Complex', shortName: 'Sports', category: 'sports', description: 'Indoor and outdoor sports facilities', floors: 1, lat: 10.82860, lng: 77.06060 },
  { id: 'auditorium', name: 'Auditorium', shortName: 'Auditorium', category: 'auditorium', description: 'Main auditorium for events and convocations', floors: 1, lat: 10.82830, lng: 77.05960 },
  { id: 'che', name: 'Centre for Higher Education', shortName: 'CHE', category: 'academic', description: 'Competitive exam coaching and higher studies guidance', floors: 2, lat: 10.82780, lng: 77.06110 },
  { id: 'ignite', name: 'Ignite Startup Accelerator', shortName: 'Ignite', category: 'innovation', description: 'Student startup incubation and innovation hub', floors: 2, lat: 10.82810, lng: 77.06080 },
  { id: 'parking', name: 'Parking Area', shortName: 'Parking', category: 'parking', description: 'Two-wheeler and four-wheeler parking', floors: 0, lat: 10.82640, lng: 77.06020 },
  { id: 'admin', name: 'Administrative Block', shortName: 'Admin', category: 'admin', description: 'Principal office, registrar and administrative offices', floors: 2, lat: 10.82720, lng: 77.06010 },
];

export const rooms = [
  // Block A – Ground Floor
  { id: 'a-g-101', buildingId: 'block-a', floor: 0, name: 'CSE Department Office', roomNo: 'A-G-101', category: 'office', description: 'CSE department administrative office' },
  { id: 'a-g-102', buildingId: 'block-a', floor: 0, name: 'Computer Lab 1', roomNo: 'A-G-102', category: 'lab', description: 'General purpose computing laboratory' },
  { id: 'a-g-103', buildingId: 'block-a', floor: 0, name: 'Computer Lab 2', roomNo: 'A-G-103', category: 'lab', description: 'Programming and software lab' },
  // Block A – Floor 1
  { id: 'a-1-101', buildingId: 'block-a', floor: 1, name: 'Cybersecurity Laboratory', roomNo: 'A-1-101', category: 'lab', description: 'Network security and ethical hacking lab' },
  { id: 'a-1-102', buildingId: 'block-a', floor: 1, name: 'AI & ML Laboratory', roomNo: 'A-1-102', category: 'lab', description: 'Artificial intelligence and machine learning research lab' },
  { id: 'a-1-103', buildingId: 'block-a', floor: 1, name: 'Classroom A-103', roomNo: 'A-1-103', category: 'classroom', description: 'Lecture hall – capacity 60' },
  { id: 'a-1-104', buildingId: 'block-a', floor: 1, name: 'Classroom A-104', roomNo: 'A-1-104', category: 'classroom', description: 'Lecture hall – capacity 60' },
  // Block A – Floor 2
  { id: 'a-2-201', buildingId: 'block-a', floor: 2, name: 'Data Science Lab', roomNo: 'A-2-201', category: 'lab', description: 'Big data and analytics laboratory' },
  { id: 'a-2-202', buildingId: 'block-a', floor: 2, name: 'IoT Laboratory', roomNo: 'A-2-202', category: 'lab', description: 'Internet of Things prototyping lab' },
  { id: 'a-2-203', buildingId: 'block-a', floor: 2, name: 'Seminar Hall A', roomNo: 'A-2-203', category: 'seminar', description: 'Seminar hall – capacity 120' },
  // Block B – Ground Floor
  { id: 'b-g-101', buildingId: 'block-b', floor: 0, name: 'ECE Department Office', roomNo: 'B-G-101', category: 'office', description: 'ECE department administrative office' },
  { id: 'b-g-102', buildingId: 'block-b', floor: 0, name: 'Electronics Lab', roomNo: 'B-G-102', category: 'lab', description: 'Basic electronics and circuits lab' },
  // Block B – Floor 1
  { id: 'b-1-101', buildingId: 'block-b', floor: 1, name: 'VLSI Design Lab', roomNo: 'B-1-101', category: 'lab', description: 'VLSI and embedded systems lab' },
  { id: 'b-1-102', buildingId: 'block-b', floor: 1, name: 'Communication Lab', roomNo: 'B-1-102', category: 'lab', description: 'Analog and digital communication lab' },
  // Block C
  { id: 'c-g-101', buildingId: 'block-c', floor: 0, name: 'Civil Department Office', roomNo: 'C-G-101', category: 'office', description: 'Civil engineering department office' },
  { id: 'c-1-101', buildingId: 'block-c', floor: 1, name: 'Structural Lab', roomNo: 'C-1-101', category: 'lab', description: 'Structural engineering testing lab' },
  // Library
  { id: 'lib-g-reading', buildingId: 'library', floor: 0, name: 'Main Reading Hall', roomNo: 'LIB-G', category: 'library', description: 'Main reading hall with 200 seats' },
  { id: 'lib-1-digital', buildingId: 'library', floor: 1, name: 'Digital Library', roomNo: 'LIB-1', category: 'library', description: 'E-resources and digital catalogue access' },
  // Admin
  { id: 'adm-g-principal', buildingId: 'admin', floor: 0, name: "Principal's Office", roomNo: 'ADM-G-01', category: 'office', description: "Principal's office and reception" },
  { id: 'adm-g-registrar', buildingId: 'admin', floor: 0, name: "Registrar's Office", roomNo: 'ADM-G-02', category: 'office', description: 'Student records and registrar' },
];

export const categoryConfig = {
  entrance:   { color: '#16a34a', icon: 'MapPin',    label: 'Entrance' },
  academic:   { color: '#2563eb', icon: 'Building2', label: 'Academic Block' },
  lab:        { color: '#7c3aed', icon: 'FlaskConical', label: 'Laboratory' },
  classroom:  { color: '#0891b2', icon: 'BookOpen',  label: 'Classroom' },
  library:    { color: '#b45309', icon: 'BookMarked', label: 'Library' },
  amenity:    { color: '#dc2626', icon: 'UtensilsCrossed', label: 'Amenity Centre' },
  medical:    { color: '#dc2626', icon: 'Heart',     label: 'Medical Centre' },
  hostel:     { color: '#0f766e', icon: 'Home',      label: 'Hostel' },
  sports:     { color: '#15803d', icon: 'Trophy',    label: 'Sports' },
  auditorium: { color: '#9333ea', icon: 'Mic2',      label: 'Auditorium' },
  admin:      { color: '#374151', icon: 'Briefcase', label: 'Administration' },
  innovation: { color: '#ea580c', icon: 'Lightbulb', label: 'Innovation Hub' },
  parking:    { color: '#6b7280', icon: 'Car',       label: 'Parking' },
  office:     { color: '#374151', icon: 'Briefcase', label: 'Office' },
  seminar:    { color: '#0891b2', icon: 'Users',     label: 'Seminar Hall' },
};

// Searchable index combining buildings and rooms
export function getAllLocations() {
  const locs = [];
  buildings.forEach(b => {
    locs.push({
      id: b.id,
      name: b.name,
      category: b.category,
      building: b.name,
      buildingId: b.id,
      floor: null,
      floorLabel: null,
      description: b.description,
      lat: b.lat,
      lng: b.lng,
      nodeId: b.id,
    });
  });
  rooms.forEach(r => {
    const bld = buildings.find(b => b.id === r.buildingId);
    locs.push({
      id: r.id,
      name: r.name,
      roomNo: r.roomNo,
      category: r.category,
      building: bld?.name || '',
      buildingId: r.buildingId,
      floor: r.floor,
      floorLabel: r.floor === 0 ? 'Ground Floor' : `Floor ${r.floor}`,
      description: r.description,
      lat: bld?.lat,
      lng: bld?.lng,
      nodeId: r.id,
    });
  });
  return locs;
}
