import { renderHook, act } from '@testing-library/react-native';
import { useLocation } from '../useLocation';
import { LocationService } from '../../services/location/LocationService';
import { PermissionManager } from '../../services/location/PermissionManager';
import { LocationConfig } from '../../services/location/LocationConfig';
import { UserLocation } from '../../services/location/types';

jest.mock('expo-location', () => ({
  watchPositionAsync: jest.fn(),
  Accuracy: { Balanced: 3 },
}));

jest.mock('../../services/location/BackgroundLocationTask', () => ({
  BackgroundLocationTask: {
    start: jest.fn(),
    stop: jest.fn(),
    setUpdateHandler: jest.fn(),
  },
  BACKGROUND_LOCATION_TASK: 'background-location-task',
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn(),
}));

jest.mock('../../services/location/PermissionManager', () => ({
  PermissionManager: {
    requestPermission: jest.fn().mockResolvedValue('granted'),
    getPermissionStatus: jest.fn().mockResolvedValue('undetermined'),
  },
}));

const mockLocation: UserLocation = {
  latitude: 40.7128,
  longitude: -74.006,
  geohash: 'dr5ru7',
  timestamp: Date.now(),
  accuracy: 10,
  source: 'gps',
};

describe('useLocation', () => {
  let subscriberCallback: ((location: UserLocation) => void) | null = null;

  beforeEach(() => {
    jest.clearAllMocks();
    subscriberCallback = null;
    LocationConfig.reset();
    LocationService.reset();

    jest.spyOn(LocationService, 'onLocationUpdate').mockImplementation((cb) => {
      subscriberCallback = cb;
      return () => {
        subscriberCallback = null;
      };
    });

    jest.spyOn(LocationService, 'getCurrentLocation').mockReturnValue(null);
  });

  it('returns location, permissionStatus, isStale, isTracking, accuracy, requestPermission', () => {
    const { result } = renderHook(() => useLocation());

    expect(result.current).toHaveProperty('location');
    expect(result.current).toHaveProperty('permissionStatus');
    expect(result.current).toHaveProperty('isStale');
    expect(result.current).toHaveProperty('isTracking');
    expect(result.current).toHaveProperty('accuracy');
    expect(result.current).toHaveProperty('requestPermission');
  });

  it('isStale becomes true when location is older than stalenessTimeoutMs (default 2 min)', () => {
    const staleLocation: UserLocation = {
      ...mockLocation,
      timestamp: Date.now() - 130000, // 2min 10s ago
    };

    jest.spyOn(LocationService, 'getCurrentLocation').mockReturnValue(staleLocation);

    const { result } = renderHook(() => useLocation());

    act(() => {
      subscriberCallback?.(staleLocation);
    });

    expect(result.current.isStale).toBe(true);
  });

  it('isStale is false when location is recent', () => {
    const freshLocation: UserLocation = {
      ...mockLocation,
      timestamp: Date.now() - 5000, // 5s ago
    };

    const { result } = renderHook(() => useLocation());

    act(() => {
      subscriberCallback?.(freshLocation);
    });

    expect(result.current.isStale).toBe(false);
  });

  it('subscribes to LocationService on mount and unsubscribes on unmount', () => {
    const { unmount } = renderHook(() => useLocation());

    expect(LocationService.onLocationUpdate).toHaveBeenCalled();
    expect(subscriberCallback).not.toBeNull();

    unmount();
    expect(subscriberCallback).toBeNull();
  });

  it('requestPermission delegates to PermissionManager', async () => {
    const { result } = renderHook(() => useLocation());

    await act(async () => {
      await result.current.requestPermission('foreground');
    });

    expect(PermissionManager.requestPermission).toHaveBeenCalledWith('foreground');
  });

  it('maps accuracy from meters to qualitative enum', () => {
    const highAccuracy: UserLocation = { ...mockLocation, accuracy: 5 };
    const medAccuracy: UserLocation = { ...mockLocation, accuracy: 50 };
    const lowAccuracy: UserLocation = { ...mockLocation, accuracy: 500 };
    const noAccuracy: UserLocation = { ...mockLocation, accuracy: 5000 };

    const { result, rerender } = renderHook(() => useLocation());

    act(() => { subscriberCallback?.(highAccuracy); });
    expect(result.current.accuracy).toBe('high');

    act(() => { subscriberCallback?.(medAccuracy); });
    expect(result.current.accuracy).toBe('medium');

    act(() => { subscriberCallback?.(lowAccuracy); });
    expect(result.current.accuracy).toBe('low');

    act(() => { subscriberCallback?.(noAccuracy); });
    expect(result.current.accuracy).toBe('none');
  });
});
