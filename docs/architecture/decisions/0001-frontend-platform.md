# ADR 0001: Frontend Platform
- Status: Accepted
- Date: 2026-12-23
- Decision owners: ARAZ DUO maintainers

## Context
ARAZ DUO is planned as a long-lived browser product with a substantial library of independent games, bilingual interfaces, theme customization, local persistence, and demanding responsive UX. The existing prototype is static HTML, CSS, and vanilla JavaScript and has no build, type-check, or automated test pipeline.

## Decision
Adopt React + TypeScript strict mode + Vite as the application foundation. Use Tailwind CSS for utility composition with design tokens and authored CSS for branded components. Use Vitest and Testing Library for unit/component tests and Playwright for browser-level tests. Use Lucide React for interface icons. Use native hash routing for the first static product experience to keep deep links host-portable without an extra dependency; reconsider a routing package only if route complexity requires it.

Game engines remain framework-agnostic TypeScript modules. React is a presentation and orchestration layer, not a game-rules engine.

## Hosting and cost
The first release remains static and local-first. The build output must be portable across static hosting providers. Start with free tiers and avoid provider-specific SDKs in core code. A future paid hosting or backend migration must be possible through adapters and configuration rather than a rewrite.

## Consequences
Positive: typed boundaries, reusable components, testable engines independent from UI, mature accessibility ecosystem, and static deployment with near-zero initial hosting cost.

Trade-offs: more tooling than plain HTML, dependency and bundle-size discipline, and the fact that React alone does not guarantee quality.

## Rejected alternatives
- Vanilla JavaScript: too weakly constrained for the planned long-lived domain complexity.
- React without TypeScript: leaves critical game and persistence contracts less safe.
- A server-rendered/full-stack framework: adds runtime and hosting complexity not justified by a local-first static first release.
