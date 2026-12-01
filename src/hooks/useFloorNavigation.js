import { useState, useCallback } from 'react';
import { nodes } from '../data/graphData.js';

export function useFloorNavigation(routePath) {
  const [activeFloor, setActiveFloor] = useState(0);
  const [activeBuilding, setActiveBuilding] = useState(null);

  // Derive floors present in the route
  const routeFloors = routePath
    ? [...new Set(routePath.map(p => nodes[p.nodeId]?.floor).filter(f => f != null))]
    : [0];

  const routeBuildings = routePath
    ? [...new Set(routePath.map(p => nodes[p.nodeId]?.buildingId).filter(Boolean))]
    : [];

  // When navigation reaches a node, update floor/building
  const updateFromNode = useCallback((nodeId) => {
    const node = nodes[nodeId];
    if (!node) return;
    if (node.floor != null) setActiveFloor(node.floor);
    if (node.buildingId) setActiveBuilding(node.buildingId);
  }, []);

  const goToFloor = useCallback((floor) => setActiveFloor(floor), []);

  return {
    activeFloor,
    activeBuilding,
    routeFloors,
    routeBuildings,
    updateFromNode,
    goToFloor,
  };
}
