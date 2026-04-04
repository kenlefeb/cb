/**
 * Location service types and interfaces.
 * Based on data-model.md entities and location-service.md contract.
 */

/** Permission state for location access. */
export type PermissionStatus = 'granted' | 'denied' | 'undetermined' | 'restricted';

/** How the position was obtained. */
export type LocationSource = 'gps' | 'network' | 'cached';

/** Freshness indicator based on how recently a user's location was updated. */
export type SignalFreshness = 'fresh' | 'recent' | 'stale';

/**
 * Device-local geographic position. `latitude` and `longitude` are NEVER
 * transmitted to the server — use `CoarsenedLocation` for server payloads.
 */
export interface UserLocation {
  /** Device-local only. Never transmitted to server. */
  latitude: number;
  /** Device-local only. Never transmitted to server. */
  longitude: number;
  /** Coarsened grid cell (precision 6, ~1.2 km). Safe for server transmission. */
  geohash: string;
  /** Unix timestamp (ms) of when position was determined. */
  timestamp: number;
  /** Horizontal accuracy in meters as reported by the device. */
  accuracy: number;
  /** How the position was obtained. */
  source: LocationSource;
}

/**
 * Server-safe location payload. Contains ONLY coarsened data — no precise
 * coordinates. This is the only location data that may leave the device.
 */
export interface CoarsenedLocation {
  /** Coarsened position (~1.2 km cell at precision 6). */
  geohash: string;
  /** When position was determined (Unix ms). */
  timestamp: number;
  /** Qualitative accuracy assessment. */
  accuracy: 'high' | 'medium' | 'low' | 'none';
}

/** Another user detected within the active channel's radius. */
export interface NearbyUser {
  userId: string;
  handle: string;
  /** Approximate distance from current user in meters. */
  approximateDistanceMeters: number;
  signalFreshness: SignalFreshness;
  /** Coarsened grid cell received from server. */
  geohash: string;
}

/** Channel preset radius for proximity calculations. */
export interface ProximityRange {
  channelId: string;
  radiusMeters: number;
  radiusMiles: number;
  radiusKm: number;
}

/** Configurable thresholds governing location behavior. All fields are overridable via AsyncStorage. */
export interface LocationConfigValues {
  /** Update interval when moving, foreground (ms). Default: 15000. */
  foregroundIntervalMs: number;
  /** Minimum distance change for background update (m). Default: 800. */
  backgroundDistanceM: number;
  /** Minimum time between background updates (ms). Default: 60000. */
  backgroundIntervalMs: number;
  /** Time before location is marked stale (ms). Default: 120000. */
  stalenessTimeoutMs: number;
  /** Buffer percentage for range boundary hysteresis. Default: 10. */
  hysteresisPercent: number;
  /** Background grace period for "While Using" permission (ms). Default: 30000. */
  gracePeriodMs: number;
  /** Enable indefinite background tracking. Default: false. */
  continuousPresence: boolean;
  /** Geohash encoding precision (~1.2 km cells at 6). Default: 6. */
  geohashPrecision: number;
}
