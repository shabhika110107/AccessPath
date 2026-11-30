import { useState, useCallback } from 'react';

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoading(false);
      },
      err => {
        setError(err.code === 1 ? 'Location permission denied. Please select a starting point manually.' : 'Unable to retrieve your location.');
        setLoading(false);
      },
      { timeout: 8000, maximumAge: 30000 }
    );
  }, []);

  return { location, error, loading, getLocation };
}
