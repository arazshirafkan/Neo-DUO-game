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

**In progress:**
- Party & Couples Phase 9: shared bilingual content/session infrastructure is merged. Who Knows Who has a playable local two-player loop in PR #36 (pending CI/merge); the other 11 social games remain planned and are not represented as playable.

**Planned:**
- Party, Couples, Co-op and Chaos games.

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

Run browser tests after installing the Playwright browser:
```bash
npx playwright install chromium
npm run test:e2e
```

## Continuous integration
GitHub Actions runs TypeScript, ESLint, Vitest, production build, and Playwright desktop/mobile smoke tests for pull requests into `main`; push validation also runs on `main`, `foundation/**`, `feat/**`, and `fix/**`.

## Hosting
The app builds to `dist/` and can be deployed to any static hosting provider. Configure `VITE_BASE_PATH` to match the host path. Use `/` for a root domain or custom domain, and a repository subpath for a GitHub project page. The `Deploy GitHub Pages` workflow builds and publishes `dist/` on pushes to `main`; other static hosts can consume the same build artifact. See [GitHub Pages setup](docs/deployment/github-pages.md) for the one-time repository source setting and release verification.

No backend is required for the initial local two-player experience. Future online services must be added behind provider-independent adapters.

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
