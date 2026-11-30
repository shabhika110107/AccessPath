import { buildGraph, nodes } from '../data/graphData.js';

export function dijkstra(startId, endId, accessibleOnly = false) {
  const graph = buildGraph(accessibleOnly);

  const dist = {};
  const prev = {};
  const visited = new Set();

  Object.keys(nodes).forEach(id => { dist[id] = Infinity; });
  dist[startId] = 0;

  const queue = new Set(Object.keys(nodes));

  while (queue.size > 0) {
    // Pick unvisited node with smallest distance
    let u = null;
    queue.forEach(id => {
      if (u === null || dist[id] < dist[u]) u = id;
    });

    if (u === null || dist[u] === Infinity) break;
    if (u === endId) break;

    queue.delete(u);
    visited.add(u);

    (graph[u] || []).forEach(({ to, dist: edgeDist, type }) => {
      if (visited.has(to)) return;
      const alt = dist[u] + edgeDist;
      if (alt < dist[to]) {
        dist[to] = alt;
        prev[to] = { from: u, type };
      }
    });
  }

  if (dist[endId] === Infinity) return null;

  // Reconstruct path
  const path = [];
  let cur = endId;
  while (cur) {
    path.unshift({ nodeId: cur, via: prev[cur]?.type || null });
    cur = prev[cur]?.from;
  }

  return {
    path,
    totalDistance: Math.round(dist[endId]),
    estimatedMinutes: Math.ceil(dist[endId] / 80), // ~80m/min walking
  };
}
