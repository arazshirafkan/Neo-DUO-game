# ARAZ DUO Architecture Overview

> Architecture decisions: [ADR-0001: Platform Architecture](./decisions/0001-frontend-platform.md).

## Product boundary
The first release is a local two-player browser arcade. Both players share one device. The client must remain useful without accounts, a backend, or network access after the application shell and required assets have been loaded.

The architecture must leave room for optional online multiplayer, identity, cloud saves, content management, and paid infrastructure without coupling game rules to any provider.

## Architectural layers
1. **Application shell** — routing, global providers, error boundaries, navigation, and page composition.
2. **Features** — user-facing capabilities such as the game library, settings, player setup, and game sessions.
3. **Game modules** — metadata, engine, presentation, instructions, and tests for each individual game.
4. **Shared platform** — game registry, lifecycle contracts, player/turn/score services, storage interfaces, localization, and theme contracts.
5. **Adapters** — browser persistence, random source, audio, future remote APIs, and hosting-specific configuration.

## Dependency direction
- UI may depend on application contracts and game interfaces.
- Game engines may depend only on their own domain types and small shared pure utilities.
- Game engines must not import React, DOM APIs, storage providers, or hosting SDKs.
- Persistence adapters serialize versioned domain snapshots; they do not own game rules.
- Theme and locale changes must not mutate domain state.

## Repository layout
```text
src/
  app/                 # App composition and global styles
  features/            # Product-level user journeys
  games/               # Independently testable game modules
  platform/            # Game contracts and shared services
  shared/               # Reusable non-domain utilities and UI
  test/                 # Test setup and test helpers
tests/e2e/              # Browser-level user journeys
docs/architecture/      # ADRs and architecture references
docs/quality/           # Quality gates and release checks
```
Directories are introduced when their first production use is implemented; avoid empty placeholder trees.

## State ownership
- Ephemeral UI state stays close to the component that owns it.
- Cross-feature state is introduced only when multiple independent features need it.
- Game state belongs to the game engine/controller, not to presentation components.
- Persisted data uses explicit schemas and versioned migrations.
- Game sessions publish immutable, revision-cached snapshots; supported turn-based games persist validated undo checkpoints alongside the current state.

## Rendering and performance
- Lazy-load game modules at route or game-launch boundaries.
- Keep the landing shell lightweight.
- Prefer semantic HTML and SVG for board-game rendering.
- Use Canvas only when measured requirements justify it.
- Respect reduced-motion preferences and avoid non-essential animation work.

## Hosting portability
Vite's base path is controlled through `VITE_BASE_PATH`. The app must not assume a root domain or GitHub Pages URL. Build output is static and can be served by any compatible static host/CDN. Hosting-specific deployment workflows remain outside domain and game modules.

## Privacy and security
- No analytics or remote telemetry by default.
- No secrets or private credentials in client bundles.
- Treat local persisted data as untrusted input and validate it on read.
- External fonts and assets must be reviewed; self-hosting is preferred before production if it improves privacy/reliability.

## Platform core foundation delivered in Phase 2 (completed)

The initial shared platform services are implemented under `src/platform/`:

- `GameRegistry`: validates and indexes stable game metadata.
- `GameSession`: owns ready/playing/paused/finished lifecycle, legal-action gate, result validation, revision snapshots, and active-player enforcement.
- `PlayerManager`: creates, renames, removes, and lists local players with bounded names and unique IDs.
- `TurnManager`: manages deterministic turn order and supports engine-directed bonus turns.
- `ScoreManager`: maintains finite scores and stable leaderboard ordering.
- `EventBus`: typed in-process events with explicit unsubscription and cleanup.
- `KeyValueStorage` and `LocalStorageAdapter`: provider-neutral asynchronous storage boundary; clearing requires an explicit key prefix and cannot erase unrelated origin data.
- `VersionedJsonStore`: validated JSON envelopes, schema-version checks, migrations, and safe invalid-data results.
- `AppSettingsRepository`: versioned persistence and default recovery for locale, theme, sound, and motion settings.

The platform is intentionally small. Game-specific rules remain inside each engine; shared services do not assume that every game alternates turns in a simple fixed pattern. Phase 2 delivery includes the IndexedDB adapter, versioned GameSessionRepository, restore support, serialized autosave writes, and persistence recovery regression tests. Per-game save/resume integration is verified as each additional game is delivered.

## Design system and product experience delivered in Phase 3 (completed)

- Central English/Persian message catalog with typed message keys.
- App settings provider persists locale, theme, sound and motion preferences through the versioned settings repository.
- Document language and text direction are synchronized with the selected locale.
- Theme preference supports explicit dark/light and system-following resolution.
- CSS tokens cover dark and light palettes; shared primitives include Button, IconButton, Card and SectionHeading.
- Global focus-visible and reduced-motion rules are included in the design-system layer.
- The home shell consumes the shared primitives and no longer owns its own locale state. The searchable library, pack/game details, sorting, favorites, onboarding, offline/error feedback, skip navigation and baseline accessibility browser checks were completed in PR #16. Comprehensive manual WCAG review remains a Phase 11 release gate.


## Board-game theme architecture

Board games use a layered theme contract so visual customization does not affect domain rules:

- **Board:** the outer board surface, material and frame.
- **Playing field:** the playable squares, points and paths.
- **Pieces:** per-player checker/token/piece appearance and colors.
- **Environment:** the surrounding table, background and ambient treatment.

Theme presets and supported custom colors are persisted through the shared board-game theme repository. Game engines receive no theme or DOM dependencies; themes are presentation-only. Backgammon is the first shipped consumer; Ludo now consumes the same contract with independent board, field, pieces and environment selectors, and Chess is designed to reuse it.

## Shipped board-game module: Backgammon

Backgammon is registered in the game catalog and runs locally for two players. Its engine owns opening roll, legal movement, bar entry, hits, doubles, bearing off, end conditions, doubling-cube handoff and per-game single/gammon/backgammon scoring. React renders the board and controls but does not implement rules. The session layer persists validated snapshots through IndexedDB with LocalStorage fallback. See [Backgammon rules and UX](../games/backgammon.md).


## Ludo module (Phase 7 implementation)

Ludo was merged into `main` through PR #31 (`5cd86c3ea23e4e2e966ba0abf18a5c9efd24dd89`). Its pure rules engine validates two-player setup, legal path movement, blockade traversal, safe-square captures, six-to-enter, exact home-lane finish, bonus rolls and third-consecutive-six forfeiture. A shared canonical 52-cell geometry drives both engine-to-board mapping and the accessible SVG board.

The React experience includes two-player setup, legal-token highlighting, current-player and dice feedback, undo/rematch, local session restore, Persian RTL and English copy. Board surface, playing field, pieces and environment themes are selected independently, with custom color overrides. Verification on PR CI run `51331531669` passed TypeScript, ESLint, 194 unit tests, production build and 38 Playwright desktop/mobile tests. Pages deployment run `51332043280` completed successfully; the final visual smoke-test of the live URL in a real browser remains pending.
