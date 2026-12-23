# Changelog

All notable changes to ARAZ DUO are documented here.

## Unreleased — Phase 11 release hardening

- Lazy-load game experiences when a player opens them to reduce the initial application bundle.
- Add an installable web app manifest, SVG app icon, and PNG Apple home-screen icon.
- Add a production-only service worker scoped to the configured Vite base path.
- Generate a versioned precache manifest from the exact production output so the app shell and shipped game chunks can be reopened offline after a successful online precache.
- Add a bilingual offline fallback page and remove obsolete application caches after updates.
- Run Playwright against the production preview build on desktop, tablet-sized Chromium, and mobile Chromium.
- Add PWA manifest/offline reload checks and a route smoke sweep for all catalogue entries currently marked playable.
- Enforce production dependency auditing and JavaScript/CSS bundle budgets in CI.
- Schedule full dependency audits and weekly Dependabot updates.

## 1.0.0

Not released. This section will be populated only after every game included in the 1.0 product scope is playable, all quality gates pass on the exact release commit, and the deployed GitHub Pages build is verified.
