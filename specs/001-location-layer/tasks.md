# Tasks: Location Layer

**Input**: Design documents from `/specs/001-location-layer/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Tests are MANDATORY per the project constitution. TDD: write tests first, verify they FAIL, then implement.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install dependencies and create shared types/config consumed by all user stories.

- [x] T001 Install production dependencies: `npx expo install expo-location expo-task-manager` and `npm install geolib ngeohash` (P-V modular stack)
- [x] T002 [P] Install dev dependencies: `npm install -D @types/ngeohash`
- [x] T003 [P] Configure app.json with iOS location usage descriptions (`NSLocationWhenInUseUsageDescription`, `NSLocationAlwaysAndWhenInUseUsageDescription`) and `UIBackgroundModes: ["location"]`, plus Android permissions (`ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_BACKGROUND_LOCATION`) (P-III compliance)
- [x] T004 Create directory structure: `src/services/location/`, `src/services/location/__tests__/`, `src/hooks/`, `src/hooks/__tests__/`, `src/config/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared types and configuration that ALL user stories depend on. Must complete before any story work begins.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T005 Create TypeScript types and interfaces in `src/services/location/types.ts`: `UserLocation`, `PermissionStatus`, `LocationSource`, `SignalFreshness`, `NearbyUser`, `ProximityRange`, `CoarsenedLocation` (server-safe payload), and `LocationConfigValues` — per data-model.md entities and contracts (P-V clean interfaces)
- [x] T006 Write tests for LocationConfig in `src/services/location/__tests__/LocationConfig.test.ts`: test default values match data-model.md, test override persistence to AsyncStorage, test override merging with defaults, test all threshold fields are configurable per FR-013
- [x] T007 Implement LocationConfig in `src/services/location/LocationConfig.ts`: hardcoded defaults (`foregroundIntervalMs: 15000`, `stalenessTimeoutMs: 120000`, `hysteresisPercent: 10`, `gracePeriodMs: 30000`, `continuousPresence: false`, `geohashPrecision: 6`, `backgroundDistanceM: 800`, `backgroundIntervalMs: 60000`), AsyncStorage read/write for overrides, `getConfig()` and `updateConfig()` methods (FR-013)
- [x] T008 Create channel preset constants in `src/config/defaults.ts`: `CHANNEL_PRESETS` array with Local (8047m / 5mi), Regional (40234m / 25mi), Wide (80467m / 50mi) per data-model.md ProximityRange entity
- [x] T009 Create barrel export in `src/services/location/index.ts`: export all public interfaces from types, LocationConfig, and modules as they are created

**Checkpoint**: Foundation ready — types, config, and presets in place. User story implementation can begin.

---

## Phase 3: User Story 1 — Nearby Driver Discovery (Priority: P1) 🎯 MVP

**Goal**: The app detects the user's location after permission is granted and updates it every 15 seconds while moving. This is the foundational capability that all other features build on.

**Independent Test**: Launch app, grant permission, verify position confirmed within 5 seconds and updates as user moves.

### Tests for User Story 1 (TDD — write and verify these FAIL before implementation)

- [x] T010 [P] [US1] Write tests for PermissionManager in `src/services/location/__tests__/PermissionManager.test.ts`: test `requestPermission('foreground')` calls `requestForegroundPermissionsAsync`, test `requestPermission('background')` calls `requestBackgroundPermissionsAsync`, test `getPermissionStatus()` returns correct status enum, test permission denied flow returns `'denied'`, test hooks `useForegroundPermissions`/`useBackgroundPermissions` integration (FR-001, P-III)
- [x] T011 [P] [US1] Write tests for LocationService in `src/services/location/__tests__/LocationService.test.ts`: test `startTracking()` calls `watchPositionAsync` with configured interval from LocationConfig, test `stopTracking()` calls subscription removal, test `getCurrentLocation()` returns latest `UserLocation`, test `getCoarsenedLocation()` returns only `{ geohash, timestamp, accuracy }` — never lat/lng (FR-009, P-III), test `onLocationUpdate(callback)` fires on new position and returns unsubscribe function, test location update converts raw coords to `UserLocation` with geohash field (P-II latency: verify <5s mock fix)

