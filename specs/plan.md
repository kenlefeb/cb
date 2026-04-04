# Implementation Plan: AutoNet — Project Bootstrap

**Date**: 2026-04-03  
**Status**: Draft  
**Input**: Constitution (`/.specify/memory/constitution.md`), `CLAUDE.md`, codebase analysis

## Goal Overview

Bootstrap the AutoNet mobile application from a greenfield state to a runnable Expo project with:
- A working Expo + React Native + TypeScript scaffold
- The design-token theme system (light/dark)
- Navigation skeleton
- CI-ready linting, formatting, and test infrastructure
- Placeholder screens reflecting the CB radio metaphor (channel list, transmit view)

This plan covers **foundational infrastructure only** — no backend, no real-time voice, no auth. Those are separate feature specs that build on this foundation.

## Technical Context

**Language/Version**: TypeScript 5.x  
**Primary Dependencies**: Expo SDK 52+, React Native, React Navigation, `@expo/vector-icons`  
**Storage**: N/A (no persistence in this phase)  
**Testing**: Jest + React Native Testing Library  
**Target Platform**: iOS first, cross-platform from day one  
**Project Type**: Mobile (Expo managed workflow)  
**Performance Goals**: App cold-start < 3s on iPhone 12; 60 fps navigation  
**Constraints**: Expo managed workflow only; no native modules requiring ejection  
**Scale/Scope**: 3–4 placeholder screens, theme system, navigation shell

## Constitution Check

- [x] **Authentic CB Experience (Principle I)** — Navigation and screen naming follow CB radio metaphor (channels, transmit, scan). No functional radio logic in this phase; structure anticipates it.
- [x] **Low-Latency Voice Pipeline (Principle II)** — N/A for bootstrap. Project structure reserves `src/services/audio/` for future voice work.
- [x] **Safety & Legal Compliance (Principle III)** — No user data handled. ESLint security plugin included. Auth placeholder reserved.
- [x] **Resilient Edge Connectivity (Principle IV)** — N/A for bootstrap. Network utility directory reserved at `src/services/network/`.
- [x] **Observable & Modular Radio Stack (Principle V)** — Linting, testing, and structured project layout established. Telemetry directory reserved at `src/services/telemetry/`.

---

## Phase 0: Research & Validation

**Goal**: Confirm tooling versions and compatibility before writing any code.

**Activities**:
1. Verify latest stable Expo SDK version and its React Native version
2. Confirm React Navigation v7 compatibility with chosen Expo SDK
3. Confirm `@expo/vector-icons` ships with chosen Expo SDK
4. Validate Jest + React Native Testing Library versions for Expo

**Output**: Version lock decisions recorded in this plan or a `research.md` addendum.

---

## Phase 1: Project Scaffold

**Goal**: A runnable `npx expo start` app with TypeScript and basic config.

### Files to Create

| File | Purpose |
|------|---------|
| `app.json` | Expo app manifest (name: AutoNet, slug: autonet, iOS bundle ID) |
| `package.json` | Dependencies, scripts (`start`, `test`, `lint`) |
| `tsconfig.json` | Strict TypeScript config extending Expo's base |
| `babel.config.js` | Expo's Babel preset |
| `app/_layout.tsx` | Root layout (Expo Router) — wraps app in ThemeProvider + NavigationContainer |
| `.eslintrc.js` | ESLint config (Expo + Prettier + security plugin) |
| `.prettierrc` | Prettier config |
| `jest.config.js` | Jest config for React Native |

### Files to Modify

| File | Change |
|------|--------|
| `.gitignore` | Add `node_modules/`, `.expo/`, `ios/`, `android/`, `dist/` |

---

## Phase 2: Design Token Theme System

**Goal**: Implement the constitutionally-mandated theme system so all future UI work consumes tokens.

### Files to Create

| File | Purpose |
|------|---------|
| `src/theme/tokens.ts` | Shared design tokens: colors, spacing, typography, radii, elevation |
| `src/theme/light.ts` | Light theme mapping tokens to concrete values |
| `src/theme/dark.ts` | Dark theme mapping tokens to concrete values |
| `src/theme/ThemeProvider.tsx` | Context provider using `useColorScheme()` for auto-switching |
| `src/theme/useTheme.ts` | `useTheme()` hook for components to consume tokens |
| `src/theme/index.ts` | Barrel export |
| `src/theme/__tests__/useTheme.test.ts` | Unit tests for hook and provider |

---

## Phase 3: Navigation Shell

**Goal**: Tab-based navigation skeleton reflecting CB radio UX.

