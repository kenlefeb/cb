# Feature Specification: Location Layer

**Feature Branch**: `001-location-layer`  
**Created**: 2026-04-03  
**Status**: Draft  
**Input**: User description: "Location Layer"

**Constitution Reminder**: Every story MUST state which constitution principles (I-V) it touches and the evidence that will prove compliance (metrics, UX flows, moderation hooks, etc.).

## Clarifications

### Session 2026-04-03

- Q: Spec 005 (Channel/Radius Selection) states channel presets replace the custom range slider in Story 2. Should Story 2's free-form range control be kept, removed, or coexist? → A: Remove the slider. The location layer provides proximity data consumed by channel presets only (Local 5mi, Regional 25mi, Wide 50mi per spec 005).
- Q: What is the location update interval when the user is actively moving? → A: Every 15 seconds (default). All operational metrics and thresholds (update intervals, staleness timeout, hysteresis buffer, etc.) must be overridable by configuration.
- Q: With "While Using" permission, should the system stop location tracking immediately when backgrounded, or use a grace period? → A: Keep tracking for a configurable grace period (default 30 seconds) after backgrounding, then stop. Additionally, an optional "continuous background presence" setting allows devices (e.g., plugged-in) to maintain location tracking in the background even with "While Using" permission.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Nearby Driver Discovery (Priority: P1)

As a driver using AutoNet, I want the app to automatically detect my current location so that I can see and communicate with other drivers within range, just like a CB radio picks up nearby transmissions.

**Why this priority**: Location awareness is the foundational capability of the entire platform. Without knowing where users are, no proximity-based features (channels, voice, alerts) can function. This is the minimum viable slice that enables all other features.

**Independent Test**: Can be fully tested by launching the app, granting location permission, and verifying the app displays the user's approximate position and a range indicator. Delivers value by confirming the core premise works: the app knows where you are.

**Principle Alignment**:
- **Principle I (Authentic CB Experience)**: CB radios inherently operate on proximity; the location layer recreates this by defining a geographic "reception range" around each user.
- **Principle III (Safety & Legal Compliance)**: Location data is sensitive PII. The system must request explicit user consent, never log precise coordinates, and encrypt location data in transit and at rest.
- **Principle IV (Resilient Edge Connectivity)**: Location must continue to function (even at reduced accuracy) when connectivity is intermittent, as drivers frequently pass through areas with poor signal.

**Acceptance Scenarios**:

1. **Given** the app is launched for the first time, **When** the user reaches the main screen, **Then** the system prompts for location permission with a clear explanation of why location is needed.
2. **Given** the user has granted location permission, **When** the app is active, **Then** the system determines the user's current location within 5 seconds and displays a confirmation indicator.
3. **Given** the user denies location permission, **When** the app attempts to load location-dependent features, **Then** the system displays a friendly message explaining that location is required for the core experience and offers a way to enable it.

---

### User Story 2 - Proximity Calculation for Channel Presets (Priority: P2)

As the AutoNet platform, I need the location layer to calculate proximity between users based on channel preset radii (Local 5mi, Regional 25mi, Wide 50mi) so that the channel system (spec 005) can determine who is "in range" for each channel.

**Why this priority**: Once the system knows user locations (P1), the next most valuable capability is computing proximity against the channel radii. This is the bridge between raw location data and the channel-based UX that users interact with. No custom range slider is exposed — users select channels, and the location layer evaluates proximity for the selected channel's radius.

**Independent Test**: Can be tested by placing two simulated users at known distances and verifying the proximity calculation correctly reports whether they are within a given channel radius. Delivers value by enabling the channel system to scope messages and presence by proximity.

**Principle Alignment**:
- **Principle I (Authentic CB Experience)**: Channel presets mirror CB radio channel selection. The location layer serves this metaphor by determining who is "on frequency" within each channel's range.
- **Principle IV (Resilient Edge Connectivity)**: Proximity calculations should be performable locally using cached location data so that the feature continues to work during brief connectivity drops.

**Acceptance Scenarios**:

1. **Given** the location layer has positions for two users, **When** a proximity query is made for the Local channel (5 miles), **Then** users within 5 miles are reported as "in range" and users beyond 5 miles are not.
2. **Given** a user switches from Local to Wide channel, **When** the proximity is recalculated, **Then** the set of "in range" users expands to include those within 50 miles.
3. **Given** a user is near the boundary of a channel's radius, **When** proximity is evaluated, **Then** the hysteresis buffer (10% of channel radius) prevents rapid toggling of in-range status.

---

### User Story 3 - Background Location Updates (Priority: P3)

As a driver, I want the app to continue tracking my location while running in the background so that other users can still see me on the channel and I receive alerts about nearby activity even when the app is not in the foreground.

