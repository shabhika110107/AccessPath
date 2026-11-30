import { getAllLocations } from '../data/campusData.js';

const allLocations = getAllLocations();

export function searchLocations(query) {
  if (!query || query.trim().length < 1) return [];
  const q = query.toLowerCase();
  return allLocations
    .filter(loc =>
      loc.name.toLowerCase().includes(q) ||
      loc.building?.toLowerCase().includes(q) ||
      loc.category?.toLowerCase().includes(q) ||
      loc.roomNo?.toLowerCase().includes(q) ||
      loc.description?.toLowerCase().includes(q)
    )
    .slice(0, 8);
}

export function getLocationById(id) {
  return allLocations.find(l => l.id === id || l.nodeId === id) || null;
}

export function getLocationByNodeId(nodeId) {
  return allLocations.find(l => l.nodeId === nodeId) || null;
}
