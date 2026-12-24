# ARAZ DUO

**A premium collection of two-player browser games. Made for two. Built for the rematch.**

ARAZ DUO is being built as a long-lived, carefully crafted bilingual arcade with six game packs and three classic board games. The first release targets two people sharing one device, with local-first play and no account requirement. The roadmap is the full product scope; the status below distinguishes shipped games from work still in progress.

## Product scope
- Reflex & Speed
- Strategy & Mind
- Party
- Co-op
- Chaos & Fun
- Couples
- Board games: Backgammon, Ludo, and Chess

## Current implementation status

**Playable in `main`:**
- All six Reflex & Speed games.
- All six Strategy & Mind games.
- Backgammon complete match play, including match target, cumulative scoring, Crawford rule, doubling-cube handling, history, legacy-save migration, bilingual UI, layered themes and validated persistence.
- Chess: full local two-player rules engine and responsive bilingual board, legal move validation, castling, en passant, promotion, draw handling, undo, FEN/PGN import/export, save/restore, keyboard/touch controls and layered themes. PR #32 is merged; PR-head CI passed TypeScript, ESLint, 210 unit tests, production build and desktop/mobile Playwright.

**Playable in main (Phase 7):**
- Ludo is fully playable with a hardened two-player rules engine, responsive SVG board, legal-move highlighting, bonus-turn and three-sixes rules, undo/rematch, local save/restore, independent board/field/piece/environment themes, custom colors, Persian RTL and English UI. PR #31 is merged. CI run `51331531669` passed all quality gates and 38 desktop/mobile Playwright tests.

**Phase 10 — first gameplay batch:**
- Memory Partners: cooperative local matching with seeded shuffle, four board sizes, shared/relay coordination, optional fair timer, explicit mismatch resolution and accessible card controls.
- Escape Together: five themed rooms, split sequential clues, retryable two-digit locks, score-costed hints and validated local progress persistence.
- Puzzle Partners: asymmetric clue-holder/solver roles, private device handoff, five sequence/grid/logic puzzles, automatic role rotation, retryable answers and score-costed hints.
- Lucky Battle: seeded weighted event draws, private response handoffs, energy-limited strategy choices, transparent event weights and five-round scoring.
- Rock Paper Scissors Arena: private sequential choices, simultaneous reveal, draw handling and configurable best-of match scoring.

**Phase 10 — Co-op & Chaos:** all ten games are playable in `main`. Twin Control has shared-avatar physics, independent horizontal/vertical controls, simultaneous keyboard/touch input, deterministic collisions, stage progression, local best score and visibility pause. Drawing Duel has a responsive SVG drawing surface, private artist/guesser handoff, accessible text-clue mode, bilingual seeded prompts, a 60-second hidden-tab-aware timer, skip/reveal/scoring and session-only artwork. A follow-up polish candidate adds selectable colors, brush size, pen/eraser, undo/clear and alternating artist/guesser roles; exact-head CI is pending. Real-device accessibility and UX acceptance remain release gates.

**In progress:**
- Phase 11 release acceptance: automated gameplay coverage is being audited across all advertised playable games; manual device checks, license selection and final release gates remain open.
- Party & Couples Phase 9: all 12 local two-player games are integrated into `main` with bilingual content and automated unit/browser coverage. Manual device-level privacy and visual acceptance remain release checks.

**Platform foundation delivered:**
- Phase 11 quality/PWA hardening is integrated into `main`; the current main-branch CI and GitHub Pages deployment both passed after the final roadmap updates.
- Phase 12 local-first online platform foundation is integrated into `main`: provider-neutral contracts, local demo profiles/rooms/save queue/tournament/theme/stat flows, bilingual `#/online` hub, tests and security/architecture documentation. These are local simulations, not production online services.

**Planned:**
- Remaining Party, Couples, Co-op and Chaos games. Real online accounts, cross-device multiplayer, cloud sync, authoritative rankings and payments require separately provisioned backend infrastructure and security/legal review.

A game is considered shipped only after its rules, UI, bilingual behavior, responsive layouts and automated quality gates pass. The product-scope list above is not a claim that every planned game is already available. Backgammon supports full match-series scoring, configurable match targets and the Crawford rule. Ludo is merged into `main`; its CI and GitHub Pages deployment workflows passed. An independent live-browser visual smoke test remains part of the final release audit.

## Technology
- React + TypeScript (strict mode)
- Vite
- Tailwind CSS and a custom design system
- Vitest + Testing Library
- Playwright
- Static, host-portable production output

## Development
Requirements: Node.js 22.22+ and npm 10.9+.

```bash
npm ci
npm run dev
```

Quality checks:
```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Run browser tests after installing the Playwright browser. The command builds the production app, starts Vite preview and tests the actual production output:
```bash
npx playwright install chromium
npm run test:e2e
```

The production build also generates the service-worker precache and fails if JavaScript/CSS bundle budgets are exceeded. Run `npm audit --audit-level=high` to reproduce the CI dependency security gate locally.

## PWA and offline play
The production build includes an installable web app manifest, app icons, a scoped service worker, and a generated precache for the complete static build. After a successful online load and precache, the app shell and shipped game chunks can be reopened offline. The offline guarantee does not cover first-time visits or assets that were not part of the production build. See [PWA and GitHub Pages release verification](docs/deployment/github-pages.md).

## Continuous integration
GitHub Actions runs dependency auditing, TypeScript, ESLint, Vitest, production build and bundle budgets, then Playwright against the production preview on desktop, tablet-sized Chromium and mobile Chromium. Push validation also runs on `main`, `foundation/**`, `feat/**`, and `fix/**`.

## Hosting
The app builds to `dist/` and can be deployed to any static hosting provider. Configure `VITE_BASE_PATH` to match the host path. Use `/` for a root domain or custom domain, and a repository subpath for a GitHub project page. The `Deploy GitHub Pages` workflow builds and publishes `dist/` on pushes to `main`; other static hosts can consume the same build artifact. See [GitHub Pages setup](docs/deployment/github-pages.md) for the one-time repository source setting and release verification.

No backend is required for the initial local two-player experience. Future online services must be added behind provider-independent adapters.

## Phase 12 — Long-term platform

The online hub preview is available at `#/online`. It demonstrates local-only account profiles, room lifecycle, a simulated cloud-save queue, sample tournaments and rankings, demo-credit theme unlocks, and local stats/achievements. This is a development simulator, not a live online service. Real identity, cross-device multiplayer, cloud sync, authoritative tournaments, payments and server-trusted progression remain gated on backend provisioning and security review. See [Phase 12 plan](./docs/plans/phase-12-long-term-platform.md) and [online architecture](./docs/architecture/online-platform.md).

## Project documentation
- [Full phase plan](./فاز.md)
- [Architecture overview](./docs/architecture/overview.md)
- [Platform architecture decision (ADR-0001)](./docs/architecture/decisions/0001-frontend-platform.md)
- [Engineering quality gates](./docs/quality/quality-gates.md)
- [Design system](./docs/design-system/README.md)

## Product principles
Quality over quantity. Complete games over placeholder cards. Accessible, responsive, bilingual UX. Independent and testable game engines. No provider lock-in.

---
Made for two. Built to play.
