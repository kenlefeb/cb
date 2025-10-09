# Feature Specification: iPhone Proximity CB MVP

**Feature Branch**: `[001-define-the-mvp]`  
**Created**: 2025-10-09  
**Status**: Draft  
**Input**: User description: "Define the MVP for an iPhone-first app built in .NET MAUI that lets users have real-time conversations with other users within a specified distance. Follow the project Constitution for design, security, and testing requirements."

**Constitution Reminder**: Every story MUST state which constitution principles (Security & Compliance, Quality Gates, Performance & Reliability, Design System & Platform Guidelines, Safety Standards for In-Vehicle Usage, Observability, Architecture Guardrails, Infrastructure & Delivery, AI/Agent Policy, Documentation) it touches and the evidence that will prove compliance (metrics, UX flows, moderation hooks, etc.).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Discover & Join Nearby CB Channels (Priority: P1)

Drivers and passengers within a configurable radius want to discover active channels and join the closest CB-style voice room that matches their interest or route.

**Why this priority**: Real-time proximity discovery is the core value proposition and unlocks immediate conversations, making the MVP viable on its own.

**Independent Test**: Launch the app in a field test with seeded transmissions; verify users can set a radius, view channel list ranked by proximity/activity, and join a room with <150 ms join latency.

**Principle Alignment**: Design System & Platform Guidelines (iOS HIG-compliant UI, MAUI tokens evidence via annotated mockups); Performance & Reliability (latency dashboards showing p95 <150 ms); Observability (channel join traces with trace_id/span_id); Architecture Guardrails (clean separation between discovery service and UI).

**Acceptance Scenarios**:

1. **Given** location permissions granted and at least one active channel within 5 miles, **When** the user opens the app, **Then** the channel list displays within 2 seconds sorted by proximity and activity.
2. **Given** the user selects a channel, **When** they tap "Join", **Then** audio connects within 150 ms p95 and the UI displays channel metadata (distance, participant count).

---

### User Story 2 - Hands-Free Push-to-Talk Conversations (Priority: P2)

Users already in a channel need to transmit and receive voice messages hands-free while driving, respecting CB etiquette and safety standards.

**Why this priority**: Without hands-free push-to-talk, the product cannot meet vehicular safety requirements or deliver core CB behavior.

**Independent Test**: Simulate driving mode with Bluetooth headset; confirm voice activation, queueing, and playback operate without manual taps and apply squelch/busy indicators.

**Principle Alignment**: Safety Standards for In-Vehicle Usage (driving status detection + voice-first controls); Security & Compliance (transmission logs exclude PII, enforce authorised handles); Performance & Reliability (real-time audio pipeline jitter <30 ms); Observability (structured logs contain channel/user identifiers with trace IDs).

**Acceptance Scenarios**:

1. **Given** the user opts into driving mode, **When** they speak the wake phrase or press a steering wheel control, **Then** the app records and transmits voice without requiring screen interaction and enforces half-duplex etiquette (no overlapping transmissions).
2. **Given** the system detects >35 mph GPS speed, **When** the user attempts to open the text chat panel, **Then** the UI blocks the action and reads aloud a safety reminder.

---

### User Story 3 - Radius & Privacy Controls (Priority: P3)

Users want to adjust discovery distance, manage visibility, and control who can contact them to balance reach with privacy and compliance.

**Why this priority**: Radius control and privacy settings build trust, reduce unwanted traffic, and are necessary for legal compliance across jurisdictions.

**Independent Test**: Configure different radius values and visibility options; ensure discovery results and inbound transmission permissions change accordingly, with audit trails captured.

**Principle Alignment**: Security & Compliance (consent, logging, encrypted storage of preferences); Design System & Platform Guidelines (HIG-compliant settings pages, tokenized controls); Observability (audit logs for preference changes); Documentation (update changelog/spec per constitution).

**Acceptance Scenarios**:

1. **Given** the user sets the discovery radius to 1 mile, **When** they refresh the channel list, **Then** only channels and users within 1 mile appear.
2. **Given** the user enables "Invisible Mode", **When** other users search the area, **Then** the user’s handle does not appear while they still receive emergency broadcasts.

---

### Edge Cases

- What happens when the user enters an area with no active channels or participants? The app MUST display a friendly empty state, suggest creating a new channel, and fall back to emergency channel monitoring while logging the event for observability dashboards.
- How does system handle intermittent connectivity or high packet loss? The audio pipeline MUST degrade gracefully (adaptive bitrate, buffered retries) and queue outbound transmissions locally for ≤30 seconds, alerting the user to delays while preserving logs for compliance reviews.
- What happens if location permissions are denied or revoked mid-session? Discovery features MUST disable, prompt the user to re-enable permissions, and prevent broadcasting to comply with proximity rules.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST gather user consent for coarse location access on first launch and store the consent record with timestamp and jurisdiction (Security & Compliance).
- **FR-002**: System MUST compute dynamic channel lists within the user-selected radius using GPS/BLE inputs while maintaining p95 response time ≤2 seconds (Performance & Reliability).
- **FR-003**: Users MUST be able to join, listen, and transmit in half-duplex audio sessions with <150 ms end-to-end latency and jitter <30 ms (Performance & Reliability, Observability).
- **FR-004**: System MUST enforce driving safety mode by auto-detecting motion (>35 mph or vehicle Bluetooth connection) and limiting manual UI interactions (Safety Standards for In-Vehicle Usage).
- **FR-005**: Users MUST configure discovery radius (0.5–20 miles), visibility (public, friends, invisible), and emergency override preferences, with changes logged immutably (Security & Compliance, Documentation).
- **FR-006**: System MUST deliver emergency channel notifications (Channels 9/19 equivalency) even when users hide visibility, respecting CB etiquette mapping (Design System & Architecture Guardrails).
- **FR-007**: All audio transmissions MUST be encrypted in transit, stored for 30 days max, and annotated with trace_id/span_id, channel, timestamp, and approximate location bucket (Security & Compliance, Observability).
- **FR-008**: System MUST provide voice-first controls (wake phrase, Siri Shortcuts) for joining channels and transmitting while driving, confirmed via usability tests (Safety Standards, Design System & Platform Guidelines).
- **FR-009**: The app MUST surface real-time telemetry (latency, packet loss) to observability dashboards and flag threshold breaches before release (Observability, Quality Gates).

### Key Entities *(include if feature involves data)*

- **UserHandle**: Represents a verified operator identity; attributes include handle name, verification status, driving mode preference, visibility setting, emergency override consent.
- **Channel**: Represents a proximity-bound conversation room mapped to CB channels; attributes include channel ID, channel type (standard/emergency), participant count, active transmissions, geohash radius.
- **Transmission**: Captures individual voice packets/recordings; attributes include originating handle, timestamp, duration, quality metrics (latency, packet loss), encrypted payload reference, compliance retention flag.
- **SafetyState**: Tracks inferred driving status, connected vehicle signals, and UI lockouts; attributes include detection method, last update time, allowed interactions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of users can join a nearby channel and hear audio within 10 seconds of opening the app during field trials (Performance & Reliability).
- **SC-002**: p95 end-to-end transmission latency remains below 150 ms with packet loss ≤1% in road tests across LTE and Wi-Fi (Performance & Reliability, Observability).
- **SC-003**: 90% of driving-mode usability test participants complete a push-to-talk transmission without touching the screen (Safety Standards for In-Vehicle Usage, Design System & Platform Guidelines).
- **SC-004**: 0 compliance incidents related to unauthorized visibility or missing audit logs during the 30-day pilot (Security & Compliance, Documentation).
