# Wanger Neo Game

**A bilingual, local-first collection of browser games. Built for quick matches, thoughtful strategy, and shared play.**

Wanger Neo Game is a React and TypeScript game collection designed primarily for two people sharing one device. It combines independent game engines, responsive interfaces, Persian RTL and English UI, and an offline-capable static web app.

## Product scope

The repository includes several game categories:
- Reflex and speed games
- Strategy and board games
- Party and social games
- Cooperative games
- Casual and chaos-oriented games

The scope is broader than any single release: the status below distinguishes implemented gameplay from planned online services and remaining acceptance work.

## Current implementation status

**Playable in `main`:**
- Six Reflex & Speed games.
- Six Strategy & Mind games.
- Backgammon match play with match targets, cumulative scoring, Crawford rule, doubling-cube handling, history, legacy-save migration, bilingual UI, themes, and validated persistence.
- Chess with local two-player rules, legal move validation, castling, en passant, promotion, draw handling, undo, FEN/PGN import/export, save/restore, keyboard/touch controls, and themes.
- Ludo with a two-player rules engine, responsive SVG board, legal-move highlighting, bonus-turn and three-sixes rules, undo/rematch, local save/restore, themes, Persian RTL, and English UI.
- Cooperative, party, and social games including Memory Partners, Escape Together, Puzzle Partners, Lucky Battle, Rock Paper Scissors Arena, and Drawing Duel.

**Platform foundation:**
- Installable PWA with a generated static precache for offline reopening after a successful initial load.
- Automated checks for dependency security, TypeScript, ESLint, unit tests, production build and bundle budgets, and Playwright browser coverage.
- A local-only online hub demonstration for profiles, rooms, save queues, tournaments, themes, and stats. These are simulations, not production online services.

**Still open:**
- Final manual device, accessibility, and visual acceptance.
- License selection and release checklist completion.
- Real online accounts, cross-device multiplayer, cloud sync, authoritative rankings, and payments. These require separately provisioned backend infrastructure and security/legal review.

A feature is considered shipped only when its rules, UI, bilingual behavior, responsive layouts, and automated quality gates pass. Automated browser coverage does not replace real-device acceptance.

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

Run browser tests after installing the Playwright browser. The command builds the production app, starts Vite preview, and tests the actual production output:

```bash
npx playwright install chromium
npm run test:e2e
```

The production build generates the service-worker precache and fails if JavaScript/CSS bundle budgets are exceeded. Run `npm audit --audit-level=high` to reproduce the CI dependency security gate locally.

## PWA and offline play

The production build includes an installable web app manifest, app icons, a scoped service worker, and a generated precache for the static build. After a successful online load and precache, the app shell and shipped game chunks can be reopened offline. This does not cover first-time visits or assets absent from the production build.

See [PWA and GitHub Pages release verification](docs/deployment/github-pages.md).

## Hosting

The app builds to `dist/` and can be deployed to static hosting. Configure `VITE_BASE_PATH` to match the host path. The GitHub Pages workflow builds and publishes `dist/` on pushes to `main`; other static hosts can use the same build artifact.

No backend is required for the local two-player experience. Future online services must be added behind provider-independent adapters.

## Project documentation

- [Full phase plan](./فاز.md)
- [Architecture overview](./docs/architecture/overview.md)
- [Frontend platform decision](./docs/architecture/decisions/0001-frontend-platform.md)
- [Engineering quality gates](./docs/quality/quality-gates.md)
- [Design system](./docs/design-system/README.md)
- [Online platform architecture](./docs/architecture/online-platform.md)

## Product principles

Quality over quantity. Complete games over placeholder cards. Accessible, responsive, bilingual UX. Independent and testable game engines. No provider lock-in.

---

Wanger ecosystem.