### Files to Create

| File | Purpose |
|------|---------|
| `app/(tabs)/_layout.tsx` | Bottom tab navigator (Channels, Transmit, Settings) |
| `app/(tabs)/channels.tsx` | Channel list screen (placeholder) |
| `app/(tabs)/transmit.tsx` | Transmit/PTT screen (placeholder) |
| `app/(tabs)/settings.tsx` | Settings screen (placeholder) |
| `src/components/ScreenShell.tsx` | Shared screen wrapper applying theme + safe-area |

### Icons

- Channels tab: `Ionicons/radio-outline`
- Transmit tab: `MaterialCommunityIcons/microphone`
- Settings tab: `Ionicons/settings-outline`

---

## Phase 4: Testing & CI Infrastructure

**Goal**: TDD-ready test setup and lint pipeline that satisfies quality gates.

### Files to Create

| File | Purpose |
|------|---------|
| `src/__tests__/App.test.tsx` | Smoke test: app renders without crashing |
| `src/theme/__tests__/ThemeProvider.test.tsx` | Theme switches between light/dark |
| `src/components/__tests__/ScreenShell.test.tsx` | ScreenShell applies theme tokens |

### Scripts (in `package.json`)

| Script | Command |
|--------|---------|
| `test` | `jest` |
| `test:coverage` | `jest --coverage` |
| `lint` | `eslint . --ext .ts,.tsx` |
| `format` | `prettier --check .` |
| `typecheck` | `tsc --noEmit` |

---

## Phase 5: Reserved Directory Structure

**Goal**: Create empty directories with `.gitkeep` files to signal architectural intent for future features.

### Directories to Create

```
src/
├── components/          # Shared UI components
├── screens/             # (if not using Expo Router file-based routing exclusively)
├── services/
│   ├── audio/           # Future: voice pipeline (Principle II)
│   ├── network/         # Future: connectivity & resilience (Principle IV)
│   ├── telemetry/       # Future: OpenTelemetry integration (Principle V)
│   └── auth/            # Future: OAuth2/OIDC (Principle III)
├── hooks/               # Custom hooks
├── models/              # Domain types/interfaces
├── utils/               # Pure utility functions
└── theme/               # (created in Phase 2)
```

---

## Dependencies

### Production

| Package | Purpose |
|---------|---------|
| `expo` | Managed workflow runtime |
| `expo-router` | File-based routing |
| `react-native` | Core mobile framework |
| `react` | UI library |
| `@expo/vector-icons` | Icon sets (Ionicons, MaterialCommunityIcons) |
| `react-native-safe-area-context` | Safe area insets |
| `react-native-screens` | Native screen containers |
| `expo-status-bar` | Status bar control |

### Development

| Package | Purpose |
|---------|---------|
| `typescript` | Type checking |
| `@types/react` | React type definitions |
| `jest` | Test runner |
| `@testing-library/react-native` | Component testing |
| `jest-expo` | Expo Jest preset |
| `eslint` | Linting |
| `eslint-config-expo` | Expo ESLint rules |
| `prettier` | Code formatting |
| `eslint-plugin-security` | Security lint rules |

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Expo SDK breaking changes between research and implementation | Blocked build | Pin exact SDK version in Phase 0; use `npx create-expo-app` for known-good template |
| React Navigation v7 incompatibility | Navigation won't render | Confirm compatibility in Phase 0; fall back to v6 if needed |
| Theme system over-engineering at bootstrap | Wasted time | Keep tokens minimal (colors, spacing, typography only); expand later per feature specs |
| Missing `specs/requirements.md` | Plan lacks formal requirements | This plan derives requirements from the constitution and CLAUDE.md; a formal spec should be created via `/speckit.clarify` → `/speckit.specify` before implementation |

---

## Execution Order Summary

```
Phase 0: Research & Validation        (no code)
Phase 1: Project Scaffold             (depends on Phase 0)
Phase 2: Design Token Theme System    (depends on Phase 1)
Phase 3: Navigation Shell             (depends on Phase 2)
Phase 4: Testing & CI Infrastructure  (depends on Phase 1; can overlap Phase 2–3)
Phase 5: Reserved Directory Structure (independent; can run anytime)
```

---

## Next Steps

1. **Create `specs/requirements.md`** via `/speckit.clarify` → `/speckit.specify` to formalize bootstrap requirements
2. **Get human approval** before proceeding to `/tasks` or `/implement` (per constitution)
3. Run `/tasks` to generate the actionable checklist from this plan
