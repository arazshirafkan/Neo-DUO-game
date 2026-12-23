# Phase 11 — Quality, PWA and Stable Release

## Goal

Turn the completed game catalogue into a dependable, installable static web release. A green build is necessary but does not prove that the real deployment works or that every advertised game is playable.

## Acceptance checklist

### Automated quality
- [x] Strict TypeScript check, ESLint, Vitest and production build run on every pull request.
- [x] Dependency audit is a required CI step.
- [x] Weekly Dependabot updates cover npm packages and GitHub Actions.
- [x] Production browser tests run against Vite preview, not the development server.
- [x] Browser matrix covers desktop, tablet-sized Chromium and mobile Chromium.
- [x] Build enforces explicit JavaScript and CSS size budgets.
- [ ] All currently advertised playable games have a complete end-to-end gameplay journey.
- [ ] Exact release-candidate CI is green, including all browser projects.

### PWA and offline
- [x] Web app manifest, scalable icon and Apple home-screen PNG icon.
- [x] Production-only service-worker registration scoped to the configured Vite base path.
- [x] Build-time precache manifest includes all generated app assets.
- [x] Versioned cache lifecycle removes obsolete ARAZ DUO caches.
- [x] Offline fallback page includes English and Persian instructions.
- [x] Playwright checks manifest metadata and offline reload after a successful online precache.
- [ ] Verify install prompts and add-to-home-screen behavior on real iOS and Android devices.

### Performance and accessibility
- [x] Game experiences are lazy-loaded on demand rather than included in the initial app entry bundle.
- [x] Production bundle budgets fail the build when exceeded.
- [x] Existing semantic accessibility checks remain in the browser suite.
- [x] Keyboard skip-navigation, document language/direction, named controls and first-run dialog checks remain covered.
- [ ] Review every playable game with keyboard-only input and screen-reader output.
- [ ] Review contrast, zoom/reflow, reduced motion and focus visibility at real device sizes.
- [ ] Capture and compare production bundle metrics against the pre-Phase-11 baseline.

### Security
- [x] High-severity dependency audit blocks CI and Pages deployment.
- [x] Dependabot is configured for npm and GitHub Actions.
- [ ] Review and resolve every high/critical advisory found by the exact release-candidate audit.
- [ ] Review third-party license inventory and verify no secrets or private user data are included in the static build.

### Production release
- [x] GitHub Pages deployment remains build-artifact based and uses the repository project-page base path.
- [x] Deployment documentation now includes manifest, service-worker, cache and offline checks.
- [ ] Deploy the exact release candidate to GitHub Pages and verify the actual environment URL in a real browser.
- [ ] Verify direct entry, refresh, locale switching, one game from each playable pack, offline reload and browser console.
- [ ] Update user-facing release notes and changelog.
- [ ] Publish tag and GitHub Release `v1.0.0` only after all game packs intended for v1.0 are genuinely playable and all preceding gates pass.

## Implementation notes

- The service worker precache list is generated from the production `dist` directory. This avoids stale hard-coded Vite chunk names.
- Cache version is derived from the sorted build file list. A changed build gets a new cache namespace and old ARAZ DUO caches are removed on activation.
- The worker only handles same-origin GET requests inside its registration scope. It does not intercept external navigation or mutate application data.
- The application is local-first. The offline guarantee applies to the app shell and generated files after a successful online precache; data remains in the browser's local storage/IndexedDB adapters.
- Playwright runs the built application through `vite preview`, so service-worker behavior is exercised against production output.

## Release integrity rule

Do not publish `v1.0.0` merely because the CI pipeline passes. The catalogue currently distinguishes planned and playable games. A release must not market planned Co-op/Chaos entries as shipped. The phase closeout report must link the exact release commit, CI run, Pages deployment, browser smoke evidence, dependency audit and release artifact.
