import { AppState, AppStateStatus } from 'react-native';
import * as ExpoLocation from 'expo-location';
import ngeohash from 'ngeohash';
import { LocationConfig } from './LocationConfig';
import { BackgroundLocationTask } from './BackgroundLocationTask';
import { UserLocation, CoarsenedLocation } from './types';

type LocationSubscriber = (location: UserLocation) => void;

let currentLocation: UserLocation | null = null;
let watchSubscription: ExpoLocation.LocationSubscription | null = null;
let gracePeriodTimer: ReturnType<typeof setTimeout> | null = null;
let appStateSubscription: { remove: () => void } | null = null;
let permissionTier: 'foreground' | 'background' = 'foreground';
const subscribers: Set<LocationSubscriber> = new Set();

function mapAccuracy(meters: number): 'high' | 'medium' | 'low' | 'none' {
  if (meters <= 10) return 'high';
  if (meters <= 100) return 'medium';
  if (meters <= 1000) return 'low';
  return 'none';
}

function toUserLocation(raw: ExpoLocation.LocationObject, precision: number): UserLocation {
  const { latitude, longitude, accuracy } = raw.coords;
  return {
    latitude,
    longitude,
    geohash: ngeohash.encode(latitude, longitude, precision),
    timestamp: raw.timestamp,
    accuracy: accuracy ?? 0,
    source: 'gps',
  };
}

function notifySubscribers(location: UserLocation): void {
  for (const cb of subscribers) {
    cb(location);
  }
}

async function handleAppStateChange(nextState: AppStateStatus): Promise<void> {
  if (nextState === 'background') {
    const config = await LocationConfig.getConfig();

    if (permissionTier === 'background' || config.continuousPresence) {
      BackgroundLocationTask.start();
      return;
    }

    // Start grace period for "While Using" permission
    gracePeriodTimer = setTimeout(() => {
      LocationService.stopTracking();
    }, config.gracePeriodMs);
  } else if (nextState === 'active') {
    if (gracePeriodTimer) {
      clearTimeout(gracePeriodTimer);
      gracePeriodTimer = null;
    }
  }
}

export const LocationService = {
  async startTracking(): Promise<void> {
    const config = await LocationConfig.getConfig();
    watchSubscription = await ExpoLocation.watchPositionAsync(
      {
        accuracy: ExpoLocation.Accuracy.Balanced,
        timeInterval: config.foregroundIntervalMs,
      },
      (raw) => {
        currentLocation = toUserLocation(raw, config.geohashPrecision);
        notifySubscribers(currentLocation);
      }
    );
  },

  stopTracking(): void {
    if (watchSubscription) {
      watchSubscription.remove();
      watchSubscription = null;
    }
  },

  enableBackgroundLifecycle(permission: 'foreground' | 'background'): void {
    permissionTier = permission;
    appStateSubscription = AppState.addEventListener('change', handleAppStateChange);
  },

  disableBackgroundLifecycle(): void {
    if (appStateSubscription) {
      appStateSubscription.remove();
      appStateSubscription = null;
    }
    if (gracePeriodTimer) {
      clearTimeout(gracePeriodTimer);
      gracePeriodTimer = null;
    }
  },

  getCurrentLocation(): UserLocation | null {
    return currentLocation;
  },

  getCoarsenedLocation(): CoarsenedLocation | null {
    if (!currentLocation) return null;
    return {
      geohash: currentLocation.geohash,
      timestamp: currentLocation.timestamp,
      accuracy: mapAccuracy(currentLocation.accuracy),
    };
  },

  onLocationUpdate(callback: LocationSubscriber): () => void {
    subscribers.add(callback);
    return () => {
      subscribers.delete(callback);
    };
  },

  reset(): void {
    this.stopTracking();
    this.disableBackgroundLifecycle();
    currentLocation = null;
    subscribers.clear();
    permissionTier = 'foreground';
  },
};
