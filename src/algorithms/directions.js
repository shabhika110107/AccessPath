import { nodes } from '../data/graphData.js';

function getDirection(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  if (angle > -45 && angle <= 45) return 'right';
  if (angle > 45 && angle <= 135) return 'straight'; // down on canvas = south
  if (angle > 135 || angle <= -135) return 'left';
  return 'straight';
}

export function generateDirections(path) {
  if (!path || path.length < 2) return [];

  const steps = [];
  let accDist = 0;
  let prevDir = null;

  for (let i = 0; i < path.length; i++) {
    const cur = nodes[path[i].nodeId];
    if (!cur) continue;

    const via = path[i].via;

    // Floor transitions
    if (via === 'stairs') {
      if (accDist > 0) {
        steps.push({ type: 'walk', text: `Walk straight for ${accDist} metres`, distance: accDist, icon: 'footprints' });
        accDist = 0;
      }
      const next = nodes[path[i + 1]?.nodeId];
      if (next) {
        const dir = next.floor > cur.floor ? 'up' : 'down';
        steps.push({ type: 'stairs', text: `${dir === 'up' ? 'Climb' : 'Descend'} the stairs to Floor ${next.floor}`, icon: 'stairs', floor: next.floor });
      }
      prevDir = null;
      continue;
    }

    if (via === 'elevator') {
      if (accDist > 0) {
        steps.push({ type: 'walk', text: `Walk straight for ${accDist} metres`, distance: accDist, icon: 'footprints' });
        accDist = 0;
      }
      const next = nodes[path[i + 1]?.nodeId];
      if (next) {
        steps.push({ type: 'elevator', text: `Take the elevator to Floor ${next.floor}`, icon: 'elevator', floor: next.floor });
      }
      prevDir = null;
      continue;
    }

    if (via === 'entrance') {
      if (accDist > 0) {
        steps.push({ type: 'walk', text: `Walk straight for ${accDist} metres`, distance: accDist, icon: 'footprints' });
        accDist = 0;
      }
      steps.push({ type: 'enter', text: `Enter ${cur.name}`, icon: 'door' });
      prevDir = null;
      continue;
    }

    if (i === 0) {
      steps.push({ type: 'start', text: `Start at ${cur.name}`, icon: 'start' });
      continue;
    }

    const prev = nodes[path[i - 1].nodeId];
    if (!prev) continue;

    const next = i < path.length - 1 ? nodes[path[i + 1]?.nodeId] : null;

    // Accumulate walking distance
    const dx = cur.x - prev.x;
    const dy = cur.y - prev.y;
    const segDist = Math.round(Math.sqrt(dx * dx + dy * dy) * 0.5); // scale factor
    accDist += segDist || 10;

    if (next && next.floor === cur.floor) {
      const dir = getDirection(cur, next);
      if (dir !== prevDir && dir !== 'straight') {
        if (accDist > 0) {
          steps.push({ type: 'walk', text: `Walk straight for ${accDist} metres`, distance: accDist, icon: 'footprints' });
          accDist = 0;
        }
        const turnText = dir === 'right' ? 'Turn right' : 'Turn left';
        steps.push({ type: 'turn', text: `${turnText} at the corridor`, icon: dir === 'right' ? 'turn-right' : 'turn-left' });
        prevDir = dir;
      }
    }

    if (i === path.length - 1) {
      if (accDist > 0) {
        steps.push({ type: 'walk', text: `Walk straight for ${accDist} metres`, distance: accDist, icon: 'footprints' });
      }
      steps.push({ type: 'arrive', text: `${cur.name} is on your right`, icon: 'destination' });
    }
  }

  return steps;
}
