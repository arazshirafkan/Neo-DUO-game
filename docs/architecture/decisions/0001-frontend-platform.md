# ADR 0001: Platform Architecture

- **Status:** Accepted
- **Date:** 2026-12-23
- **Decision owners:** ARAZ DUO maintainers
- **Scope:** Version 1 and long-term product evolution

## Context

ARAZ DUO is a long-lived, bilingual collection of local two-player browser games. The initial product includes six game packs and three complete board games. It must deliver a premium responsive experience across mobile, tablet and desktop, begin with near-zero hosting cost, and preserve a practical path to online play, identity, cloud saves and paid infrastructure later.

A static prototype is insufficient for the intended product size. A backend or server-rendered framework before the product needs it would add cost and operational risk without improving the first local-play release.

## Decisions

### Application platform
- Use React for the UI and reusable components.
- Use TypeScript strict mode for application, domain and game code.
- Use Vite for development and static production builds.
- Use Tailwind CSS with project-owned design tokens and authored components; Tailwind is not itself the design system.
- Keep v1 client-side and static.
- Use native hash routing while routes remain small and host-portable. Reconsider a routing library only if nested routes or route complexity justify it.
- Use focused React state and context providers. Do not add Redux or another global store without a demonstrated need.

### Game architecture
- Place every game under `src/games/<pack>/<game-id>`.
- Each game exposes typed metadata, a rules engine, UI, instructions and tests.
- Engines own state, legal actions, challenge generation, validation and results. UI submits typed player actions; it must never submit a `correct: true/false` verdict.
- Engines must not import React, DOM APIs, storage providers or hosting SDKs.
- Shared player, turn, session, score, localization, theme and persistence services stay outside individual games.
- Themes may change presentation but never game rules or persisted domain state.

### State and persistence
- LocalStorage is for small preferences and versioned settings.
- IndexedDB is the target for structured game saves, records and larger local data.
- Storage is accessed through typed repository/adapter interfaces.
- Clearing browser storage must require an explicit namespace/prefix and must never erase unrelated origin data.
- Persisted schemas are versioned. Invalid, corrupt or future-version data must fail safely without destructive overwrite.
- V1 keeps player names, scores and game state on the device; no remote telemetry or account is required.

The browser persistence foundation is implemented: IndexedDB and LocalStorage adapters, a versioned JSON store, a versioned GameSessionRepository, safe GameSession restore validation, serialized autosave writes and storage regression tests are present. Per-game save/resume integration is delivered and verified as each game module is added. IndexedDB is the preferred structured-save provider; LocalStorage remains a fallback for small preferences and constrained browser environments.

### Localization and design
- Support Persian and English from the start, with correct RTL/LTR direction.
- All visible copy uses the typed translation catalog.
- Search is language-independent and includes both localized titles/descriptions, stable IDs, pack names and tags.
- Maintain shared tokens for typography, spacing, colors, surfaces, focus and motion.
- Respect keyboard interaction, visible focus, contrast and `prefers-reduced-motion`.

### Quality and delivery
- Vitest covers domain, engine, repository and component behavior.
- Playwright covers real desktop and mobile browser flows.
- CI runs typecheck, lint, unit tests, production build and browser smoke tests.
- Rules engines require invalid-action, boundary and state-validation tests.
- Accessibility, performance, dependency/security review and a real-host deployment check are release gates.

### Hosting and future services
- V1 builds to static assets and must work on any compatible static host.
- GitHub Pages is an initial free option, not an architectural dependency.
- Vite base path and deployment configuration are environment-driven.
- Do not introduce a backend for local multiplayer v1.
- Future online play, identity, cloud saves and cross-device sync must be added behind provider-independent interfaces and explicit privacy/security boundaries.
- Free tiers are acceptable initially, but provider migration and paid-tier upgrades must not require rewriting game engines.

## Alternatives considered

| Alternative | Decision | Reason |
|---|---|---|
| Vanilla JavaScript | Rejected | Weak domain contracts and high maintenance cost for many games |
| React without TypeScript | Rejected | Does not adequately protect game rules and persisted state |
| Next.js/server rendering | Deferred | V1 is static local play and does not need server rendering |
| Backend/accounts in v1 | Rejected | Adds cost and privacy obligations before online features exist |
| Redux from day one | Rejected | Current state is local and bounded |
| Provider SDKs inside game engines | Rejected | Creates lock-in and couples rules to infrastructure |

## Consequences

**Benefits:** game rules are testable without React; new games can be added independently; static hosting is inexpensive and portable; future cloud capabilities can be added behind adapters; bilingual UX and accessibility are foundational requirements.

**Trade-offs:** the team must maintain module boundaries; static v1 cannot provide matchmaking or cross-device sync; IndexedDB migrations and browser storage failure modes need explicit tests; strict typing and automation add upfront work.

## Implementation status

This ADR records accepted decisions, not a substitute for the delivery status in the roadmap. The React/TypeScript/Vite platform, design foundation, shared game/session platform, IndexedDB persistence foundation, six Reflex games, six Strategy & Mind games and full Backgammon match play are implemented in `main`. Phase 6 is complete through PR #30, including cumulative match scoring, configurable match target, Crawford, dead-cube handling, history, legacy-save migration and bilingual UI.

Phase 7 Ludo was merged into `main` through PR #31. It includes a hardened rules engine, shared 52-cell geometry, responsive SVG board, legal-move controls, layered theme persistence, local session persistence, undo/rematch and English/Persian RTL support. CI run `51331531669` passed 194 unit tests and 38 desktop/mobile Playwright tests. The latest main CI run `51332866269` passed all quality jobs, and Pages deployment run `51332866325` passed both build and deploy jobs. An independent live-browser visual smoke test remains outstanding.

Phase 8 Chess has an implementation branch `feat/phase-8-chess`, 51 commits ahead of `main`, containing a `chess.js@1.4.0`-based engine adapter, responsive board UI, FEN/PGN import/export, Persian/English copy, unit tests and Playwright coverage. It has not yet been reviewed through an open PR or validated by CI on its exact PR head, so it is not marked complete. Party, Couples, Co-op and Chaos remain planned. PWA completion, full per-game persistence coverage, comprehensive accessibility/performance/security audits and final release verification remain Phase 11 release work. GitHub Pages is a deployment target, not a runtime dependency; the live site requires an independent browser smoke check after each production release.