### Implementation for User Story 1

- [x] T012 [US1] Implement PermissionManager in `src/services/location/PermissionManager.ts`: wrap `expo-location` permission APIs (`requestForegroundPermissionsAsync`, `requestBackgroundPermissionsAsync`, `getForegroundPermissionsAsync`), map expo status to `PermissionStatus` type, provide clear permission rationale string for UI consumption (FR-001, P-III)
- [x] T013 [US1] Implement LocationService in `src/services/location/LocationService.ts`: `startTracking()` using `watchPositionAsync` with `timeInterval` from LocationConfig and `accuracy: LocationAccuracy.Balanced`, `stopTracking()` to remove subscription, `getCurrentLocation()` returns latest `UserLocation`, `getCoarsenedLocation()` returns server-safe payload only, `onLocationUpdate()` subscriber pattern — ensure no lat/lng in return value of `getCoarsenedLocation` (FR-002, FR-009, P-III)
- [x] T014 [US1] Update barrel export in `src/services/location/index.ts` to include PermissionManager and LocationService

**Checkpoint**: User Story 1 complete. App can request permission and track foreground location with configurable interval. Verify tests pass. `getCoarsenedLocation()` returns only geohash — no precise coords leak (P-III).

---

## Phase 4: User Story 2 — Proximity Calculation for Channel Presets (Priority: P2)

**Goal**: The location layer calculates distance between users and determines who is "in range" for each channel preset, with hysteresis to prevent boundary flicker.

**Independent Test**: Simulate two users at known distances, verify proximity query correctly reports in-range/out-of-range for each channel preset.

### Tests for User Story 2 (TDD — write and verify these FAIL before implementation)

- [x] T015 [P] [US2] Write tests for GeohashEncoder in `src/services/location/__tests__/GeohashEncoder.test.ts`: test `encode(lat, lng)` returns geohash string at configured precision (default 6), test `decode(geohash)` returns approximate center point, test precision 6 produces ~1.2 km cells, test edge cases (antimeridian, poles, equator) (FR-009, P-III)
- [x] T016 [P] [US2] Write tests for ProximityCalculator in `src/services/location/__tests__/ProximityCalculator.test.ts`: test `getDistance()` returns correct Haversine distance in meters between two known points, test `isInRange()` returns true when distance < radius, test `isInRange()` returns false when distance > radius * 1.1 (hysteresis), test hysteresis buffer — user at exactly radius distance stays in-range, user at radius * 1.1 goes out-of-range (FR-004, FR-008), test `filterNearbyUsers()` correctly filters array against Local/Regional/Wide radii, test hysteresis percentage reads from LocationConfig (FR-013, P-I channel metaphor)

### Implementation for User Story 2

- [x] T017 [P] [US2] Implement GeohashEncoder in `src/services/location/GeohashEncoder.ts`: wrap `ngeohash.encode(lat, lng, precision)` and `ngeohash.decode(hash)`, read precision from LocationConfig (default 6), expose `encode()` and `decode()` per contract (FR-009, P-III)
- [x] T018 [P] [US2] Implement ProximityCalculator in `src/services/location/ProximityCalculator.ts`: `getDistance()` using `geolib.getDistance()`, `isInRange()` with hysteresis (in-range = distance ≤ radius, out-of-range = distance > radius × (1 + hysteresisPercent/100)), `filterNearbyUsers()` applies `isInRange` across user array — radius passed as parameter, not hardcoded (FR-004, FR-008, P-I)
- [x] T019 [US2] Update barrel export in `src/services/location/index.ts` to include GeohashEncoder and ProximityCalculator

