# Client-side routing

ARAZ DUO uses React Router with `HashRouter` for the static-first release.

## Why hash routing
- The initial deployment target is static hosting, including GitHub Pages.
- Hash routes work without server rewrite rules or provider-specific fallback configuration.
- Direct links to a game remain shareable and refresh-safe on static hosts.
- Moving to `BrowserRouter` later is an explicit deployment decision once every target host has a reliable SPA fallback.

## Route conventions
- `/`: arcade home and game library.
- `/play/:gameId`: active game experience.
- Unknown routes render a localized not-found page.

Use Router `Link` for route changes. In-page navigation within the home route must use scroll behavior rather than raw hash navigation, because the URL hash belongs to the router.
