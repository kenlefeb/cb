# Implementation Plan: Location Layer

**Branch**: `001-location-layer` | **Date**: 2026-04-03 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-location-layer/spec.md`

## Summary

Implement the client-side location layer for AutoNet: GPS position tracking (foreground + background), geohash-based coarsening for privacy, proximity calculations against channel preset radii (5/25/50 mi), and a configurable threshold system. This is a pure client-side feature using `expo-location` — no backend work in this spec.

## Technical Context

**Language/Version**: TypeScript 5.x  
**Primary Dependencies**: Expo SDK 52+, `expo-location`, `expo-task-manager` (for background tracking), `geolib` (distance calculations), `ngeohash` (geohash encoding)  
**Storage**: `expo-secure-store` or `AsyncStorage` for persisted settings (channel selection, continuous presence toggle)  
**Testing**: Jest + React Native Testing Library; `expo-location` mocked for unit tests  
**Target Platform**: iOS first (managed workflow), cross-platform from day one  
**Project Type**: Mobile (Expo managed workflow)  
**Performance Goals**: Location fix within 5 seconds; proximity recalculation within 10 seconds of channel switch; background updates at least once per minute  
**Constraints**: Expo managed workflow only (no native modules requiring ejection); all thresholds configurable; no precise coordinates transmitted to server  
**Scale/Scope**: 3 channel presets (Local 5mi, Regional 25mi, Wide 50mi); single-user client-side tracking; proximity calculation is local (server-side matching is spec 007)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Authentic CB Experience (Principle I)** — Channel preset radii (5/25/50 mi) map to the CB radio "reception range" metaphor. Proximity calculations determine who is "on frequency" within each channel. No custom slider — users tune channels, not ranges.
- [x] **Low-Latency Voice Pipeline (Principle II)** — Location fix target: 5 seconds. Proximity recalculation: under 10 seconds. Update interval: 15 seconds when moving. All configurable. Proximity calculations are local (no network round-trip needed).
- [x] **Safety & Legal Compliance (Principle III)** — Explicit permission request with explanation. Precise coordinates never leave the device. Geohash coarsening (~1 km) for any server-side data. No PII in logs. Background location disclosure per iOS App Store guidelines.
- [x] **Resilient Edge Connectivity (Principle IV)** — Proximity calculations performed locally using cached data. Last known location used when GPS unavailable (with staleness indicator). Configurable grace period for backgrounding. Continuous presence option for plugged-in devices.
- [x] **Observable & Modular Radio Stack (Principle V)** — Location service is a standalone module (`src/services/location/`). Exposes clean interface consumed by channel and presence systems. Structured logging for permission events, tracking state changes, and error conditions.

## Project Structure

### Documentation (this feature)

```
specs/001-location-layer/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```
src/
├── services/
│   └── location/
│       ├── index.ts                    # Barrel export
│       ├── LocationService.ts          # Core location tracking orchestrator
│       ├── PermissionManager.ts        # Permission request/check logic
│       ├── ProximityCalculator.ts      # Distance + hysteresis calculations
│       ├── GeohashEncoder.ts           # Lat/lng → geohash coarsening
│       ├── BackgroundLocationTask.ts   # expo-task-manager background task
│       ├── LocationConfig.ts           # Configurable thresholds (defaults + overrides)
│       ├── types.ts                    # TypeScript interfaces/types
│       └── __tests__/
│           ├── LocationService.test.ts
│           ├── PermissionManager.test.ts
│           ├── ProximityCalculator.test.ts
│           ├── GeohashEncoder.test.ts
│           └── LocationConfig.test.ts
├── hooks/
│   ├── useLocation.ts                  # React hook wrapping LocationService
│   └── __tests__/
│       └── useLocation.test.ts
└── config/
    └── defaults.ts                     # Default threshold values (configurable)
```

**Structure Decision**: Mobile (Option 3 variant). Source under `src/` following the reserved directory structure from the bootstrap plan. Location service is isolated in `src/services/location/` per the architecture guardrails (no domain logic in infra layer). React hook in `src/hooks/` bridges the service to UI components.

## Implementation Phases

