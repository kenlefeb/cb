# Phase 1 Data Model – iPhone Proximity CB MVP

## Entities

### UserHandle
- **Purpose**: Represents a verified CB operator profile linking device identity to handles.
- **Key Fields**: `HandleId` (GUID), `DisplayName`, `VerificationStatus`, `VisibilityTier` (enum: Public, FriendsOnly, Invisible), `EmergencyOverrideOptIn` (bool), `DrivingModeEnabled` (bool), `LastKnownLocation` (geohash + timestamp).
- **Relationships**: One-to-many with `Transmission` (originating handle); one-to-many with `SafetyState` history.
- **Validation Rules**: Unique `DisplayName` per metro region; must have valid verification token; `VisibilityTier` defaults to Public but requires explicit consent for Public.

### Channel
- **Purpose**: CB-style room aligned with the canonical 40-channel band.
- **Key Fields**: `ChannelId` (int 1–40), `ChannelType` (enum: Standard, Emergency, Route), `GeoFence` (center lat/lon + radius), `ActiveParticipantCount`, `CurrentModerators`, `Status` (Open, Busy, Closed).
- **Relationships**: One-to-many with `Transmission`; linked to `ChannelSession` aggregates for analytics.
- **Validation Rules**: ChannelType=Emergency allowed only for 9 or 19; `GeoFence.Radius` must be within user-selected range (0.5–20 miles); `CurrentModerators` may not be empty for Standard channels in production.

### ChannelSession
- **Purpose**: Time-bounded aggregation of transmission activity for observability and compliance.
- **Key Fields**: `SessionId` (GUID), `ChannelId`, `StartTime`, `EndTime`, `PeakConcurrentParticipants`, `LatencyP95`, `PacketLossP95`.
- **Relationships**: Aggregates multiple `Transmission` records; associated with `UserHandle` participants.
- **Validation Rules**: `EndTime` auto-populated when inactivity >5 minutes; `LatencyP95` computed via telemetry ingestion.

### Transmission
- **Purpose**: Captures an audio event, metadata, and retention policy.
- **Key Fields**: `TransmissionId` (GUID), `ChannelId`, `HandleId`, `StartTimestamp`, `DurationMs`, `LatencyMetrics` (p50/p95), `PacketLoss`, `StorageBlobUri`, `ComplianceRetentionFlag` (enum: Retain30Days, DeleteOnPublish, UnderInvestigation).
- **Relationships**: Belongs to one `Channel` and one `UserHandle`; referenced by `SafetyState` for driving compliance reviews.
- **Validation Rules**: Audio payload must be encrypted; `DurationMs` ≤ 30,000; transmissions flagged `UnderInvestigation` require manual release before deletion.

### SafetyState
- **Purpose**: Tracks inferred driving state and allowed UX interactions.
- **Key Fields**: `SafetyStateId` (GUID), `HandleId`, `DetectedStatus` (Driving, Stationary, Passenger), `Evidence` (speed, Bluetooth device, Siri intent), `UiLockLevel` (enum: Full, Partial, None), `DetectedAt`, `ExpiresAt`.
- **Relationships**: Linked to `UserHandle`; referenced by `Transmission` for compliance alerts.
- **Validation Rules**: `ExpiresAt` <= `DetectedAt` + 5 minutes; `DetectedStatus=Driving` requires at least two evidence sources or explicit user confirmation.

### PrivacyPreference
- **Purpose**: Stores radius, visibility, and contact preferences per user.
- **Key Fields**: `PreferenceId` (GUID), `HandleId`, `DiscoveryRadiusMiles`, `VisibilityTier`, `AllowDirectHails` (bool), `LastUpdated`.
- **Relationships**: One-to-one with `UserHandle` (latest record); historical changes stored in audit log.
- **Validation Rules**: `DiscoveryRadiusMiles` clamped 0.5–20; updates require trace_id for audit; visibility change to Invisible triggers push of emergency override notice.

### EmergencyAlert
- **Purpose**: Represents authoritative emergency messages broadcast to all handles within an area.
- **Key Fields**: `AlertId` (GUID), `ChannelId` (=9 or 19), `IssuedBy`, `Message`, `IssuedAt`, `Region`, `ExpiresAt`.
- **Relationships**: Fan-out to all `UserHandle` records irrespective of visibility; stored for compliance review.
- **Validation Rules**: `ExpiresAt` <= `IssuedAt` + 2 hours; must include issuer credential reference; message size capped to 500 characters.

## State Transitions

### SafetyState Workflow
1. **Observation**: Inputs from CoreMotion, Bluetooth, or Siri event create/refresh `SafetyState` with `DetectedStatus`.
2. **Evaluation**: If status = Driving, set `UiLockLevel=Full` and trigger voice-only control; if Stationary, set to Partial/None based on user preference.
3. **Expiration**: After five minutes without corroborating evidence, downgrade to Passenger and allow manual controls.
4. **Override**: Emergency override temporarily relaxes UI lock but logs `Transmission` links for post-incident review.

### PrivacyPreference Revision
1. User submits change (radius/visibility) via settings.
2. API validates bounds and writes new record with `trace_id`.
3. Background job recalculates channel eligibility and updates caches.
4. Observability pipeline emits audit event to Azure Monitor and retains for SC-004 tracking.

### Channel Lifecycle
1. Channel becomes **Open** when at least one verified moderator activates it.
2. Transitions to **Busy** during active transmissions exceeding safe threshold; triggers additional moderation presence if needed.
3. After five minutes of silence, channel transitions to **Closed**, concluding the associated `ChannelSession`.
