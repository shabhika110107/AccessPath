import { useState, useEffect, useRef, useCallback } from 'react';
import { nodes } from '../data/graphData.js';

const ARRIVAL_RADIUS_M = 15;
const OFF_ROUTE_RADIUS_M = 35;
// Raised from 50 to 150 so ±89m fixes are not silently dropped
const MIN_ACCURACY_M = 150;
const MIN_MOVE_M = 2;
// Minimum movement before bearing is considered reliable
const MIN_MOVE_FOR_BEARING_M = 5;
// Angle difference (degrees) to trigger wrong-direction warning
const WRONG_DIR_ANGLE_DEG = 100;
// Consecutive wrong-direction fixes before announcing
const WRONG_DIR_CONFIRM_COUNT = 2;

export function haversine(lat1, lng1, lat2, lng2) {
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

// Bearing from point A to point B in degrees (0 = North, clockwise)
function bearing(lat1, lng1, lat2, lng2) {
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const lat1R = (lat1 * Math.PI) / 180;
  const lat2R = (lat2 * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(lat2R);
  const x = Math.cos(lat1R) * Math.sin(lat2R) - Math.sin(lat1R) * Math.cos(lat2R) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

// Smallest angle between two bearings
function angleDiff(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function closestNodeIndex(pathNodes, lat, lng) {
  let best = 0, bestDist = Infinity;
  pathNodes.forEach((n, i) => {
    if (!n?.lat || !n?.lng) return;
    const d = haversine(lat, lng, n.lat, n.lng);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  return { index: best, dist: bestDist };
}

export function useRouteTracking({ routePath, destination, onOffRoute, onArrival, onWrongDirection, active }) {
  const [userPos, setUserPos] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [currentSegment, setCurrentSegment] = useState(0);
  const [remainingDist, setRemainingDist] = useState(null);
  const [isOffRoute, setIsOffRoute] = useState(false);
  const [isWrongDirection, setIsWrongDirection] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [gpsError, setGpsError] = useState(null);
  const [isMoving, setIsMoving] = useState(false);
  const [movingBearing, setMovingBearing] = useState(null);

  const watchIdRef = useRef(null);
  const arrivedRef = useRef(false);
  const prevPosRef = useRef(null);
  const wrongDirCountRef = useRef(0);

  const pathNodes = routePath
    ? routePath.map(p => nodes[p.nodeId]).filter(Boolean)
    : [];

  const destNode = destination
    ? nodes[destination.nodeId || destination.id || destination.buildingId]
    : null;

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
    arrivedRef.current = false;
    wrongDirCountRef.current = 0;

    watchIdRef.current = navigator.geolocation.watchPosition(
      pos => {
        const { latitude: lat, longitude: lng, accuracy: acc, heading: hdg } = pos.coords;

        // Accept fixes up to MIN_ACCURACY_M — always update accuracy display
        setAccuracy(Math.round(acc));
        if (acc > MIN_ACCURACY_M) return;

        const prev = prevPosRef.current;
        const moved = prev ? haversine(prev.lat, prev.lng, lat, lng) : Infinity;

        setIsMoving(moved > MIN_MOVE_M);

        // Update position if moved enough
        if (moved >= MIN_MOVE_M || !prev) {
          prevPosRef.current = { lat, lng };
          setUserPos({ lat, lng });
        } else {
          return; // jitter — skip route calculations
        }

        if (arrivedRef.current) return;

        // Arrival check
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

        // Closest node on path
        const { index, dist } = closestNodeIndex(pathNodes, lat, lng);
        setCurrentSegment(index);

        // Remaining distance
        let rem = 0;
        for (let i = index; i < pathNodes.length - 1; i++) {
          const a = pathNodes[i], b = pathNodes[i + 1];
          if (a?.lat && b?.lat) rem += haversine(a.lat, a.lng, b.lat, b.lng);
        }
        setRemainingDist(Math.round(rem));

        // Off-route detection
        if (dist > OFF_ROUTE_RADIUS_M) {
          setIsOffRoute(true);
          setIsWrongDirection(false);
          wrongDirCountRef.current = 0;
          onOffRoute?.({ lat, lng });
        } else {
          setIsOffRoute(false);

          // Wrong-direction detection using movement bearing
          // Only when user has moved enough for a reliable bearing
          if (moved >= MIN_MOVE_FOR_BEARING_M && prev && index < pathNodes.length - 1) {
            // User's actual movement bearing
            const userBearing = bearing(prev.lat, prev.lng, lat, lng);
            setMovingBearing(Math.round(userBearing));

            // Expected bearing: from current closest node toward next node
            const curNode = pathNodes[index];
            const nextNode = pathNodes[index + 1];
            if (curNode?.lat && nextNode?.lat) {
              const expectedBearing = bearing(curNode.lat, curNode.lng, nextNode.lat, nextNode.lng);
              const diff = angleDiff(userBearing, expectedBearing);

              if (diff > WRONG_DIR_ANGLE_DEG) {
                wrongDirCountRef.current += 1;
                if (wrongDirCountRef.current >= WRONG_DIR_CONFIRM_COUNT) {
                  setIsWrongDirection(true);
                  onWrongDirection?.({ lat, lng, userBearing, expectedBearing, diff });
                }
              } else {
                wrongDirCountRef.current = 0;
                setIsWrongDirection(false);
              }
            }
          } else if (moved < MIN_MOVE_FOR_BEARING_M) {
            // Standing still — reset wrong direction
            wrongDirCountRef.current = 0;
            setIsWrongDirection(false);
          }
        }
      },
      err => {
        if (err.code === 1) setGpsError('Location permission denied.');
        else if (err.code === 2) setGpsError('GPS signal unavailable.');
        else setGpsError('GPS timeout — retrying…');
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 2000 }
    );

    return stopWatch;
  }, [active, routePath]); // eslint-disable-line

  const reset = useCallback(() => {
    setArrived(false);
    setIsOffRoute(false);
    setIsWrongDirection(false);
    setCurrentSegment(0);
    setRemainingDist(null);
    setIsMoving(false);
    setMovingBearing(null);
    arrivedRef.current = false;
    prevPosRef.current = null;
    wrongDirCountRef.current = 0;
  }, []);

  return {
    userPos,
    accuracy,
    currentSegment,
    remainingDist,
    isOffRoute,
    isWrongDirection,
    movingBearing,
    arrived,
    gpsError,
    isMoving,
    reset,
  };
}
