# ADR-0001: Platform Architecture

- **Status:** Accepted
- **Date:** 2026-12-23
- **Scope:** ARAZ DUO v1 and long-term product evolution
- **Roadmap:** [Project phases](../../فاز.md)

## Context

ARAZ DUO is a long-lived, bilingual collection of local two-player browser games. The first release includes six game packs and three complete board games. It must provide a premium, responsive experience on mobile, tablet and desktop, remain inexpensive to operate initially, and preserve a practical path to online play, identity, cloud saves and paid infrastructure later.

A simple static page is insufficient for the intended product size. Introducing a backend, server rendering or a large state-management stack before the product needs them would add cost and operational risk without improving the first release.

## Decisions

### 1. Application architecture

- Use **React** for the user interface and reusable components.
- Use **TypeScript with strict compiler checks** for application, domain and game code.
- Use **Vite** for development and production builds.
- Use **Tailwind CSS together with project-owned design tokens and CSS components**. Tailwind is a styling tool, not the design system itself.
- Keep the first release as a static client-side application.
- Use the current hash-based routing approach while the route set remains small and compatible with static hosting. Re-evaluate a routing library if nested routes or route complexity justify it.
- Use React state and focused context providers for UI state. Add a global state library only when a demonstrated cross-feature requirement justifies it.

### 2. Game domain boundary

- Every game lives under `src/games/<pack>/<game-id>`.
- Each game exposes a typed module definition and rules engine that does not import React or depend on DOM APIs.
- Engines own game state, rules, legal actions, validation and results. UI components render snapshots and submit typed actions; they must not tell the engine whether an answer was correct.
- Shared platform services such as players, turns, sessions, settings, persistence and scoring belong outside individual game modules.
- A game-specific visual theme must never alter game rules or persisted domain state.

### 3. State and persistence

- Use **LocalStorage** for small preferences and versioned settings only.
- Use **IndexedDB** for structured game saves, records and larger local data.
- Put storage behind typed repository/adapter interfaces. Domain and UI code must not depend directly on a vendor-specific cloud database.
- Version persisted schemas and provide explicit migrations. Invalid or future-version data must fail safely without destructive overwrite.
- Keep local game data on the device in v1. Do not send player names, scores or game state to a server.

The IndexedDB repository and complete game-session resume flow are planned platform work. This ADR defines the target architecture and does not claim those features are already implemented.

### 4. Localization and design

- Support Persian and English from the start.
- Use one translation catalog for all user-visible copy.
- Direction is a first-class layout property: Persian uses RTL and English uses LTR.
- Search must be language-independent and include both localized titles/descriptions, stable IDs, pack names and tags.
- Maintain a shared design system for typography, spacing, color, surfaces, focus, motion and interaction states.
- Respect keyboard interaction, visible focus, contrast and `prefers-reduced-motion`.

### 5. Quality engineering

- Use **Vitest** for domain, engine, repository and component tests.
- Use **Playwright** for browser-level desktop and mobile flows.
- CI must install from the lockfile and run TypeScript, lint, unit tests and production build. Browser smoke tests run on pull requests.
- Game rules require boundary and invalid-action tests, not only happy-path tests.
- Accessibility, performance, dependency/security review and real-host deployment checks are release gates.

### 6. Hosting and future infrastructure

- The first release must build to static assets and work on any compatible static host.
- GitHub Pages is an initial free hosting option, not an architectural dependency.
- Build base paths and deployment settings must be configurable. Production deployment must publish Vite's build output, not raw TSX or an unrelated default Jekyll site.
- Do not introduce a backend for v1 local multiplayer.
- If online multiplayer, identity, cloud saves or cross-device sync become necessary, add them behind service interfaces and explicit privacy/security boundaries.
- Free tiers may be used initially, but the design must permit upgrading capacity or changing providers without rewriting game engines.

## Alternatives considered

| Alternative | Decision | Reason |
|---|---|---|
| Vanilla JavaScript | Rejected | Weak domain contracts and higher long-term maintenance cost for many games |
| React without TypeScript | Rejected | UI types alone do not protect game rules, persisted state or module boundaries |
| Next.js / server rendering | Deferred | The first release is static local play and does not need server rendering |
| Backend and accounts in v1 | Rejected | Adds cost, privacy obligations and operational complexity before online features exist |
| Redux from day one | Rejected | Current state is local and bounded; add a state library only when evidence warrants it |
| Provider-specific storage SDKs inside games | Rejected | Creates lock-in and couples domain logic to infrastructure |

## Consequences

### Positive

- Game rules can be tested without rendering React.
- New games can be added without rewriting the application shell.
- The product can be hosted cheaply and moved between static hosts.
- Future cloud and online capabilities can be introduced behind adapters.
- Bilingual UX and design consistency are architectural requirements rather than late-stage patches.

### Trade-offs

- The team must maintain clear module contracts and repository boundaries.
- Static v1 cannot provide online matchmaking or cross-device synchronization.
- IndexedDB migrations and browser storage failure modes require explicit testing.
- Strict typing and automated tests add work at the beginning but reduce expensive regressions later.

## Implementation status at acceptance

This ADR records accepted architecture, not completed implementation. The roadmap tracks delivery. React/TypeScript/Vite, core UI foundations and the initial Reflex game pack are implemented or under review. Full IndexedDB persistence, save/resume UX, remaining pack development, PWA and production deployment workflow remain separate deliverables.
