import { useState, useCallback, useRef, useEffect } from 'react';

// Only discard truly unusable fixes. Let the boundary check handle uncertainty.
const MIN_ACCURACY_M = 300;
const MIN_MOVE_M = 1.5;

// GPS state machine values
export const GPS_STATE = {
  IDLE: 'idle',           // never requested
  REQUESTING: 'requesting', // permission prompt shown
  CONNECTING: 'connecting', // permission granted, waiting for first fix
  ACTIVE: 'active',       // receiving fixes
  POOR: 'poor',           // fixes coming but accuracy > 80m
  UNAVAILABLE: 'unavailable', // position unavailable error
  DENIED: 'denied',       // permission denied
};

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

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [heading, setHeading] = useState(null);
  const [speed, setSpeed] = useState(null);
  const [gpsState, setGpsState] = useState(GPS_STATE.IDLE);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState('unknown');

  const watchIdRef = useRef(null);
  const prevLocRef = useRef(null);
  const mountedRef = useRef(true);

  // Derived: loading = requesting or connecting
  const loading = gpsState === GPS_STATE.REQUESTING || gpsState === GPS_STATE.CONNECTING;

  const stopWatch = useCallback(() => {
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (mountedRef.current) {
      setIsTracking(false);
      // Only reset to IDLE if we were active — don't overwrite DENIED
      setGpsState(prev =>
        prev === GPS_STATE.ACTIVE || prev === GPS_STATE.POOR || prev === GPS_STATE.CONNECTING
          ? GPS_STATE.IDLE
          : prev
      );
    }
  }, []);

  // Check permission on mount (non-blocking)
  useEffect(() => {
    mountedRef.current = true;
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' }).then(result => {
        if (!mountedRef.current) return;
        setPermissionStatus(result.state);
        if (result.state === 'denied') setGpsState(GPS_STATE.DENIED);
        result.onchange = () => {
          if (!mountedRef.current) return;
          setPermissionStatus(result.state);
          if (result.state === 'denied') setGpsState(GPS_STATE.DENIED);
        };
      }).catch(() => {});
    }
    return () => {
      mountedRef.current = false;
      stopWatch();
    };
  }, [stopWatch]);

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      setGpsState(GPS_STATE.DENIED);
      return;
    }

    setError(null);
    setGpsState(GPS_STATE.REQUESTING);

    // Stop any existing watch
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    // Start watchPosition directly — no getCurrentPosition wrapper.
    // getCurrentPosition + watchPosition creates two competing watches.
    // watchPosition alone gives the first fix AND continuous updates.
    setGpsState(GPS_STATE.CONNECTING);

    watchIdRef.current = navigator.geolocation.watchPosition(
      pos => {
        if (!mountedRef.current) return;

        const {
          latitude: lat,
          longitude: lng,
          accuracy: acc,
          heading: hdg,
          speed: spd,
        } = pos.coords;

        // Discard only truly unusable fixes
        if (acc > MIN_ACCURACY_M) {
          setGpsState(GPS_STATE.POOR);
          setAccuracy(Math.round(acc));
          setLastUpdate(new Date());
          return;
        }

        const newState = acc > 80 ? GPS_STATE.POOR : GPS_STATE.ACTIVE;
        setGpsState(newState);
        setAccuracy(Math.round(acc));
        setLastUpdate(new Date());
        setPermissionStatus('granted');
        setIsTracking(true);

        // Heading and speed (may be null on some devices)
        if (hdg != null && !isNaN(hdg)) setHeading(Math.round(hdg));
        if (spd != null && !isNaN(spd)) setSpeed(Math.round(spd * 10) / 10);

        // Jitter filter: only update position if moved > MIN_MOVE_M
        const prev = prevLocRef.current;
        if (prev) {
          const moved = haversine(prev.lat, prev.lng, lat, lng);
          if (moved < MIN_MOVE_M) return; // accuracy/heading already updated above
        }

        prevLocRef.current = { lat, lng };
        setLocation({ lat, lng });
      },
      err => {
        if (!mountedRef.current) return;
        setIsTracking(false);
        if (err.code === 1) {
          setGpsState(GPS_STATE.DENIED);
          setPermissionStatus('denied');
          setError('Location permission denied. Enable it in browser settings and reload.');
        } else if (err.code === 2) {
          setGpsState(GPS_STATE.UNAVAILABLE);
          setError('GPS signal unavailable. Move to an open area.');
        } else {
          // Timeout — keep trying, don't stop the watch
          setError('GPS is taking longer than expected. Keep the app open.');
        }
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 2000 }
    );
  }, [stopWatch]);

  // Human-readable label for the GPS state
  const gpsStateLabel = {
    [GPS_STATE.IDLE]:        'Tap to start',
    [GPS_STATE.REQUESTING]:  'Requesting permission…',
    [GPS_STATE.CONNECTING]:  'Connecting…',
    [GPS_STATE.ACTIVE]:      'Active',
    [GPS_STATE.POOR]:        'Poor signal',
    [GPS_STATE.UNAVAILABLE]: 'Unavailable',
    [GPS_STATE.DENIED]:      'Permission denied',
  }[gpsState] || 'Unknown';

  return {
    location,
    accuracy,
    heading,
    speed,
    gpsState,
    gpsStateLabel,
    error,
    loading,
    lastUpdate,
    isTracking,
    permissionStatus,
    getLocation,
    stopWatch,
  };
}
