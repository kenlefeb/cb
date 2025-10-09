# Project Constitution

## Mission
This project delivers a location-based real-time conversation platform, similar to citizen band radios, with a **security-first**, **test-first**, **spec-driven** approach. All specs, plans, and code must comply with this Constitution.

## Security & Compliance (Non-Negotiable)
- Auth: OAuth2/OIDC; least-privilege IAM; no long-lived keys in code.
- Data: No PII in logs; encryption in transit (TLS 1.2+) and at rest (KMS).
- Dependencies: SBOM required; critical vulns fixed ≤ 7 days; no unpinned versions.

## Quality Gates
- Tests: Unit+Integration+E2E mandatory for new features; no `@Ignore`/skipped tests.
- Coverage: ≥ 80% line, ≥ 60% mutation (global); test must run in CI.
- Static: CSharpier + analyzers must pass; no warnings promoted to prod.

## Performance & Reliability
- SLOs (p95): API ≤ 300 ms; background jobs ≤ 5 min; error rate ≤ 0.1%.
- Timeouts/retries standardized; circuit breaker required for remote calls.

## Design System and Platform Guidelines

- The initial release targets **iOS devices** and must follow **Apple’s Human Interface Guidelines (HIG)** to deliver a native, intuitive user experience.

- **Design Tokens First:** All visual properties (colors, typography, spacing, radii, elevations) must be defined as reusable design tokens within the `.NET MAUI` style resources.  
  These tokens form the foundation for cross-platform theming and must be referenced rather than hard-coded in component definitions.

- **Scalable to Android:** Tokens and component abstractions must be structured so that a **Material Design 3** theme can later be introduced for Android without changing page layouts or control hierarchies. Platform-specific differences (navigation patterns, gestures, iconography) will be handled through platform styles and resource dictionaries.

- **Accessibility and Theming:** All color pairs must maintain sufficient contrast in both light and dark themes. Components must support `AppThemeBinding` for automatic theme switching and respect system-level accessibility settings (Dynamic Type, VoiceOver, etc.).

- **Iconography:** Use **SF Symbols** for iOS MVP. Maintain logical icon identifiers (e.g., `icon.add`) to allow mapping to **Material Symbols** when Android support is added.

- **Implementation Framework:** The project’s visual system shall be implemented in `.NET MAUI` using platform-specific ResourceDictionaries:
  - `Theme.iOS.xaml` and `Controls.iOS.xaml` for iOS styling.
  - Future `Theme.Android.xaml` and `Controls.Android.xaml` for Material styling.
  All must share the same token keys for consistency.

- **Design Governance:** Any new components or screens must inherit from these tokens and style dictionaries. Divergence from this system requires Design Lead or Architect approval.

## Observability
- Structured logs (JSON) with `trace_id`/`span_id`; OpenTelemetry tracing; key metrics: RPS, latency, errors; dashboards & alerts required pre-merge.

## Architecture Guardrails
- Backend: .NET LTS only; DI, clean architecture boundaries; no direct infra in domain layer.
- APIs: REST with consistent pagination & error model; breaking-change policy via versioning.
- Events: Outbox pattern; idempotent handlers.

## Infrastructure & Delivery
- IaC: Terraform only; all AWS resources defined in repo; Lambdas behind API GW; least privilege IAM.
- CI/CD: GitLab pipelines must run tests, lint, SCA, SBOM, and deploy to staged envs via approvals.
- Branching: Trunk-based; feature flags for risky changes; codeowners required.

## AI/Agent Policy
- Agents must read `/specify/constitution.md` before planning; generate plans/specs—not secret material.
- Human approval required for `/tasks`, `/implement`, and any migration plans.

## Documentation
- Every feature merges with updated SPEC, ADR (if architectural decision), and CHANGELOG.
- Public APIs documented with examples and error contracts.

## Governance & Amendments
- Amendments require approval from Tech Lead + Security + Product (2/3 quorum).
- Review Constitution quarterly or after a major incident.
