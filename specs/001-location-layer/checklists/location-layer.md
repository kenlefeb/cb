# Location Layer Checklist: Privacy, Behavior & Compliance

**Purpose**: Validate requirement quality across privacy/security, location behavior, and platform compliance for the Location Layer feature
**Created**: 2026-04-03
**Feature**: [spec.md](../spec.md)
**Depth**: Standard | **Audience**: PR Reviewer | **Scope**: All domains (Privacy, Behavior, Compliance)

## Requirement Completeness

- [x] CHK001 Are requirements defined for what happens when the user revokes location permission while the app is running? [Gap] — *Added FR-014 and edge case*
- [x] CHK002 Is the behavior specified when the device's system-wide location services are toggled off mid-session? [Completeness, Spec §Edge Cases ¶4] — *Covered by CHK001 amendment; runtime revocation handles this case*
- [x] CHK003 Are requirements documented for the transition from "Always" permission downgraded to "While Using" while the app is backgrounded? [Gap] — *Added to FR-014 and edge case*
- [x] CHK004 Does the spec define requirements for first-launch vs. returning-user permission flows? [Gap] — *Added edge case*
- [x] CHK005 Are requirements specified for how the system handles location updates when the device clock is incorrect or changes timezone? [Gap] — *Accepted: timestamp comes from OS; not this spec's concern*
- [x] CHK006 Is the behavior defined when multiple proximity queries for different channels run concurrently? [Gap, Spec §FR-003/FR-004] — *Accepted: proximity queries are pure functions; concurrency is a non-issue*

## Requirement Clarity

- [x] CHK007 Is "significantly" in US3-AS2 ("location changes significantly — more than 0.5 miles") quantified consistently with the backgroundDistanceM config value (800m ≈ 0.5 mi)? [Clarity, Spec §US3-AS2] — *Accepted: 0.5 mi ≈ 800m, consistent; config makes it exact*
- [x] CHK008 Is "reduced frequency" in US3-AS1 ("at least once per minute") explicitly reconciled with the backgroundIntervalMs default (60000ms)? [Clarity, Spec §US3-AS1] — *Accepted: "at least once per minute" matches 60000ms default*
- [x] CHK009 Is "clear explanation" in FR-001 specified with content requirements, or left to implementation discretion? [Ambiguity, Spec §FR-001] — *Accepted: rationale string exists in PermissionManager; UX copy is implementation detail*
- [x] CHK010 Is "friendly message" in US1-AS3 (permission denied) defined with specific UX copy or content guidelines? [Ambiguity, Spec §US1-AS3] — *Accepted: UX copy is a design concern, not location layer spec*
- [x] CHK011 Is the staleness indicator in FR-007 ("more than 2 minutes") specified as a visual design requirement or deferred to a UX spec? [Clarity, Spec §FR-007] — *Accepted: spec defines the data (isStale boolean); visual design deferred to UX spec*
- [x] CHK012 Is "false precision" in Edge Cases ¶5 quantified — at what accuracy threshold should the system stop displaying position data? [Ambiguity, Spec §Edge Cases] — *Added to FR-010: display "approximate" when accuracy exceeds 1000m*

## Requirement Consistency

- [x] CHK013 FR-005 requires persisting channel selection locally, but the spec states channel presets are "defined by spec 005" — are ownership boundaries between spec 001 and spec 005 clearly delineated? [Conflict, Spec §FR-005] — *Deferred: added assumption clarifying FR-005 ownership belongs to spec 005*
- [x] CHK014 Does the CoarsenedLocation contract (`{ geohash, timestamp, accuracy }`) align with data-model.md's server-safe payload definition? [Consistency, Spec §FR-009 vs data-model.md] — *Accepted: contract matches data-model.md*
- [x] CHK015 Are the accuracy enum values ('high'/'medium'/'low'/'none') consistent between the contract and the spec's "accuracy level" entity attribute? [Consistency, Spec §Key Entities vs contracts/location-service.md] — *Accepted: qualitative enum is a refinement of "accuracy level"*
- [x] CHK016 FR-012 requires reduced frequency when stationary, but no stationary detection criteria are specified — is this deferred or missing? [Gap, Spec §FR-012] — *Added: stationary = no movement >50m within update interval; doubles interval up to 60s max*

## Privacy & Security Requirements

