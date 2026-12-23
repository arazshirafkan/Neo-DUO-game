# Engineering Quality Gates

Every pull request must pass:
1. TypeScript strict typecheck.
2. ESLint with no errors.
3. Unit and component tests.
4. Production Vite build.
5. High/critical dependency vulnerability audit.
6. Production bundle budgets for JavaScript and CSS.
7. Relevant Playwright journeys against the production preview build.
8. Desktop, tablet-sized and mobile browser projects.
9. Manual review at narrow mobile, tablet, and desktop breakpoints.
10. Keyboard and screen-reader semantics review for new interactions.
11. RTL/LTR review for visible layout changes.
12. Reduced-motion and contrast review for visual changes.
13. PWA manifest, scoped service worker, precache and offline reload checks.
14. Documentation and roadmap status updated when architecture or scope changes.

A phase is complete only when its acceptance criteria are met and evidence is linked in its completion report. A green build alone is not proof of product readiness.

## Release gates

- Run end-to-end tests against the production build, not only the Vite development server.
- Treat the exact GitHub Pages deployment as a separate acceptance target; CI success does not prove the deployed URL works.
- Never publish a version tag for games still marked planned in the catalogue.
- Review dependency audit output and resolve high/critical findings before release.
