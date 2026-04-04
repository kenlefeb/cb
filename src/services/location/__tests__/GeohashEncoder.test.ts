import { GeohashEncoder } from '../GeohashEncoder';
import { LocationConfig } from '../LocationConfig';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn(),
}));

describe('GeohashEncoder', () => {
  beforeEach(() => {
    LocationConfig.reset();
  });

  describe('encode', () => {
    it('returns a geohash string at configured precision (default 6)', async () => {
      const hash = await GeohashEncoder.encode(40.7128, -74.006);
      expect(typeof hash).toBe('string');
      expect(hash.length).toBe(6);
    });

    it('produces consistent results for same coordinates', async () => {
      const hash1 = await GeohashEncoder.encode(40.7128, -74.006);
      const hash2 = await GeohashEncoder.encode(40.7128, -74.006);
      expect(hash1).toBe(hash2);
    });
  });

  describe('decode', () => {
    it('returns approximate center point from geohash', async () => {
      const hash = await GeohashEncoder.encode(40.7128, -74.006);
      const decoded = GeohashEncoder.decode(hash);
      expect(decoded.lat).toBeCloseTo(40.7128, 1);
      expect(decoded.lng).toBeCloseTo(-74.006, 1);
    });
  });

  describe('precision 6 produces ~1.2 km cells', () => {
    it('nearby points within ~1 km share the same geohash', async () => {
      // Two points about 500m apart
      const hash1 = await GeohashEncoder.encode(40.7128, -74.006);
      const hash2 = await GeohashEncoder.encode(40.7133, -74.006);
      expect(hash1).toBe(hash2);
    });

    it('distant points have different geohashes', async () => {
      // NYC vs LA
      const hashNYC = await GeohashEncoder.encode(40.7128, -74.006);
      const hashLA = await GeohashEncoder.encode(34.0522, -118.2437);
      expect(hashNYC).not.toBe(hashLA);
    });
  });

  describe('edge cases', () => {
    it('handles equator coordinates', async () => {
      const hash = await GeohashEncoder.encode(0, 0);
      expect(hash).toBeTruthy();
      expect(hash.length).toBe(6);
    });

    it('handles near-pole coordinates', async () => {
      const hash = await GeohashEncoder.encode(89.99, 0);
      expect(hash).toBeTruthy();
      expect(hash.length).toBe(6);
    });

    it('handles antimeridian coordinates', async () => {
      const hash = await GeohashEncoder.encode(0, 179.99);
      expect(hash).toBeTruthy();
      expect(hash.length).toBe(6);
    });
  });
});
