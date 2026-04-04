import AsyncStorage from '@react-native-async-storage/async-storage';
import { LocationConfig } from '../LocationConfig';
import { LocationConfigValues } from '../types';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

const DEFAULTS: LocationConfigValues = {
  foregroundIntervalMs: 15000,
  stalenessTimeoutMs: 120000,
  hysteresisPercent: 10,
  gracePeriodMs: 30000,
  continuousPresence: false,
  geohashPrecision: 6,
  backgroundDistanceM: 800,
  backgroundIntervalMs: 60000,
};

describe('LocationConfig', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    LocationConfig.reset();
  });

  describe('getConfig', () => {
    it('returns default values matching data-model.md', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      const config = await LocationConfig.getConfig();
      expect(config).toEqual(DEFAULTS);
    });

    it('merges overrides from AsyncStorage with defaults', async () => {
      const overrides = { foregroundIntervalMs: 5000, hysteresisPercent: 15 };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(overrides));

      const config = await LocationConfig.getConfig();
      expect(config.foregroundIntervalMs).toBe(5000);
      expect(config.hysteresisPercent).toBe(15);
      // Other defaults remain
      expect(config.stalenessTimeoutMs).toBe(120000);
      expect(config.geohashPrecision).toBe(6);
    });
  });

  describe('updateConfig', () => {
    it('persists overrides to AsyncStorage', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      await LocationConfig.updateConfig({ foregroundIntervalMs: 10000 });

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'location_config_overrides',
        JSON.stringify({ foregroundIntervalMs: 10000 })
      );
    });

    it('merges new overrides with existing ones', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ foregroundIntervalMs: 5000 })
      );

      await LocationConfig.updateConfig({ hysteresisPercent: 20 });

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'location_config_overrides',
        JSON.stringify({ foregroundIntervalMs: 5000, hysteresisPercent: 20 })
      );
    });
  });

  describe('all threshold fields are configurable (FR-013)', () => {
    it.each(Object.keys(DEFAULTS) as (keyof LocationConfigValues)[])(
      '%s is configurable',
      async (field) => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
        const override: Partial<LocationConfigValues> = {};
        if (typeof DEFAULTS[field] === 'boolean') {
          (override as Record<string, unknown>)[field] = !DEFAULTS[field];
        } else {
          (override as Record<string, unknown>)[field] = (DEFAULTS[field] as number) * 2;
        }

        await LocationConfig.updateConfig(override);
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(override));
        LocationConfig.reset();

        const config = await LocationConfig.getConfig();
        expect(config[field]).toBe(override[field]);
      }
    );
  });
});
