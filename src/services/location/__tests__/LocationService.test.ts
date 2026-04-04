import { AppState, AppStateStatus } from 'react-native';
import * as ExpoLocation from 'expo-location';
import { LocationService } from '../LocationService';
import { LocationConfig } from '../LocationConfig';
import { UserLocation } from '../types';

jest.mock('expo-location', () => ({
  watchPositionAsync: jest.fn(),
  Accuracy: {
    Balanced: 3,
  },
}));

jest.mock('../BackgroundLocationTask', () => ({
  BackgroundLocationTask: {
    start: jest.fn().mockResolvedValue(undefined),
    stop: jest.fn().mockResolvedValue(undefined),
    setUpdateHandler: jest.fn(),
  },
  BACKGROUND_LOCATION_TASK: 'background-location-task',
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn(),
}));

describe('LocationService', () => {
  let mockRemove: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRemove = jest.fn();
    LocationService.reset();
    LocationConfig.reset();
  });

  describe('startTracking', () => {
    it('calls watchPositionAsync with configured interval from LocationConfig', async () => {
      (ExpoLocation.watchPositionAsync as jest.Mock).mockResolvedValue({ remove: mockRemove });

      await LocationService.startTracking();

      expect(ExpoLocation.watchPositionAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          accuracy: ExpoLocation.Accuracy.Balanced,
          timeInterval: 15000,
        }),
        expect.any(Function)
      );
    });
  });

  describe('stopTracking', () => {
    it('calls subscription removal', async () => {
      (ExpoLocation.watchPositionAsync as jest.Mock).mockResolvedValue({ remove: mockRemove });

      await LocationService.startTracking();
      LocationService.stopTracking();

      expect(mockRemove).toHaveBeenCalled();
    });
  });

  describe('getCurrentLocation', () => {
    it('returns latest UserLocation after update', async () => {
      let updateCallback: (loc: ExpoLocation.LocationObject) => void = () => {};
      (ExpoLocation.watchPositionAsync as jest.Mock).mockImplementation((_opts, cb) => {
        updateCallback = cb;
        return Promise.resolve({ remove: mockRemove });
      });

      await LocationService.startTracking();

      updateCallback({
        coords: {
          latitude: 40.7128,
          longitude: -74.006,
          accuracy: 10,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: 1000000,
      });

      const location = LocationService.getCurrentLocation();
      expect(location).not.toBeNull();
      expect(location!.latitude).toBe(40.7128);
      expect(location!.longitude).toBe(-74.006);
      expect(location!.geohash).toBeTruthy();
      expect(location!.accuracy).toBe(10);
    });

    it('returns null when no location available', () => {
      expect(LocationService.getCurrentLocation()).toBeNull();
    });
  });

  describe('getCoarsenedLocation', () => {
    it('returns only geohash, timestamp, and accuracy — never lat/lng (FR-009, P-III)', async () => {
      let updateCallback: (loc: ExpoLocation.LocationObject) => void = () => {};
      (ExpoLocation.watchPositionAsync as jest.Mock).mockImplementation((_opts, cb) => {
        updateCallback = cb;
        return Promise.resolve({ remove: mockRemove });
      });

      await LocationService.startTracking();

      updateCallback({
        coords: {
          latitude: 40.7128,
          longitude: -74.006,
          accuracy: 5,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: 1000000,
      });

      const coarsened = LocationService.getCoarsenedLocation();
      expect(coarsened).not.toBeNull();
      expect(coarsened!.geohash).toBeTruthy();
      expect(coarsened!.timestamp).toBe(1000000);
      expect(coarsened!.accuracy).toBe('high');

      // Verify no lat/lng leakage
      const keys = Object.keys(coarsened!);
      expect(keys).not.toContain('latitude');
      expect(keys).not.toContain('longitude');
      expect(keys).toEqual(expect.arrayContaining(['geohash', 'timestamp', 'accuracy']));
      expect(keys).toHaveLength(3);
    });

    it('returns null when no location available', () => {
      expect(LocationService.getCoarsenedLocation()).toBeNull();
    });
  });

  describe('onLocationUpdate', () => {
    it('fires callback on new position and returns unsubscribe function', async () => {
      let updateCallback: (loc: ExpoLocation.LocationObject) => void = () => {};
      (ExpoLocation.watchPositionAsync as jest.Mock).mockImplementation((_opts, cb) => {
        updateCallback = cb;
        return Promise.resolve({ remove: mockRemove });
      });

      await LocationService.startTracking();

      const listener = jest.fn();
      const unsubscribe = LocationService.onLocationUpdate(listener);

      updateCallback({
        coords: {
          latitude: 40.7128,
          longitude: -74.006,
          accuracy: 10,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: 1000000,
      });

      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith(expect.objectContaining({ latitude: 40.7128 }));

      unsubscribe();

      updateCallback({
        coords: {
          latitude: 41.0,
          longitude: -74.0,
          accuracy: 10,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: 2000000,
      });

      expect(listener).toHaveBeenCalledTimes(1); // Not called again
    });
  });

  describe('location update conversion', () => {
    it('converts raw coords to UserLocation with geohash field', async () => {
      let updateCallback: (loc: ExpoLocation.LocationObject) => void = () => {};
      (ExpoLocation.watchPositionAsync as jest.Mock).mockImplementation((_opts, cb) => {
        updateCallback = cb;
        return Promise.resolve({ remove: mockRemove });
      });

      const listener = jest.fn();
      LocationService.onLocationUpdate(listener);
      await LocationService.startTracking();

      updateCallback({
        coords: {
          latitude: 40.7128,
          longitude: -74.006,
          accuracy: 10,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: 1000000,
      });

      const location: UserLocation = listener.mock.calls[0][0];
      expect(location.latitude).toBe(40.7128);
      expect(location.longitude).toBe(-74.006);
      expect(location.geohash).toBeTruthy();
      expect(typeof location.geohash).toBe('string');
      expect(location.geohash.length).toBe(6); // default precision
      expect(location.timestamp).toBe(1000000);
      expect(location.accuracy).toBe(10);
      expect(location.source).toBe('gps');
    });
  });

  describe('background lifecycle', () => {
    let appStateListeners: Map<string, (state: AppStateStatus) => void>;

    beforeEach(() => {
      appStateListeners = new Map();
      jest.spyOn(AppState, 'addEventListener').mockImplementation((type, handler) => {
        appStateListeners.set(type, handler as (state: AppStateStatus) => void);
        return { remove: jest.fn() };
      });
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('starts grace period timer when app goes to background (30s default)', async () => {
      (ExpoLocation.watchPositionAsync as jest.Mock).mockResolvedValue({ remove: mockRemove });

      await LocationService.startTracking();
      LocationService.enableBackgroundLifecycle('foreground');

      const handler = appStateListeners.get('change');
      expect(handler).toBeTruthy();

      await handler!('background');

      // After less than 30s, tracking should still be active
      jest.advanceTimersByTime(29000);
      expect(mockRemove).not.toHaveBeenCalled();

      // After 30s, tracking should stop
      jest.advanceTimersByTime(2000);
      expect(mockRemove).toHaveBeenCalled();
    });

    it('cancels grace period when app returns to foreground', async () => {
      (ExpoLocation.watchPositionAsync as jest.Mock).mockResolvedValue({ remove: mockRemove });

      await LocationService.startTracking();
      LocationService.enableBackgroundLifecycle('foreground');

      const handler = appStateListeners.get('change');
      await handler!('background');

      // Return to foreground before grace period expires
      jest.advanceTimersByTime(15000);
      await handler!('active');

      // Even after full grace period, tracking should not stop
      jest.advanceTimersByTime(30000);
      expect(mockRemove).not.toHaveBeenCalled();
    });

    it('"Always" permission skips grace period and starts background task', async () => {
      const { BackgroundLocationTask } = require('../BackgroundLocationTask');
      (ExpoLocation.watchPositionAsync as jest.Mock).mockResolvedValue({ remove: mockRemove });

      await LocationService.startTracking();
      LocationService.enableBackgroundLifecycle('background');

      const handler = appStateListeners.get('change');
      await handler!('background');

      // Should start background task immediately, no grace period
      expect(BackgroundLocationTask.start).toHaveBeenCalled();
    });

    it('continuousPresence: true bypasses grace period', async () => {
      const { BackgroundLocationTask } = require('../BackgroundLocationTask');
      const AsyncStorage = require('@react-native-async-storage/async-storage');
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify({ continuousPresence: true }));
      LocationConfig.reset();

      (ExpoLocation.watchPositionAsync as jest.Mock).mockResolvedValue({ remove: mockRemove });

      await LocationService.startTracking();
      LocationService.enableBackgroundLifecycle('foreground');

      const handler = appStateListeners.get('change');
      await handler!('background');

      expect(BackgroundLocationTask.start).toHaveBeenCalled();
    });
  });
});
