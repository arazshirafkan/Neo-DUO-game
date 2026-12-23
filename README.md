# ARAZ DUO

**A premium collection of two-player browser games. Made for two. Built for the rematch.**

ARAZ DUO brings six game packs and three classic board games into one carefully crafted, bilingual arcade. The first release is designed for two people sharing one device, with local-first play and no account requirement.

## Product scope
- Reflex & Speed
- Strategy & Mind
- Party
- Co-op
- Chaos & Fun
- Couples
- Board games: Backgammon, Ludo, and Chess

## Current implementation status
The product shell and bilingual game catalogue are being developed in Phase 3. Catalogue entries remain clearly marked as in development until their complete rules engines, gameplay UX, and tests are delivered in their dedicated phases.

## Technology
- React + TypeScript (strict mode)
- Vite
- Tailwind CSS and a custom design system
- Vitest + Testing Library
- Playwright
- Static, host-portable production output

## Development
Requirements: Node.js 22.12+ and npm 10.9+.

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
GitHub Actions runs strict typechecking, ESLint, component tests, and a production build for pushes to the development branches and pull requests into `main`.

## Hosting
The app builds to `dist/` and can be deployed to any static hosting provider. Configure `VITE_BASE_PATH` to match the host path. Use `/` for a root domain or custom domain, and a repository subpath for a GitHub project page.

No backend is required for the initial local two-player experience. Future online services must be added behind provider-independent adapters.

## Project documentation
- [Full phase plan](./فاز.md)
- [Architecture overview](./docs/architecture/overview.md)
- [Frontend platform decision](./docs/architecture/decisions/0001-frontend-platform.md)
- [Engineering quality gates](./docs/quality/quality-gates.md)
- [Design system](./docs/design-system/README.md)

## Product principles
Quality over quantity. Complete games over placeholder cards. Accessible, responsive, bilingual UX. Independent and testable game engines. No provider lock-in.

---
Made for two. Built to play.
