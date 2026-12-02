import { getCampusDestinations } from './campusDestinationService.js';

const SCENE_KEY = 'accesspath-campus-scenes';

function readScenes() {
  try { return JSON.parse(localStorage.getItem(SCENE_KEY) || '[]'); }
  catch { return []; }
}

export function getCampusScenes() {
  const overrides = readScenes();
  const byId = new Map(overrides.map(scene => [scene.id, scene]));
  return getCampusDestinations().map(destination => ({
    id: destination.id,
    sceneId: destination.scene,
    name: destination.name,
    building: destination.building,
    floor: destination.floor ?? null,
    description: destination.description,
    officialTourUrl: destination.tourUrl,
    panoramaReference: destination.scene,
    entryPoint: null,
    exitPoints: [],
    connectedSceneIds: [],
    gpsLatitude: destination.latitude,
    gpsLongitude: destination.longitude,
    navigationNodeId: destination.navigationNodeId,
    verified: false,
    ...(byId.get(destination.id) || {})
  }));
}

export function saveCampusScenes(scenes) {
  localStorage.setItem(SCENE_KEY, JSON.stringify(scenes));
  return getCampusScenes();
}

export function getSceneForDestination(destination) {
  if (!destination) return null;
  return getCampusScenes().find(scene => scene.id === destination.id) || null;
}

export function findVerifiedSceneForPosition(lat, lng) {
  if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return null;
  let nearest = null;
  let distance = Infinity;
  getCampusScenes().forEach(scene => {
    if (!scene.verified || scene.gpsLatitude == null || scene.gpsLongitude == null) return;
    const dLat = (Number(scene.gpsLatitude) - lat) * 111320;
    const dLng = (Number(scene.gpsLongitude) - lng) * 111320 * Math.cos(lat * Math.PI / 180);
    const meters = Math.hypot(dLat, dLng);
    if (meters < distance) {
      distance = meters;
      nearest = scene;
    }
  });
  if (!nearest || distance > 250) return null;
  return { scene: nearest, distance };
}

export function calculateVerifiedSceneRoute(startSceneId, destinationSceneId) {
  if (!startSceneId || !destinationSceneId) return null;
  const scenes = getCampusScenes();
  const graph = new Map(scenes.map(scene => [scene.id, []]));
  scenes.forEach(scene => {
    if (!scene.verified) return;
    (scene.connectedSceneIds || []).forEach(connectedId => {
      const target = scenes.find(item => item.id === connectedId);
      if (target?.verified) {
        graph.get(scene.id)?.push(connectedId);
      }
    });
  });
  const queue = [{ id:startSceneId, path:[startSceneId] }];
  const visited = new Set([startSceneId]);
  while (queue.length) {
    const current = queue.shift();
    if (current.id === destinationSceneId) {
      return current.path.map(id => scenes.find(scene => scene.id === id)).filter(Boolean);
    }
    for (const nextId of graph.get(current.id) || []) {
      if (!visited.has(nextId)) {
        visited.add(nextId);
        queue.push({ id:nextId, path:[...current.path, nextId] });
      }
    }
  }
  return null;
}
