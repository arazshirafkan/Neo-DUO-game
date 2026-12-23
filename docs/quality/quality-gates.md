# Engineering Quality Gates
Every pull request must pass:
1. TypeScript strict typecheck.
2. ESLint with no errors.
3. Unit and component tests.
4. Production Vite build.
5. Relevant Playwright journeys for user-facing changes.
6. Manual review at narrow mobile, tablet, and desktop breakpoints.
7. Keyboard and screen-reader semantics review for new interactions.
8. RTL/LTR review for visible layout changes.
9. Reduced-motion and contrast review for visual changes.
10. Documentation and roadmap status updated when architecture or scope changes.

A phase is complete only when its acceptance criteria are met and evidence is linked in its completion report. A green build alone is not proof of product readiness.
