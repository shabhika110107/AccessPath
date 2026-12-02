import { campusDestinations } from '../data/campusDestinations.js';

const STORAGE_KEY = 'accesspath-campus-destinations';

function loadOverrides() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
  catch { return {}; }
}

export function getCampusDestinations() {
  const overrides = loadOverrides();
  return campusDestinations.map(destination => ({
    ...destination,
    ...(overrides[destination.id] || {})
  }));
}

export function getCampusDestinationById(id) {
  return getCampusDestinations().find(destination => destination.id === id) || null;
}

export function saveCampusDestination(destination) {
  const overrides = loadOverrides();
  overrides[destination.id] = destination;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  return getCampusDestinationById(destination.id);
}

export function searchCampusDestinations(query = '') {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return getCampusDestinations();
  return getCampusDestinations().filter(destination => [
    destination.name,
    destination.building,
    destination.category,
    destination.description,
    destination.floorLabel
  ].some(value => value?.toLowerCase().includes(normalized)));
}
