# GitHub Pages deployment setup

ARAZ DUO is built with Vite. GitHub Pages must use the **GitHub Actions** build source, not the legacy branch/Jekyll source.

## One-time repository setting

A repository administrator must:

1. Open the repository's **Settings**.
2. Open **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Save the setting if GitHub displays a save action.

This is an administrative setting. The repository workflow token can deploy Pages artifacts, but changing the Pages build source requires repository administration permission.

## Deployment workflow

The workflow at .github/workflows/deploy-pages.yml:

- runs on pushes to main and manual workflow dispatch;
- installs the locked dependencies with npm ci;
- builds the Vite production bundle;
- uploads dist as the Pages artifact;
- deploys the artifact with the official Pages deployment action.

The project-page base path is currently /Neo-DUO-game/. If the repository is renamed, update VITE_BASE_PATH in the workflow. For a custom domain or root-hosted static site, set VITE_BASE_PATH to /.

## Release verification

After a deployment:

1. Confirm the Deploy GitHub Pages workflow's build and deploy jobs both succeed.
2. Confirm the old pages build and deployment (Jekyll) workflow no longer starts. If it still starts, the Pages source is still set to Deploy from a branch.
3. Open the environment URL reported by the deploy job.
4. Confirm the React application loads, the game library renders, and the browser console has no asset or routing errors.
5. Refresh a nested hash route and verify it returns to the application.

A successful artifact deployment is not, by itself, a substitute for the browser smoke check.

## PWA and offline verification

The production build generates a versioned precache manifest from the exact files in `dist`. The service worker precaches the application shell, all generated JavaScript/CSS chunks, the web manifest, icon, and offline fallback. This makes the shipped local-first games available after a successful first online load, including after a later network loss.

The service worker is registered only in production and is scoped to the Vite base path, so GitHub project pages do not claim the entire origin. Each build derives a cache version from the precache file list and removes obsolete ARAZ DUO caches after activation.

Release smoke checks must verify:
- `manifest.webmanifest` is served with valid JSON and the expected app scope.
- The service worker activates under the deployed project-page path.
- A cold online load succeeds, then a reload with the browser offline still renders the application and its game assets.
- The offline fallback page appears only when the application shell is unavailable.
- The new build replaces the previous cache without leaving stale chunks.

The automated Playwright suite runs against the production preview build, not Vite's development server, and covers desktop, tablet-sized Chromium, and mobile Chromium. This is a useful release gate, but it does not replace checking the actual GitHub Pages deployment URL.
