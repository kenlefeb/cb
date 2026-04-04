# Research: Location Layer

**Branch**: `001-location-layer` | **Date**: 2026-04-03

## Decision 1: Location Tracking Library

**Decision**: `expo-location` (Expo managed workflow native module)

**Rationale**: Only viable option within Expo managed workflow. Provides both foreground (`watchPositionAsync`) and background (`startLocationUpdatesAsync` via `expo-task-manager`) tracking. Supports configurable `timeInterval`, `distanceInterval`, and `accuracy` levels. Battery optimization via `deferredUpdatesInterval`, `deferredUpdatesTimeout`, and iOS `pausesUpdatesAutomatically`.

**Alternatives considered**:
- `react-native-geolocation-service` — Requires native module linking; incompatible with Expo managed workflow.
- `@react-native-community/geolocation` — Limited background support; also requires ejection.
- Web Geolocation API — No background tracking; insufficient for mobile use case.

## Decision 2: Distance Calculation Library

**Decision**: `geolib` v3.3.14

**Rationale**: Pure JavaScript library providing Haversine distance calculation (`getDistance`), bearing calculation, and bounding box utilities. No native dependencies — works in Expo managed workflow. Well-maintained (3.3M weekly downloads). Accurate to within 1 meter for distances under 100 miles (sufficient for all channel presets).

**Alternatives considered**:
- `turf.js` — Full-featured geospatial library, but significantly larger bundle size (~500 KB). Overkill for distance calculations only.
- Inline Haversine implementation — Viable but `geolib` provides tested, edge-case-handled implementation with no maintenance burden.

## Decision 3: Geohash Library

**Decision**: `ngeohash` v0.6.3

**Rationale**: Lightweight pure-JS geohash encoder/decoder. Supports configurable precision levels. Precision 6 produces ~1.2 km × 0.6 km cells — suitable for the ~1 km resolution specified in the spec. No native dependencies.

**Alternatives considered**:
- `latlon-geohash` — Similar functionality but fewer downloads and less community adoption.
- Inline geohash implementation — Geohash encoding algorithm is well-defined but `ngeohash` handles edge cases (antimeridian, poles) correctly.

**Precision mapping** (for reference during implementation):

| Precision | Cell Width | Cell Height | Use Case |
|-----------|-----------|-------------|----------|
| 5 | ~4.9 km | ~4.9 km | Too coarse for Local channel |
| 6 | ~1.2 km | ~0.6 km | Default: good balance for all channels |
| 7 | ~0.15 km | ~0.15 km | Higher precision if needed |

## Decision 4: Configuration Storage

**Decision**: `AsyncStorage` for threshold overrides; hardcoded defaults in `LocationConfig.ts`

**Rationale**: Thresholds (update interval, staleness timeout, hysteresis %, grace period, etc.) have sensible defaults that work for most users. Overrides are stored in AsyncStorage for persistence across sessions. No need for `expo-secure-store` since thresholds are not sensitive data.

**Alternatives considered**:
- `expo-secure-store` — Encrypted storage, but unnecessary for non-sensitive configuration data. Reserve for auth tokens (future).
- Remote configuration service — Overkill for MVP. Can be added later if OTA threshold tuning is needed.
- Environment variables — Not user-configurable; only appropriate for build-time settings.

## Decision 5: Background Task Architecture

**Decision**: `expo-task-manager` + `expo-location.startLocationUpdatesAsync`

**Rationale**: This is the Expo-sanctioned approach for background location. The task manager registers a named background task that receives location updates even when the app is suspended. iOS requires `location` background mode in `app.json` and "Always" permission for indefinite background tracking.

**Key configuration**:
- Foreground: `watchPositionAsync` with `timeInterval: 15000` ms, `accuracy: Balanced`
- Background (Always permission): `startLocationUpdatesAsync` with `distanceInterval: 800` m (~0.5 mi), `deferredUpdatesInterval: 60000` ms (1 min)
- Background grace period (While Using): 30-second `setTimeout` after `AppState` change; calls `stopLocationUpdatesAsync` if not cancelled
- Continuous presence mode: Bypasses grace period stop; requires user opt-in via settings

**iOS Info.plist requirements**:
- `NSLocationWhenInUseUsageDescription` — Explain CB radio proximity feature
- `NSLocationAlwaysAndWhenInUseUsageDescription` — Explain background presence continuity
- `UIBackgroundModes: ["location"]` — Required for background tracking