### Phase 1: Permission Flow + Foreground Tracking (Story 1)

**Files to create**:
- `src/services/location/types.ts` — LocationState, PermissionStatus, LocationConfig interfaces
- `src/services/location/LocationConfig.ts` — Default thresholds with override support (FR-013)
- `src/services/location/PermissionManager.ts` — Request/check foreground + background permissions (FR-001)
- `src/services/location/LocationService.ts` — Foreground tracking with configurable interval (FR-002)
- `src/services/location/index.ts` — Barrel export
- Tests for each module (TDD: write tests first)

**Key decisions**:
- `expo-location.watchPositionAsync` for foreground tracking with `timeInterval: 15000` (configurable)
- Permission manager wraps `requestForegroundPermissionsAsync` / `requestBackgroundPermissionsAsync`
- LocationConfig reads overrides from AsyncStorage; falls back to coded defaults

### Phase 2: Geohash Coarsening + Proximity Calculation (Story 2)

**Files to create**:
- `src/services/location/GeohashEncoder.ts` — Lat/lng → geohash at precision 6 (~1.2 km cells) (FR-009)
- `src/services/location/ProximityCalculator.ts` — Haversine distance + hysteresis buffer (FR-004, FR-008)
- `src/config/defaults.ts` — Channel preset radii, hysteresis percentage, all thresholds
- Tests for each module

**Key decisions**:
- `ngeohash.encode(lat, lng, 6)` for ~1.2 km precision
- `geolib.getDistance` for Haversine distance between two points
- Hysteresis: in-range threshold = radius; out-of-range threshold = radius * 1.1 (10% buffer)
- Proximity calculator accepts channel radius as parameter — not hardcoded to presets

### Phase 3: Background Tracking + Grace Period (Story 3)

**Files to create**:
- `src/services/location/BackgroundLocationTask.ts` — `expo-task-manager` background task definition (FR-006)
- Updates to LocationService for background lifecycle management
- Updates to LocationConfig for grace period + continuous presence settings (FR-006a)
- Tests for background state transitions

**Key decisions**:
- `expo-location.startLocationUpdatesAsync` with `expo-task-manager.defineTask`
- Grace period: 30-second timer after `AppState` change to 'background'; cancel if app returns to foreground
- Continuous presence setting: stored in AsyncStorage; when enabled, skips grace period stop
- Background update options: `distanceInterval: 800` meters (~0.5 mi), `deferredUpdatesInterval: 60000` ms

### Phase 4: React Hook + Staleness Indicator

**Files to create**:
- `src/hooks/useLocation.ts` — React hook exposing location state, permission status, staleness (FR-007)
- Tests for the hook

**Key decisions**:
- Hook exposes: `{ location, permissionStatus, isStale, accuracy, requestPermission, isTracking }`
- Staleness: `isStale = true` when `Date.now() - location.timestamp > STALENESS_TIMEOUT` (default 2 min, configurable)
- Hook consumes LocationService singleton; manages subscription lifecycle via `useEffect`

## Dependencies

### Production

| Package | Purpose |
|---------|---------|
| `expo-location` | Foreground + background location tracking |
| `expo-task-manager` | Background task registration for location updates |
| `geolib` | Haversine distance calculation (pure JS, Expo-compatible) |
| `ngeohash` | Geohash encoding for location coarsening (pure JS) |

### Development

| Package | Purpose |
|---------|---------|
| `@types/ngeohash` | TypeScript types for ngeohash |

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| `expo-location` background tracking rejected by iOS App Store review | Feature blocked | Ensure Info.plist location usage descriptions are clear and accurate; background mode justified by core product purpose |
| Geohash precision too coarse for Local (5 mi) channel | False positives in proximity | Precision 6 gives ~1.2 km cells; Local channel is ~8 km radius — sufficient. Can increase to precision 7 if needed |
| Battery drain from background tracking | User churn | Configurable intervals, `pausesUpdatesAutomatically` on iOS, staleness-based throttling |
| `geolib` or `ngeohash` unmaintained | Dependency risk | Both are stable, pure-JS libs with minimal surface area. Can be replaced with inline implementations if needed |
