---
description: "Task list template for feature implementation"
---

# Tasks: iPhone Proximity CB MVP

**Input**: Design documents from `/specs/001-define-the-mvp/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Testing is mandatory per constitution (Quality Gates). Each story includes targeted validation tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

**Constitution Reminder**: Call out the principle(s) each task validates (e.g., `P-II latency probe`, `P-III moderation audit`). Add verification tasks whenever a principle imposes instrumentation, compliance, or resilience work.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions
- Use `Principle` tags (e.g., `P-I`, `P-II`) to maintain traceability back to the constitution gates.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 [P] [Setup] Scaffold MAUI solution + backend projects per plan (`src/mobile/ProximityCBApp.sln`, `src/backend/Api/Api.csproj`) and ensure Git LFS hooks enabled (`P-V`).
- [ ] T002 [P] [Setup] Add shared resource dictionaries (`src/mobile/ProximityCBApp/Resources/Styles/Tokens.xaml`, `Theme.iOS.xaml`) with design tokens aligned to HIG (`P-I`, `Design`).
- [ ] T003 [Setup] Configure repo-wide analyzers and formatting (CSharpier, .editorconfig) plus CI lint target (`infra/pipelines/lint.yml`) (`P-V`, Quality Gates).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T004 [Setup] Provision Azure infrastructure modules (ACS, Maps, Storage, Redis) via Terraform scaffolds under `infra/terraform/proximity` with state backend configured (`P-II`, `P-III`).
- [ ] T005 [Setup] Implement shared telemetry bootstrap (`src/shared/Telemetry/TelemetryHost.cs`) emitting OpenTelemetry traces for mobile+backend (`P-V`).
- [ ] T006 [Setup] Build authentication & verification middleware in `src/backend/Api/Middleware/HandleVerificationMiddleware.cs` enforcing OAuth2 tokens (`P-III`).
- [ ] T007 [Setup] Create base domain entities (`src/backend/Domain/Entities/{Channel.cs,Transmission.cs,SafetyState.cs}`) and repositories using Azure Table Storage SDK (`P-V`).
- [ ] T008 [Setup] Implement Redis cache client abstraction (`src/backend/Infrastructure/Caching/RedisCacheService.cs`) for active sessions with resilience policies (`P-IV`).
- [ ] T009 [Setup] Establish configuration system and secrets loading (Azure Key Vault integration) in `src/backend/Infrastructure/Configuration/ConfigurationExtensions.cs` (`P-III`).
- [ ] T010 [Setup] Add continuous integration pipeline stub `infra/pipelines/ci.yml` running unit tests, integration tests, lint, SBOM (`Quality Gates`).
- [ ] T011 [Setup] Validate foundational environment via smoke script `scripts/verify-foundation.sh` logging ACS/Maps connectivity results (`P-II`, `P-V`).

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Discover & Join Nearby CB Channels (Priority: P1) 🎯 MVP

**Goal**: Enable users to discover CB-style channels within a selectable radius and join with <150 ms latency.

**Independent Test**: In simulator, configure 5-mile radius, seed backend with two channels, verify channel list loads in <2 s and joining yields audio within latency target.

### Tests for User Story 1 ⚠️

- [ ] T012 [P] [US1] Write backend unit tests for channel discovery query (`tests/backend/Unit/ChannelDiscoveryTests.cs`) covering distance filtering & emergency priority (`P-I`).
- [ ] T013 [P] [US1] Create integration test harness `tests/backend/Integration/ChannelQueryTests.cs` hitting `/channels` endpoint with mocked Maps service (`P-II`).
- [ ] T014 [P] [US1] Implement MAUI UI test `src/mobile/Tests/Integration/DiscoveryFlow.Tests.cs` verifying list rendering & join CTA (`P-I`).

### Implementation for User Story 1

- [ ] T015 [P] [US1] Implement discovery service logic in `src/backend/Application/Channels/Queries/ListChannelsHandler.cs` using Azure Maps geofencing (`P-I`, `P-II`).
- [ ] T016 [US1] Wire API controller `src/backend/Api/Controllers/ChannelsController.cs` to contracts `/channels`, returning telemetry trace IDs (`P-V`).
- [ ] T017 [P] [US1] Create MAUI view models & pages (`src/mobile/ProximityCBApp/Features/ProximityCB/Discovery/DiscoveryViewModel.cs`, `DiscoveryPage.xaml`) with HIG-compliant layout (`P-I`).
- [ ] T018 [US1] Integrate ACS join flow in `src/mobile/ProximityCBApp/Features/ProximityCB/Discovery/JoinChannelCommand.cs` recording join latency metrics (`P-II`).
- [ ] T019 [US1] Implement channel metadata caching (`src/shared/Contracts/ChannelCacheModel.cs`) with Redis invalidation hooks (`P-IV`).
- [ ] T020 [US1] Add observability dashboards (Grafana/Kusto queries) for discovery latency, join success rate (`infra/monitoring/dashboards/discovery.json`) (`P-V`).
- [ ] T021 [US1] Update documentation (`docs/changelog.md`, `specs/001-define-the-mvp/spec.md` appendix) with discovery feature notes (`Documentation`).

**Checkpoint**: User Story 1 independently testable (MVP scope)

---

## Phase 4: User Story 2 - Hands-Free Push-to-Talk Conversations (Priority: P2)

**Goal**: Provide safe, hands-free push-to-talk experience with driving detection and etiquette enforcement.

**Independent Test**: In simulator with Bluetooth headset, enable driving mode, trigger wake phrase, transmit audio, and confirm manual UI is blocked above 35 mph.

### Tests for User Story 2 ⚠️

- [ ] T022 [P] [US2] Add unit tests for safety state evaluator (`tests/backend/Unit/SafetyStateEvaluatorTests.cs`) covering dual evidence requirement (`P-III`).
- [ ] T023 [US2] Create integration test `tests/backend/Integration/HandsFreeJoinTests.cs` ensuring `/channels/{id}/join` rejects unsafe state (`P-III`, `P-I`).
- [ ] T024 [P] [US2] Implement MAUI automation test `src/mobile/Tests/UI/DrivingMode.Tests.cs` verifying UI lock behavior (`Safety`).

### Implementation for User Story 2

- [ ] T025 [US2] Implement safety state service `src/backend/Application/Safety/Commands/UpdateSafetyStateHandler.cs` storing evidence in Table Storage (`P-III`).
- [ ] T026 [US2] Extend `ChannelsController` join endpoint to enforce safety checks and etiquette flags (`P-I`, `P-III`).
- [ ] T027 [P] [US2] Create MAUI driving mode controller (`src/mobile/ProximityCBApp/Features/ProximityCB/PushToTalk/DrivingModeService.cs`) listening to CoreMotion & Bluetooth (`P-III`, `P-IV`).
- [ ] T028 [US2] Build voice pipeline wrapper `src/mobile/ProximityCBApp/Features/ProximityCB/PushToTalk/VoiceRelayClient.cs` integrating ACS with adaptive bitrate settings (`P-II`).
- [ ] T029 [US2] Implement Siri Shortcut intents and wake phrase grammar (`src/mobile/ProximityCBApp/Resources/Raw/WakePhrases.yaml`) with compliance prompt (`P-III`).
- [ ] T030 [US2] Add telemetry instrumentation for push-to-talk latency, collision rate (`src/shared/Telemetry/VoiceMetrics.cs`) feeding dashboards (`P-II`, `P-V`).
- [ ] T031 [US2] Document safety operations runbook (`docs/operations/safety-mode.md`) including emergency override process (`Governance`).

**Checkpoint**: User Stories 1 AND 2 independently functional

---

## Phase 5: User Story 3 - Radius & Privacy Controls (Priority: P3)

**Goal**: Allow users to adjust discovery radius, visibility tiers, and emergency overrides with full compliance logging.

**Independent Test**: Change radius/visibility settings, verify channel results update, and confirm audit logs capture adjustments.

### Tests for User Story 3 ⚠️

- [ ] T032 [US3] Create backend unit tests for preference service (`tests/backend/Unit/PreferenceServiceTests.cs`) validating bounds & audit logging (`P-III`).
- [ ] T033 [P] [US3] Add integration test `tests/backend/Integration/PreferenceAuditTests.cs` ensuring `/preferences` responses reflect server state (`P-III`).
- [ ] T034 [P] [US3] Implement MAUI UI test `src/mobile/Tests/UI/PrivacySettings.Tests.cs` confirming HIG-compliant settings flow and emergency override messaging (`P-I`, `P-III`).

### Implementation for User Story 3

- [ ] T035 [US3] Implement preference service & storage (`src/backend/Application/Preferences/Commands/UpdatePreferencesHandler.cs`) attaching trace IDs (`P-III`, `P-V`).
- [ ] T036 [US3] Extend `PreferencesController` with PATCH endpoint per OpenAPI contract (`src/backend/Api/Controllers/PreferencesController.cs`) (`P-III`).
- [ ] T037 [P] [US3] Build MAUI settings UI (`src/mobile/ProximityCBApp/Features/ProximityCB/Safety/PrivacySettingsPage.xaml`) with tokenized controls (`P-I`).
- [ ] T038 [US3] Implement invisibility mode logic `src/backend/Application/Channels/Services/VisibilityFilter.cs` ensuring emergency overrides bypass invisibility (`P-I`, `P-III`).
- [ ] T039 [P] [US3] Add audit log exporter (`src/backend/Infrastructure/Compliance/AuditLogExporter.cs`) streaming to Azure Monitor (`P-V`).
- [ ] T040 [US3] Update documentation (`docs/changelog.md`, `docs/ops/privacy-controls.md`) with privacy workflows and compliance obligations (`Documentation`).

**Checkpoint**: All user stories independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T041 [P] [Polish] Harden error handling & retries across services (`src/backend/Infrastructure/Resilience/RetryPolicies.cs`) (`P-IV`).
- [ ] T042 [Polish] Performance tuning pass: run load tests (`tests/perf/voice-latency.k6.js`) and optimize hotspots (`P-II`).
- [ ] T043 [P] [Polish] Update quickstart walkthrough with final metrics & screenshots (`specs/001-define-the-mvp/quickstart.md`) (`Documentation`).
- [ ] T044 [Polish] Security review & threat model doc (`docs/security/threat-model.md`) signed off by security lead (`P-III`).
- [ ] T045 [Polish] Final observability audit ensuring dashboards & alerts cover Principles II–V (`infra/monitoring/alert-rules.json`) (`P-V`).
- [ ] T046 [Polish] MVP readiness review meeting notes stored in `docs/reviews/mvp-readout.md` (`Governance`).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** ➔ enables Foundational tasks.
- **Foundational (Phase 2)** ➔ must complete before US1, US2, US3.
- **User Stories (Phase 3–5)** ➔ can run in parallel once Foundational is done, but US1 delivery is the MVP gate.
- **Polish (Phase 6)** ➔ after targeted user stories complete.

### User Story Dependencies

- **US1** ➔ none (MVP baseline).
- **US2** ➔ depends on US1 infrastructure for channel join & telemetry.
- **US3** ➔ depends on foundational auth/logging, but independent of US2 endpoints.

### Within Each User Story

1. Tests (TDD) to satisfy Quality Gates.
2. Domain/services implementation.
3. API/controllers.
4. Mobile UI and integration.
5. Telemetry/documentation updates.

### Parallel Opportunities

- Setup tasks T001–T003 can be split among devs.
- Foundational tasks T004–T011 mostly parallel except auth pipeline (T006) which others depend on.
- Within US1, T015, T017, T019 can progress concurrently after tests stubbed.
- US2 and US3 phases can proceed in parallel once their respective tests and foundational pieces are ready.

---

## Parallel Example: User Story 1

```bash
# Parallelizable after test scaffolds exist
Task: T015 [P] [US1] Implement discovery handler
Task: T017 [P] [US1] Build MAUI discovery UI
Task: T019 [P] [US1] Implement channel metadata caching
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Complete Phase 1 (Setup) & Phase 2 (Foundational).
2. Deliver Phase 3 (US1) fully with telemetry + dashboards.
3. Validate end-to-end join flow in field test.

### Incremental Delivery
1. Ship US1 for pilot (MVP).
2. Layer US2 for safe driving usage.
3. Add US3 for privacy controls before GA.

### Parallel Team Strategy
- Team A: Backend services & contracts (US1/US2).
- Team B: Mobile UI/Voice pipeline (US1/US2).
- Team C: Privacy & compliance tooling (US3 + Polish).

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story independently testable
- Maintain observability + documentation discipline when closing tasks
