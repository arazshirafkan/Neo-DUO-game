# Backgammon — Rules, UX and implementation notes

**Status:** Shipped in main via PR #30; unit, production-build and desktop/mobile browser CI checks passed  
**Mode:** Two local players sharing one device  
**Languages:** Persian and English  
**Persistence:** IndexedDB with LocalStorage fallback

## Rules supported

- Standard 24-point board with 15 checkers per player.
- Opening roll: both players roll one die; the higher roll starts and uses the opening dice. Ties are rolled again.
- Legal movement, direction, blocking by two or more opposing checkers, and the requirement to use the maximum possible number of dice.
- Bar entry takes priority while a player has checkers on the bar.
- Hitting a single opposing checker sends it to the bar.
- Doubles provide four uses of the rolled number.
- Bearing off follows standard eligibility and exact/oversized-die rules.
- End-of-game classification: single, gammon and backgammon.
- Doubling cube with legal offers, accept/reject flow, cube ownership and correct turn handoff.
- Resignation and rematch.

## Per-game scoring

The result awards points according to the cube and win type:

- Single: 1 × cube value.
- Gammon: 2 × cube value.
- Backgammon: 3 × cube value.
- Declining a double awards the current cube value to the player who offered it.

The result screen localizes the points and win type in Persian and English.

## Match play

The engine now supports match series with these standard targets: 1 (single game), 3, 5, 7, 9, 11, 15 and 21 points.

- Game points accumulate in the match score. The match ends as soon as a player reaches or exceeds the target.
- Singles score 1 × cube, gammons 2 × cube and backgammons 3 × cube. A dropped double awards the current cube value to the offerer.
- The Crawford rule is applied once: the first game after either player reaches one-away has no doubling cube. The cube becomes available again in the following game if the match continues.
- Dead-cube restriction applies to matches longer than one point: a player cannot offer a double if doubling would take the cube above the number of points that player still needs to win. The single-game target (1) retains normal doubling-cube play.
- Jacoby, automatic doubles, beavers and raccoons are not enabled in match play.
- The match scoreboard, game number, Crawford indicator, per-game history and between-game transition are part of the persisted match state.
- A match target can only be changed before the opening roll of the first game.
- Existing pre-match single-game saves migrate as a one-game compatibility session. Their current cube behavior is preserved; after that game, newly started matches use the full match rules.

Phase 6 is completed and merged to main via PR #30. TypeScript, ESLint, unit tests, production build and Playwright desktop/mobile checks passed. The global manual responsive/accessibility review remains part of Phase 11.

## Controls and experience

- Choose a match target before starting, then roll the opening dice.
- Track both match scores, the current game number and any Crawford game.
- After a non-final game, review the result and continue to the next game; after the final game, start a new match.
- Roll dice from the game controls.
- Select a checker/source point, then choose a highlighted legal destination.
- The board exposes legal move hints and accessible labels.
- Touch, mouse and keyboard interaction are supported.
- The game can be paused/resumed where the session lifecycle permits, and saved sessions are validated before restore.
- Player names, theme choices and game progress are stored locally.

## Theme customization

The shared board-game theme system keeps four layers independent:

1. Board surface and frame.
2. Playing field and playable points.
3. Checker appearance and player colors.
4. Environment/background treatment.

Presets and supported custom colors are presentation-only. Changing a theme never mutates the engine state or changes move legality.

## Reliability

- The rules engine is independent of React and DOM APIs.
- Persisted state is versioned and validated on read.
- IndexedDB is the primary session store; LocalStorage is the fallback when IndexedDB is unavailable.
- Concurrent restore attempts are serialized so React StrictMode cannot restore the same session twice and discard a valid save.
- Engine, localization, persistence and browser journeys are covered by automated tests.

## Source locations

- Engine: `src/games/board-games/backgammon/engine.ts`
- UI: `src/games/board-games/backgammon/backgammon-page.tsx`
- Theme contract: `src/platform/themes/board-game-theme.ts`
- Browser journey: `tests/e2e/backgammon.spec.ts`