**Checkpoint**: User Story 2 complete. Proximity calculations work against any channel radius with hysteresis. Verify: two simulated users at 4 miles apart → in-range for Local (5mi), out-of-range for nothing; at 6 miles → out-of-range for Local after hysteresis. Tests pass.

---

## Phase 5: User Story 3 — Background Location Updates (Priority: P3)

**Goal**: The app continues tracking location in the background, with a configurable grace period for "While Using" permission and an optional continuous presence mode for plugged-in devices.

**Independent Test**: Grant background permission, minimize app, drive for 10 minutes, confirm position updated during that time.

### Tests for User Story 3 (TDD — write and verify these FAIL before implementation)

- [x] T020 [P] [US3] Write tests for BackgroundLocationTask in `src/services/location/__tests__/BackgroundLocationTask.test.ts`: test task registration with `expo-task-manager.defineTask`, test `startLocationUpdatesAsync` called with `distanceInterval` and `deferredUpdatesInterval` from LocationConfig, test task callback updates LocationService with new position, test `stopLocationUpdatesAsync` called on stop (FR-006, P-I always-on CB feel)
- [x] T021 [P] [US3] Write tests for background lifecycle in `src/services/location/__tests__/LocationService.test.ts` (extend existing): test AppState 'background' event starts grace period timer (30s default), test grace period expiry calls `stopTracking()`, test app returning to foreground before grace period cancels timer and resumes tracking, test "Always" permission skips grace period and starts background task directly, test `continuousPresence: true` in config bypasses grace period regardless of permission tier (FR-006, FR-006a, P-IV resilient connectivity)

### Implementation for User Story 3

- [x] T022 [US3] Implement BackgroundLocationTask in `src/services/location/BackgroundLocationTask.ts`: define background task with `TaskManager.defineTask()`, task receives location updates and feeds them to LocationService, start/stop methods wrap `Location.startLocationUpdatesAsync` / `stopLocationUpdatesAsync` with config values (`backgroundDistanceM`, `backgroundIntervalMs`), iOS-specific: set `pausesUpdatesAutomatically: true` for battery optimization (FR-006, P-IV)
- [x] T023 [US3] Extend LocationService in `src/services/location/LocationService.ts` with background lifecycle: listen to `AppState` changes, on 'background' → check permission tier and `continuousPresence` setting, start grace period timer or background task accordingly, on 'active' → cancel grace period if running, resume foreground tracking (FR-006, FR-006a, P-IV)
- [x] T024 [US3] Update barrel export in `src/services/location/index.ts` to include BackgroundLocationTask

**Checkpoint**: User Story 3 complete. Background tracking works with "Always" permission, grace period with "While Using", and continuous presence opt-in. Verify: minimize app → location updates continue (or stop after grace period). Tests pass.

---

## Phase 6: React Hook + Staleness (Cross-Story Integration)

**Goal**: Provide a React hook that UI components consume for location state, permission status, and staleness indication.

**Independent Test**: Render a component using `useLocation()`, verify it exposes location, permission status, staleness flag, and tracking state.

### Tests (TDD)

- [x] T025 [US1] Write tests for useLocation hook in `src/hooks/__tests__/useLocation.test.ts`: test hook returns `location`, `permissionStatus`, `isStale`, `isTracking`, `accuracy`, `requestPermission`, test `isStale` becomes true when `Date.now() - location.timestamp > stalenessTimeoutMs` (default 2 min, configurable), test hook subscribes to LocationService on mount and unsubscribes on unmount, test `requestPermission()` delegates to PermissionManager, test accuracy maps from meters to 'high'/'medium'/'low'/'none' (FR-007, P-II)

### Implementation

- [x] T026 [US1] Implement useLocation hook in `src/hooks/useLocation.ts`: consume LocationService singleton via `onLocationUpdate`, compute `isStale` from configurable `stalenessTimeoutMs`, map accuracy from numeric meters to qualitative enum, expose `requestPermission` passthrough, manage subscription lifecycle in `useEffect` (FR-007, P-V clean interface for consumers)
- [x] T027 Update barrel export in `src/services/location/index.ts` to re-export `useLocation` from hooks for convenience