**Why this priority**: Background location is essential for a realistic CB radio experience (a radio doesn't stop working when you look away), but it introduces significant battery, privacy, and platform policy considerations. It builds on P1 and P2.

**Independent Test**: Can be tested by granting background location permission, minimizing the app, driving for 10 minutes, and confirming the app's recorded position updated during that time. Delivers value by maintaining presence continuity.

**Principle Alignment**:
- **Principle I (Authentic CB Experience)**: CB radios operate continuously; background location maintains this always-on feel.
- **Principle III (Safety & Legal Compliance)**: Background location requires enhanced disclosure under iOS App Store guidelines and applicable privacy regulations. Must clearly explain battery impact and data usage. Required iOS Info.plist keys: `NSLocationWhenInUseUsageDescription`, `NSLocationAlwaysAndWhenInUseUsageDescription`, and `UIBackgroundModes: ["location"]`. Background mode justification: maintaining driver presence on shared channels for real-time communication.
- **Principle IV (Resilient Edge Connectivity)**: Must handle transitions between foreground/background gracefully, including GPS signal loss and recovery.

**Acceptance Scenarios**:

1. **Given** the user has granted "Always" location permission, **When** the app moves to the background, **Then** location updates continue at a reduced frequency (at least once per minute).
2. **Given** the app is in the background, **When** the user's location changes significantly (more than 0.5 miles), **Then** the system updates the user's position for proximity calculations.
3. **Given** the user has only granted "While Using" permission and continuous background presence is disabled, **When** the app moves to the background, **Then** the system continues tracking for a configurable grace period (default 30 seconds), then stops. Tracking resumes when the app returns to the foreground.
4. **Given** the user has enabled "continuous background presence" in settings, **When** the app moves to the background, **Then** location tracking continues indefinitely regardless of the "While Using" permission level, maintaining the user's presence on nearby channels.

---

### Edge Cases

- What happens when the user is stationary for an extended period? The system should reduce location update frequency to conserve battery while still maintaining the user's presence on nearby channels.
- What happens when GPS signal is unavailable (tunnels, parking garages)? The system should retain the last known location with a staleness indicator, and resume tracking when signal returns.
- What happens when two users are at exactly the boundary of each other's range? The system should apply a small hysteresis buffer (e.g., 10% of range) to prevent users from rapidly appearing and disappearing from each other's channel lists.
- What happens when the device's location services are disabled system-wide? The system should detect this and guide the user to the device settings.
- What happens in regions where location services behave differently (e.g., reduced GPS accuracy in dense urban areas)? The system should function with degraded accuracy and avoid presenting false precision to the user.
- What happens when the user revokes location permission while the app is running? The system should stop tracking, clear cached location, and show a re-enable prompt.
- What happens when the user's "Always" permission is downgraded to "While Using" while the app is backgrounded? The system should stop the background task, enter the grace period, and stop tracking when the grace period expires.
- What happens on first launch vs. returning user? First launch shows the permission prompt with rationale; a returning user with prior grant skips directly to tracking.
- What happens when the OS kills the background task due to resource pressure? The system should re-register the background task on the next foreground resume.
- What happens when the app is force-quit (not just backgrounded)? All tracking stops. The system restarts tracking on next app launch if permission is still granted.
- What happens when the user has iOS 14+ "approximate location" enabled instead of precise? Geohash precision degrades; the system should function correctly but display a degraded accuracy indicator to the user.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST request location permission from the user before accessing any location data, providing a clear explanation of why location is needed for the CB radio experience.
- **FR-002**: System MUST determine the user's current geographic position and update it at least every 15 seconds (configurable) while the user is actively moving.
- **FR-003**: System MUST support proximity calculations against channel preset radii: Local (5 miles), Regional (25 miles), and Wide (50 miles), as defined by the Channel/Radius Selection feature (spec 005).
- **FR-004**: System MUST calculate distance between users to determine who is "in range" for channel participation.
- **FR-005**: System MUST persist the user's selected channel (and its associated radius) locally across app sessions, as defined by the Channel/Radius Selection feature (spec 005).
- **FR-006**: System MUST support both foreground and background location tracking, respecting the permission level granted by the user. When the user has "While Using" permission and the app is backgrounded, the system MUST continue tracking for a configurable grace period (default 30 seconds) before stopping. When the app returns to the foreground after the grace period has expired, tracking MUST resume immediately.
- **FR-006a**: System MUST provide an optional "continuous background presence" setting that, when enabled, maintains location tracking in the background regardless of permission tier. This setting is intended for devices that are plugged in or where battery life is not a concern.
- **FR-007**: System MUST display a staleness indicator when the user's location has not been updated for more than 2 minutes.
- **FR-008**: System MUST apply a hysteresis buffer of 10% of the configured range to prevent rapid toggling of nearby-user visibility at range boundaries.
- **FR-009**: System MUST never transmit or store the user's precise coordinates on any server; proximity calculations should use obfuscated or coarsened location data. No location data (including geohash) may appear in crash reports, analytics, or diagnostic logs. The server-bound accuracy field MUST use a qualitative enum ('high'/'medium'/'low'/'none'), not numeric meters, to prevent precision metadata from narrowing geohash ambiguity. (Principle III)
- **FR-010**: System MUST gracefully degrade when location services are unavailable, using last known location with clear user-facing indication of reduced accuracy. If no GPS fix is obtained within 30 seconds, the system MUST fall back to network-based location. After 2 minutes with no fix from any source, the location MUST be marked stale. When accuracy exceeds 1000 meters, the system MUST display "approximate" rather than numeric accuracy values.
- **FR-011**: System MUST respect the user's locale to display distance in miles or kilometers.
- **FR-012**: System MUST reduce location update frequency when the user is stationary to conserve battery. Stationary is defined as no movement exceeding 50 meters within the current update interval. When stationary, the system MUST progressively double the update interval, up to a maximum of 60 seconds. Normal update frequency resumes when movement is detected.
- **FR-013**: All operational thresholds in this spec (update intervals, staleness timeout, hysteresis buffer percentage, background update frequency, etc.) MUST be overridable by configuration without requiring a code change.
- **FR-014**: System MUST handle runtime permission revocation gracefully: stop all active tracking, clear the cached location, and display a prompt guiding the user to re-enable location permission. This includes the case where "Always" permission is downgraded to "While Using" while the app is backgrounded — the system MUST stop the background task and enter the grace period.
- **FR-015**: System MUST clear all on-device location data (cached position, stored overrides) when the user logs out or deletes their account.

### Key Entities

- **UserLocation**: Represents a user's geographic position at a point in time. Key attributes: user identifier, latitude/longitude (device-local only), coarsened grid cell (for server-side proximity), timestamp, accuracy level, source (GPS/network/cached).
- **ProximityRange**: Represents the radius associated with a channel preset. Key attributes: channel identifier, distance value, distance unit (miles/kilometers). Defined by the Channel/Radius Selection feature (spec 005); consumed by the location layer for proximity calculations.
- **NearbyUser**: Represents another user detected within range. Key attributes: user identifier, approximate distance, direction (optional), signal freshness (how recently their location was updated).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of users who grant location permission see their position confirmed within 5 seconds of app launch. (Principle II alignment: low-latency experience)
- **SC-002**: When a user switches channels, the proximity calculation completes and the updated nearby-user set reflects the new channel's radius within 10 seconds.
- **SC-003**: Background location tracking consumes no more than 5% additional battery per hour compared to the app being closed, as reported by users in beta testing.
- **SC-004**: The system correctly identifies 98% of users who are within the configured range as "nearby" (false-negative rate below 2%).
- **SC-005**: Zero instances of precise user coordinates appearing in server logs, network payloads transmitted to the backend, or persistent server-side storage. (Principle III compliance)
- **SC-006**: When location services become unavailable, 100% of affected users see a clear status indicator within 5 seconds.

## Assumptions

- The mobile device has GPS and/or network-based location hardware available (standard for modern smartphones).
- The app will target iOS first; iOS location permission model ("While Using" vs "Always") is the baseline. Android equivalents will follow the same permission tiers.
- Proximity calculations between users will eventually involve a backend service, but this spec focuses on the client-side location layer. Server-side proximity matching is a separate feature spec.
- The channel preset radii (Local 5mi, Regional 25mi, Wide 50mi) are appropriate for the driving use case: Local covers city/neighborhood, Regional covers a metro area or highway corridor, Wide covers a large region. These are defined by spec 005 and consumed by this layer.
- Location data coarsening (e.g., geohashing to ~1 km grid cells) provides sufficient precision for proximity matching while protecting user privacy.
- Battery optimization strategies (reduced update frequency when stationary, background throttling) are acceptable trade-offs for user experience continuity.
- On-device location data is ephemeral (latest position only, not persisted to disk as a history); encryption at rest is not applicable for this spec since no location history is stored.
- The iOS blue status bar indicator for background location is system-managed and not controllable by the app; no app-level requirement is needed.
- Channel preset ownership and persistence requirements are defined by spec 005 (Channel/Radius Selection); this spec consumes but does not own those presets. FR-005 is implemented by spec 005.
- Locale-aware distance display (FR-011) depends on locale detection, which is deferred to a globalization/i18n specification.
- Google Play Store background location policy compliance and Android 12+ approximate location handling are deferred to the Android platform adaptation phase.
- Server-side proximity matching scope boundaries are defined by spec 007; this spec provides only the client-side location layer.
