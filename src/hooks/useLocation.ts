import { useState, useEffect, useCallback } from 'react';
import { LocationService } from '../services/location/LocationService';
import { PermissionManager } from '../services/location/PermissionManager';
import { LocationConfig } from '../services/location/LocationConfig';
import { UserLocation, PermissionStatus } from '../services/location/types';

function mapAccuracy(meters: number): 'high' | 'medium' | 'low' | 'none' {
  if (meters <= 10) return 'high';
  if (meters <= 100) return 'medium';
  if (meters <= 1000) return 'low';
  return 'none';
}

/**
 * React hook exposing location state, permission status, and staleness.
 *
 * @returns `location` (current UserLocation or null), `permissionStatus`,
 * `isStale` (true when location older than configurable staleness timeout),
 * `isTracking`, `accuracy` ('high'|'medium'|'low'|'none'), `requestPermission`.
 *
 * Privacy: The hook exposes device-local coordinates for on-screen display.
 * Use `LocationService.getCoarsenedLocation()` for any server-bound payload.
 */
export function useLocation() {
  const [location, setLocation] = useState<UserLocation | null>(
    LocationService.getCurrentLocation()
  );
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('undetermined');
  const [isTracking, setIsTracking] = useState(false);
  const [stalenessTimeoutMs, setStalenessTimeoutMs] = useState(120000);

  useEffect(() => {
    LocationConfig.getConfig().then((config) => {
      setStalenessTimeoutMs(config.stalenessTimeoutMs);
    });
  }, []);

  useEffect(() => {
    PermissionManager.getPermissionStatus().then(setPermissionStatus);
  }, []);

  useEffect(() => {
    const unsubscribe = LocationService.onLocationUpdate((loc) => {
      setLocation(loc);
      setIsTracking(true);
    });
    return unsubscribe;
  }, []);

  const isStale = location
    ? Date.now() - location.timestamp > stalenessTimeoutMs
    : false;

  const accuracy: 'high' | 'medium' | 'low' | 'none' = location
    ? mapAccuracy(location.accuracy)
    : 'none';

  const requestPermission = useCallback(
    async (type: 'foreground' | 'background') => {
      const status = await PermissionManager.requestPermission(type);
      setPermissionStatus(status);
      return status;
    },
    []
  );

  return {
    location,
    permissionStatus,
    isStale,
    isTracking,
    accuracy,
    requestPermission,
  };
}
