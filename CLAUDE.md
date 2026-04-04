# AutoNet — Claude Code Context

## Project

Location-based real-time conversation platform modeled after citizen band (CB) radio. Users transmit voice on shared channels to nearby listeners.

**Constitution**: `cb/.specify/memory/constitution.md` — read before planning any feature.

## Tech Stack

- **Mobile**: Expo (managed workflow) + React Native + TypeScript
- **Target**: iOS first, cross-platform from day one (`.ios.tsx` / `.android.tsx` for diffs)
- **Backend**: REST APIs via AWS Lambda + API Gateway; IaC via Terraform
- **Theme**: Design tokens in `theme/tokens.ts`; light/dark via `theme/light.ts` + `theme/dark.ts`; consumed via `useTheme()`
- **Icons**: `@expo/vector-icons` (prefer Ionicons or MaterialCommunityIcons)

## SpecKit Workflow

All feature work follows this spec-driven sequence. Prompts live in `cb/.github/prompts/`:

| Command | Prompt file | Purpose |
|---------|------------|---------|
| `/speckit.clarify` | `speckit.clarify.prompt.md` | Gather requirements |
| `/speckit.specify` | `speckit.specify.prompt.md` | Write feature spec |
| `/speckit.plan` | `speckit.plan.prompt.md` | Create implementation plan |
| `/speckit.tasks` | `speckit.tasks.prompt.md` | Generate task list (TDD order) |
| `/speckit.implement` | `speckit.implement.prompt.md` | Execute tasks |
| `/speckit.checklist` | `speckit.checklist.prompt.md` | Validate against checklists |

Specs and plans live under `specs/[###-feature-name]/` (created by SpecKit scripts).

## Key Paths

```
.specify/memory/constitution.md   # Project constitution (authoritative)
.specify/templates/               # Spec, plan, tasks, checklist templates
.specify/scripts/                 # check-prerequisites.sh and helpers
.github/prompts/                  # SpecKit prompt files
```

## Quality Gates (Non-Negotiable)

- **TDD**: Write tests first; verify they FAIL before implementing
- **Coverage**: ≥ 80% line, ≥ 60% mutation
- **Lint**: ESLint + Prettier must pass; no warnings in prod
- **Security**: OAuth2/OIDC auth; no PII in logs; TLS 1.2+; no unpinned deps
- **SLOs**: API p95 ≤ 300 ms; error rate ≤ 0.1%
- **SBOM**: Required; critical vulns fixed ≤ 7 days

## Architecture Guardrails

- No direct infra access in domain layer
- Outbox pattern for events; idempotent handlers
- Circuit breaker required for all remote calls
- Structured JSON logs with `trace_id`/`span_id`; OpenTelemetry tracing
- Human approval required before `/tasks`, `/implement`, or migration plans
