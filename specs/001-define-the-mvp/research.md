# Phase 0 Research – iPhone Proximity CB MVP

All template unknowns resolved from feature spec. Key discoveries and design choices drive Phase 1 deliverables.

## Voice Transport & Codec Strategy
- **Decision**: Use Azure Communication Services (ACS) voice SDK for low-latency half-duplex audio with Opus @16 kHz mono, layered with custom etiquette logic in the client.
- **Rationale**: ACS provides sub-150 ms latency targets, iOS SDK support, and built-in encryption that meets Security & Compliance mandates. Opus balances bandwidth efficiency with clarity for vehicular environments.
- **Alternatives considered**: 
  - **Pure WebRTC stack** — rejected due to additional signaling infrastructure effort and lack of turnkey compliance auditing.
  - **Custom TCP/UDP streaming** — rejected for higher engineering effort and difficulty meeting observability & resilience requirements.

## Location & Radius Calculation
- **Decision**: Leverage Azure Maps geofencing APIs for proximity filtering, with MAUI location services providing coarse coordinates (100 m accuracy) cached for 60 seconds.
- **Rationale**: Azure Maps integrates with existing Azure stack, supports distance calculations, and exposes compliance-friendly logging. 60-second caching reduces battery usage while satisfying near-real-time discovery.
- **Alternatives considered**:
  - **Local Haversine calculations only** — rejected because server-side validation is needed for anti-spoofing.
  - **3rd-party SDK (Mapbox)** — rejected to minimize additional vendor contracts and reduce privacy review overhead.

## Driving Detection & Hands-Free UX
- **Decision**: Combine iOS CoreMotion speed thresholds (>35 mph), Bluetooth vehicle profile presence, and Siri Shortcut intents to toggle driving mode; disable manual UI interactions while active.
- **Rationale**: Meets Safety Standards for In-Vehicle Usage and ensures compliance with local regulations. Siri Shortcuts align with HIG accessibility guidance.
- **Alternatives considered**:
  - **Manual toggle only** — fails legal requirements and increases user error risk.
  - **OBD-II integrations** — scope creep for MVP; consider later if deeper telematics needed.

## Persistence & Audit Logging
- **Decision**: Store channel registry & safety preferences in Azure Table Storage; persist encrypted 30-day audio clips in Blob Storage with lifecycle rules; stream operational metrics to Azure Monitor via OpenTelemetry.
- **Rationale**: Table Storage satisfies lightweight schema needs with low latency; Blob Storage + lifecycle policies simplifies retention mandate; Azure Monitor integrates with existing instrumentation pipeline.
- **Alternatives considered**:
  - **Cosmos DB** — overkill for limited relational needs; higher cost.
  - **PostgreSQL** — introduces additional maintenance overhead for MVP timeframe.

## Privacy & Visibility Controls
- **Decision**: Implement privacy tiers (public, friends, invisible) enforced server-side with signed access tokens; emergency broadcasts bypass invisibility but respect minimal data exposure.
- **Rationale**: Aligns with Security & Compliance and Documentation principles; tokens enable future Android parity without new protocols.
- **Alternatives considered**:
  - **Client-side filtering only** — insecure; violates compliance logging.
  - **Always-visible model** — misaligned with spec success criterion SC-004.

## Outstanding Risks & Mitigations
- **Latency variance in low-signal regions**: Mitigate via adaptive bitrate, local queueing, and proactive alerts; monitor with synthetic drive tests.
- **Voice wake phrase false positives**: Mitigate with multi-step confirmation (wake phrase + push-to-talk hardware control) and training data updates from pilot feedback.
- **Battery drain**: Mitigate via background location update throttling and prioritizing audio threads over frequent UI refreshes.