**Checkpoint**: React hook ready for UI consumption. Components can use `useLocation()` to get location, staleness, and permission state.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, documentation, and quality checks across all stories.

- [x] T028 [P] Verify zero lat/lng leakage: audit all exports from `src/services/location/index.ts` — confirm `getCoarsenedLocation()` is the only server-facing output, and it returns `{ geohash, timestamp, accuracy }` only (P-III security audit)
- [x] T029 [P] Verify all thresholds in LocationConfig are overridable: write an integration test in `src/services/location/__tests__/LocationConfig.test.ts` that overrides every field and confirms downstream behavior changes (FR-013)
- [x] T030 [P] Add JSDoc comments to all public interfaces in `src/services/location/types.ts` and `src/hooks/useLocation.ts` documenting parameter constraints, return types, and privacy guarantees
- [x] T031 Run full test suite and verify ≥80% line coverage across `src/services/location/` and `src/hooks/` (Constitution quality gate)
- [x] T032 Validate quickstart.md steps: install deps, configure app.json, run tests, verify on simulator (P-V operational readiness)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Phase 2
- **User Story 2 (Phase 4)**: Depends on Phase 2 — can run in parallel with US1 (different files)
- **User Story 3 (Phase 5)**: Depends on Phase 2 + Phase 3 (extends LocationService)
- **React Hook (Phase 6)**: Depends on Phase 3 (consumes LocationService)
- **Polish (Phase 7)**: Depends on all phases complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent after Foundational — MVP slice
- **User Story 2 (P2)**: Independent after Foundational — can parallel with US1 (different files: GeohashEncoder, ProximityCalculator)
- **User Story 3 (P3)**: Depends on US1 (extends LocationService with background lifecycle)

### Within Each User Story

- Tests MUST be written and verified to FAIL before implementation (TDD)
- Types/models before services
- Services before barrel exports
- Verify tests pass after implementation

### Parallel Opportunities

```
Phase 2: T006 ∥ T008 (different files: LocationConfig.test.ts ∥ defaults.ts)
Phase 3: T010 ∥ T011 (different test files)
Phase 4: T015 ∥ T016 (different test files), T017 ∥ T018 (different impl files)
Phase 5: T020 ∥ T021 (different test files)
Phase 7: T028 ∥ T029 ∥ T030 (independent validation tasks)

Cross-story: Phase 3 (US1) ∥ Phase 4 (US2) can run simultaneously after Phase 2
```

---

## Parallel Example: User Story 2

```
# Launch tests in parallel (TDD - must fail first):
T015: GeohashEncoder tests in src/services/location/__tests__/GeohashEncoder.test.ts
T016: ProximityCalculator tests in src/services/location/__tests__/ProximityCalculator.test.ts

# Launch implementations in parallel (after tests fail):
T017: GeohashEncoder in src/services/location/GeohashEncoder.ts
T018: ProximityCalculator in src/services/location/ProximityCalculator.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T004)
2. Complete Phase 2: Foundational (T005–T009)
3. Complete Phase 3: User Story 1 (T010–T014)
4. **STOP and VALIDATE**: App requests permission, tracks foreground location, returns coarsened data only
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add US1 (permission + foreground tracking) → Test → MVP!
3. Add US2 (geohash + proximity) → Test → proximity-aware platform
4. Add US3 (background tracking) → Test → always-on CB experience
5. Add React Hook (Phase 6) → Test → ready for UI integration
6. Polish (Phase 7) → Ship

---

## Notes

- All `expo-location` calls must be mocked in unit tests (runs on device only)
- `geolib` and `ngeohash` are pure JS — can be tested directly without mocks
- Background location requires physical device testing (simulator has limitations)
- The `[P]` marker means tasks touch different files and can run concurrently
- Commit after each task or logical group
