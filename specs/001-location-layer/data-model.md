# Data Model: Location Layer

**Branch**: `001-location-layer` | **Date**: 2026-04-03

## Entities

### UserLocation

Represents the device's current geographic position. Stored only on-device; never transmitted with precise coordinates.

| Field | Type | Description |
|-------|------|-------------|
| latitude | number | Device-local only. Never transmitted to server. |
| longitude | number | Device-local only. Never transmitted to server. |
| geohash | string | Coarsened grid cell (precision 6, ~1.2 km). Safe for server transmission. |
| timestamp | number | Unix timestamp (ms) of when position was determined. |
| accuracy | number | Horizontal accuracy in meters as reported by the device. |
| source | 'gps' \| 'network' \| 'cached' | How the position was obtained. |

**Uniqueness**: One active UserLocation per device at any time (latest update replaces previous).

**State transitions**:
```
[No Permission] → requestPermission → [Permission Granted] → startTracking → [Tracking Active]
[Tracking Active] → GPS fix → [Location Updated]
[Location Updated] → (15s elapsed OR moved) → [Location Updated]
[Location Updated] → (2 min no update) → [Stale]
[Tracking Active] → app backgrounded → [Grace Period] → (30s) → [Stopped]
[Tracking Active] → app backgrounded + Always permission → [Background Tracking]
[Tracking Active] → app backgrounded + continuous presence → [Background Tracking]
[Stale] → GPS fix → [Location Updated]
[Stopped] → app foregrounded → [Tracking Active]
```

### ProximityRange

Represents a channel preset's radius for proximity calculations. Read-only from the location layer's perspective — defined by the Channel/Radius Selection feature (spec 005).

| Field | Type | Description |
|-------|------|-------------|
| channelId | string | Channel identifier (e.g., 'local', 'regional', 'wide'). |
| radiusMeters | number | Channel radius in meters (internal calculation unit). |
| radiusMiles | number | Channel radius in miles (for display in mile-locale). |
| radiusKm | number | Channel radius in kilometers (for display in km-locale). |

**Preset values**:

| Channel | Miles | Kilometers | Meters |
|---------|-------|------------|--------|
| Local | 5 | ~8.0 | 8,047 |
| Regional | 25 | ~40.2 | 40,234 |
| Wide | 50 | ~80.5 | 80,467 |

### NearbyUser

Represents another user detected within the active channel's radius. Computed locally from server-provided coarsened positions.

| Field | Type | Description |
|-------|------|-------------|
| userId | string | Opaque user identifier. |
| handle | string | Display name (from Identity spec 003). |
| approximateDistanceMeters | number | Approximate distance from current user. |
| signalFreshness | 'fresh' \| 'recent' \| 'stale' | Based on how recently their location was updated. |
| geohash | string | Their coarsened grid cell (received from server). |

**Freshness thresholds** (configurable):
- `fresh`: updated within last 30 seconds
- `recent`: updated within last 2 minutes
- `stale`: not updated for over 2 minutes

### LocationConfig

Configurable thresholds governing location behavior. Defaults are hardcoded; overrides are persisted in AsyncStorage.

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| foregroundIntervalMs | number | 15000 | Update interval when moving (foreground). |
| backgroundDistanceM | number | 800 | Minimum distance change for background update (~0.5 mi). |
| backgroundIntervalMs | number | 60000 | Minimum time between background updates. |
| stalenessTimeoutMs | number | 120000 | Time before location is marked stale (2 min). |
| hysteresisPercent | number | 10 | Buffer percentage for range boundary (10%). |
| gracePeriodMs | number | 30000 | Background grace period for "While Using" permission. |
| continuousPresence | boolean | false | Enable indefinite background tracking. |
| geohashPrecision | number | 6 | Geohash encoding precision (~1.2 km cells). |

## Relationships

```
UserLocation ──(1:1)──> device (one active location per device)
UserLocation ──(uses)──> GeohashEncoder (produces geohash from lat/lng)
ProximityRange ──(defined by)──> Channel (from spec 005)
ProximityCalculator ──(inputs)──> UserLocation + NearbyUser[] + ProximityRange
ProximityCalculator ──(outputs)──> NearbyUser[] (filtered to in-range)
LocationConfig ──(governs)──> LocationService, BackgroundLocationTask
```
