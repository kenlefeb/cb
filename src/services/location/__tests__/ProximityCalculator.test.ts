import { ProximityCalculator } from '../ProximityCalculator';
import { LocationConfig } from '../LocationConfig';
import { CHANNEL_PRESETS } from '../../../config/defaults';
import { NearbyUser, UserLocation } from '../types';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn(),
}));

const makeUserLocation = (lat: number, lng: number): UserLocation => ({
  latitude: lat,
  longitude: lng,
  geohash: 'test00',
  timestamp: Date.now(),
  accuracy: 10,
  source: 'gps',
});

const makeNearbyUser = (lat: number, lng: number, userId = 'user1'): NearbyUser => ({
  userId,
  handle: userId,
  approximateDistanceMeters: 0,
  signalFreshness: 'fresh',
  geohash: 'test00',
});

// NYC: 40.7128, -74.0060
// ~6.4 km (~4 miles) north of NYC
const NEARBY_LAT = 40.7706;
const NEARBY_LNG = -74.006;
// ~9.6 km (~6 miles) north of NYC
const FAR_LAT = 40.7993;
const FAR_LNG = -74.006;

describe('ProximityCalculator', () => {
  beforeEach(() => {
    LocationConfig.reset();
  });

  describe('getDistance', () => {
    it('returns correct Haversine distance in meters between two known points', () => {
      // NYC to a point ~6.4 km north
      const distance = ProximityCalculator.getDistance(
        { lat: 40.7128, lng: -74.006 },
        { lat: NEARBY_LAT, lng: NEARBY_LNG }
      );
      expect(distance).toBeGreaterThan(6000);
      expect(distance).toBeLessThan(7000);
    });
  });

  describe('isInRange', () => {
    it('returns true when distance < radius', async () => {
      const myLocation = makeUserLocation(40.7128, -74.006);
      // User ~6.4 km away, Local radius is ~8 km
      const nearby = makeNearbyUser(NEARBY_LAT, NEARBY_LNG);

      const result = await ProximityCalculator.isInRange(
        myLocation,
        nearby,
        { lat: NEARBY_LAT, lng: NEARBY_LNG },
        CHANNEL_PRESETS[0].radiusMeters // Local: 8047m
      );
      expect(result).toBe(true);
    });

    it('returns false when distance > radius * 1.1 (hysteresis)', async () => {
      const myLocation = makeUserLocation(40.7128, -74.006);
      // User ~9.6 km away, Local radius is ~8 km, hysteresis zone ends at ~8.85 km
      const nearby = makeNearbyUser(FAR_LAT, FAR_LNG);

      const result = await ProximityCalculator.isInRange(
        myLocation,
        nearby,
        { lat: FAR_LAT, lng: FAR_LNG },
        CHANNEL_PRESETS[0].radiusMeters // Local: 8047m
      );
      expect(result).toBe(false);
    });

    it('hysteresis: user at radius stays in-range, user at radius*1.1 goes out-of-range (FR-008)', async () => {
      const myLocation = makeUserLocation(0, 0);

      // User exactly at radius (8047m) — should be in range
      const atRadius = makeNearbyUser(0, 0, 'atRadius');
      const resultAt = await ProximityCalculator.isInRange(
        myLocation,
        atRadius,
        { lat: 0, lng: 0.0722 }, // ~8047m at equator
        8047
      );
      expect(resultAt).toBe(true);

      // User at radius * 1.11 — should be out of range
      const beyondHysteresis = makeNearbyUser(0, 0, 'beyond');
      const resultBeyond = await ProximityCalculator.isInRange(
        myLocation,
        beyondHysteresis,
        { lat: 0, lng: 0.0802 }, // ~8932m at equator, > 8047 * 1.1
        8047
      );
      expect(resultBeyond).toBe(false);
    });
  });

  describe('filterNearbyUsers', () => {
    it('correctly filters array against Local radius', async () => {
      const myLocation = makeUserLocation(40.7128, -74.006);
      const nearUser = makeNearbyUser(NEARBY_LAT, NEARBY_LNG, 'near');
      const farUser = makeNearbyUser(FAR_LAT, FAR_LNG, 'far');

      const coordsMap = new Map([
        ['near', { lat: NEARBY_LAT, lng: NEARBY_LNG }],
        ['far', { lat: FAR_LAT, lng: FAR_LNG }],
      ]);

      const result = await ProximityCalculator.filterNearbyUsers(
        myLocation,
        [nearUser, farUser],
        coordsMap,
        CHANNEL_PRESETS[0].radiusMeters // Local: 8047m
      );

      expect(result.map((u) => u.userId)).toContain('near');
      expect(result.map((u) => u.userId)).not.toContain('far');
    });

    it('correctly filters against Regional/Wide radii', async () => {
      const myLocation = makeUserLocation(40.7128, -74.006);
      const farUser = makeNearbyUser(FAR_LAT, FAR_LNG, 'far');

      const coordsMap = new Map([['far', { lat: FAR_LAT, lng: FAR_LNG }]]);

      // Should be in range for Regional (40234m)
      const regionalResult = await ProximityCalculator.filterNearbyUsers(
        myLocation,
        [farUser],
        coordsMap,
        CHANNEL_PRESETS[1].radiusMeters
      );
      expect(regionalResult).toHaveLength(1);

      // Should be in range for Wide (80467m)
      const wideResult = await ProximityCalculator.filterNearbyUsers(
        myLocation,
        [farUser],
        coordsMap,
        CHANNEL_PRESETS[2].radiusMeters
      );
      expect(wideResult).toHaveLength(1);
    });
  });

  describe('hysteresis reads from LocationConfig (FR-013)', () => {
    it('uses configured hysteresis percentage', async () => {
      // With default 10% hysteresis, out-of-range threshold for 1000m radius = 1100m
      const myLocation = makeUserLocation(0, 0);
      const user = makeNearbyUser(0, 0);
      // ~1050m at equator — within 10% hysteresis zone
      const coords = { lat: 0, lng: 0.00943 };

      const result = await ProximityCalculator.isInRange(myLocation, user, coords, 1000);
      // 1050m > 1000m radius, but < 1000 * 1.1 = 1100m → still in range due to hysteresis
      expect(result).toBe(true);
    });
  });
});