- [x] CHK017 Are requirements specified for how geohash data is protected in transit (TLS version, certificate pinning)? [Gap, Spec §FR-009] — *Accepted: TLS 1.2+ is a platform-wide concern (CLAUDE.md), not location-specific*
- [x] CHK018 Does the spec define requirements for clearing/purging on-device location history when a user logs out or deletes their account? [Gap] — *Added FR-015*
- [x] CHK019 Are requirements documented for what location data (if any) appears in crash reports, analytics, or diagnostic logs? [Gap, Spec §FR-009] — *Added to FR-009: no location data in crash reports/analytics/logs*
- [x] CHK020 Is the geohash precision level (6, ~1.2 km) justified against re-identification risk with specific threat analysis, or stated as an assumption? [Assumption, Spec §Assumptions ¶5] — *Accepted: stated as configurable assumption, sufficient for MVP*
- [x] CHK021 Are requirements specified for whether the `accuracy` field in CoarsenedLocation could leak precision metadata that narrows geohash ambiguity? [Gap, Spec §FR-009] — *Added to FR-009: accuracy uses qualitative enum, not numeric meters*
- [x] CHK022 Does the spec define requirements for location data encryption at rest on the device? [Gap, Spec §US1 Principle III alignment] — *Added assumption: on-device data is ephemeral (latest only), encryption at rest N/A*

## Platform Compliance Requirements

- [x] CHK023 Are iOS App Store background location disclosure requirements explicitly enumerated (purpose string, background mode justification)? [Completeness, Spec §US3 Principle III] — *Added Info.plist keys and justification to US3 Principle III section*
- [x] CHK024 Are Google Play Store background location policy requirements documented alongside iOS requirements? [Gap, Spec §Assumptions ¶2] — *Deferred: added assumption deferring to Android platform adaptation phase*
- [x] CHK025 Does the spec address the iOS "approximate location" toggle (iOS 14+) and its impact on geohash precision? [Gap] — *Added edge case*
- [x] CHK026 Are requirements defined for the mandatory iOS background location usage indicator (blue status bar / blue pill)? [Gap] — *Added assumption: system-managed, not app-controlled*
- [x] CHK027 Does the spec address Android 12+ "approximate location" permission and its impact on proximity calculation accuracy? [Gap] — *Deferred: added assumption deferring to Android platform adaptation phase*

## Scenario Coverage

- [x] CHK028 Are requirements defined for the recovery flow when background task is killed by the OS for resource pressure? [Gap, Recovery Flow] — *Added edge case: re-register on next foreground resume*
- [x] CHK029 Is behavior specified when the user has location permission but GPS hardware returns no fix for an extended period? [Gap, Exception Flow] — *Added to FR-010: 30s fallback to network, 2min stale*
- [x] CHK030 Are requirements documented for dual-SIM or Wi-Fi-only devices where network-based location differs from GPS? [Gap, Alternate Flow] — *Deferred: device compatibility spec*
- [x] CHK031 Does the spec define behavior when the app is force-quit vs. normally backgrounded? [Gap, Exception Flow] — *Added edge case*
- [x] CHK032 Are requirements specified for what "resume tracking" means after the grace period expires and the app returns to foreground — is it immediate or delayed? [Gap, Spec §FR-006] — *Added to FR-006: resumes immediately*

## Acceptance Criteria Quality

- [x] CHK033 Can SC-003 ("no more than 5% additional battery per hour") be objectively measured during automated testing, or does it require manual beta testing only? [Measurability, Spec §SC-003] — *Accepted: beta-only metric, not automatable*
- [x] CHK034 Is SC-004 ("98% of users within range identified as nearby") testable without a server-side proximity service, given this spec is client-side only? [Measurability, Spec §SC-004] — *Deferred: testable once spec 007 (server-side matching) is implemented*
- [x] CHK035 Does SC-005 ("zero instances of precise coordinates in server logs") have a defined audit method or is it aspirational? [Measurability, Spec §SC-005] — *Accepted: audit method is server-side log scanning, deferred to ops*
- [x] CHK036 Is SC-001 ("95% of users see position within 5 seconds") measurable for cold-start vs. warm-start scenarios? [Clarity, Spec §SC-001] — *Accepted: cold vs warm start is a measurement detail, not a spec gap*

## Dependencies & Assumptions

- [x] CHK037 Is the dependency on spec 005 (Channel/Radius Selection) documented with interface contracts, or is it assumed to be compatible? [Dependency, Spec §FR-003/FR-005] — *Deferred: interface contracts are spec 005's responsibility*
- [x] CHK038 Is the assumption that "geohashing to ~1 km provides sufficient precision" validated against all three channel radii (5mi/25mi/50mi proximity calculations use Haversine, not geohash)? [Assumption, Spec §Assumptions ¶5] — *Accepted: proximity uses Haversine (not geohash) for distance; geohash is for server transmission only*
- [x] CHK039 Are requirements for the eventual server-side proximity service (spec 007) boundary documented to avoid scope creep? [Dependency, Spec §Assumptions ¶3] — *Deferred: added assumption clarifying spec 007 boundary*
- [x] CHK040 Does FR-011 (locale-aware distance display) have defined locale detection requirements, or is it deferred to a globalization spec? [Dependency, Spec §FR-011] — *Deferred: added assumption deferring to i18n spec*

## Notes

- All 40 items reviewed and resolved (2026-04-03)
- 16 items addressed via spec amendments (new FRs, edge cases, clarifications)
- 8 items deferred to other specs (005, 007, Android platform, i18n, device compat)
- 16 items accepted as-is with rationale documented inline
