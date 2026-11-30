import { useState, useEffect, useRef, useCallback } from 'react';
import { nodes } from '../data/graphData.js';

const ARRIVAL_RADIUS_M = 15;   // metres – declare arrival within this distance
const OFF_ROUTE_RADIUS_M = 30; // metres – trigger reroute beyond this distance
const MIN_ACCURACY_M = 50;     // ignore GPS fixes worse than this

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Find which path node the user is closest to
function closestNodeIndex(pathNodes, lat, lng) {
  let best = 0;
  let bestDist = Infinity;
  pathNodes.forEach((n, i) => {
    if (!n?.lat || !n?.lng) return;
    const d = haversine(lat, lng, n.lat, n.lng);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  return { index: best, dist: bestDist };
}

export function useRouteTracking({ routePath, destination, onOffRoute, onArrival, active }) {
  const [userPos, setUserPos] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [currentSegment, setCurrentSegment] = useState(0);
  const [remainingDist, setRemainingDist] = useState(null);
  const [isOffRoute, setIsOffRoute] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [gpsError, setGpsError] = useState(null);
  const watchIdRef = useRef(null);
  const arrivedRef = useRef(false);

  // Build ordered lat/lng array from path
  const pathNodes = routePath
    ? routePath.map(p => nodes[p.nodeId]).filter(Boolean)
    : [];

  const destNode = destination ? nodes[destination.nodeId || destination.id || destination.buildingId] : null;

  const stopWatch = useCallback(() => {
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!active || !routePath?.length) { stopWatch(); return; }
    if (!navigator.geolocation) { setGpsError('Geolocation not supported.'); return; }

    setGpsError(null);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lng, accuracy: acc } = pos.coords;
        if (acc > MIN_ACCURACY_M) return; // ignore inaccurate fixes

        setUserPos({ lat, lng });
        setAccuracy(Math.round(acc));

        if (arrivedRef.current) return;

        // Arrival check against destination
        if (destNode?.lat && destNode?.lng) {
          const distToDest = haversine(lat, lng, destNode.lat, destNode.lng);
          if (distToDest <= ARRIVAL_RADIUS_M) {
            arrivedRef.current = true;
            setArrived(true);
            onArrival?.();
            stopWatch();
            return;
          }
        }

        // Find closest node on path
        const { index, dist } = closestNodeIndex(pathNodes, lat, lng);
        setCurrentSegment(index);

        // Remaining distance: sum edges from current segment to end
        let rem = 0;
        for (let i = index; i < pathNodes.length - 1; i++) {
          const a = pathNodes[i], b = pathNodes[i + 1];
          if (a?.lat && b?.lat) rem += haversine(a.lat, a.lng, b.lat, b.lng);
        }
        setRemainingDist(Math.round(rem));

        // Off-route detection
        if (dist > OFF_ROUTE_RADIUS_M) {
          setIsOffRoute(true);
          onOffRoute?.({ lat, lng });
        } else {
          setIsOffRoute(false);
        }
      },
      (err) => {
        if (err.code === 1) setGpsError('Location permission denied.');
        else setGpsError('GPS unavailable. Using manual mode.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );

    return stopWatch;
  }, [active, routePath]);

  const reset = useCallback(() => {
    setArrived(false);
    setIsOffRoute(false);
    setCurrentSegment(0);
    setRemainingDist(null);
    arrivedRef.current = false;
  }, []);

  return { userPos, accuracy, currentSegment, remainingDist, isOffRoute, arrived, gpsError, reset };
}
