import AsyncStorage from '@react-native-async-storage/async-storage';
import { LocationConfigValues } from './types';

const STORAGE_KEY = 'location_config_overrides';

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

let cachedConfig: LocationConfigValues | null = null;

export const LocationConfig = {
  async getConfig(): Promise<LocationConfigValues> {
    if (cachedConfig) return cachedConfig;

    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const overrides: Partial<LocationConfigValues> = raw ? JSON.parse(raw) : {};
    cachedConfig = { ...DEFAULTS, ...overrides };
    return cachedConfig;
  },

  async updateConfig(overrides: Partial<LocationConfigValues>): Promise<void> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const existing: Partial<LocationConfigValues> = raw ? JSON.parse(raw) : {};
    const merged = { ...existing, ...overrides };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    cachedConfig = null;
  },

  reset(): void {
    cachedConfig = null;
  },
};
