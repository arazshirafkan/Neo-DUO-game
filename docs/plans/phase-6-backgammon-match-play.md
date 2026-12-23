# Phase 6 — Backgammon Match Play Completion Plan

**Status:** Completed and merged to main via PR #30. TypeScript, ESLint, unit tests, production build and Playwright desktop/mobile checks passed.

## Goal

Close the Phase 6 acceptance gap by turning the shipped single-game Backgammon implementation into a complete local match-play experience. This work must preserve existing saved games and remain independent of React, storage providers and hosting.

## Match rules to implement

- Configurable match target: 1 (single game), 3, 5, 7, 9, 11, 15 or 21 points.
- Match points per game: single = 1, gammon = 2, backgammon = 3, multiplied by the final doubling-cube value.
- Match ends immediately when either player reaches or exceeds the target. No extra points are carried into another match.
- Crawford rule: the first game that starts after either player reaches exactly target − 1 is the one Crawford game. The doubling cube is unavailable to both players for that entire game. The cube becomes available again in the following post-Crawford game if the match is not over.
- Dead cube applies only to match targets greater than one: a player may not offer a double if the doubled cube value would exceed the points that player still needs to win the match. Target 1 is explicitly single-game mode and retains normal doubling-cube play.
- Match play does not use Jacoby, automatic doubles, beavers or raccoons.
- Dropping a valid double awards the current cube stake to the offerer and immediately ends the match if that score reaches the target.

Reference rules: World Backgammon Association General Rules §4.4; U.S. Backgammon Federation tournament rules; Backgammon FAQ Match Play.

## Architecture decisions

- Keep the existing rules engine framework-agnostic.
- Keep match score, match target, Crawford state and completed-game history in the engine state so the existing versioned GameSession persistence stores them atomically with the board.
- Add an intermediate `game-finished` engine phase for a completed game inside an unfinished match. The overall GameSession remains active until the match target is reached.
- Keep the existing `finished` phase for a completed match.
- Inject the selected match target into the Backgammon module before `GameSession.start()` so configuration creates the initial state directly and does not pollute turn history or undo. Keep an explicit `start-next-game` action for between-game transitions.
- Preserve legacy v1 Backgammon snapshots. Existing in-progress saves migrate to a one-game compatibility session so the current game and cube behavior remain unchanged; after it ends, the user can start a new match using the normal default target. Old finished single-game saves must still restore with the same result.
- Add no backend or provider-specific service.

## Implementation sequence

1. Add failing engine tests for configurable match target, single-game target, score accumulation, match completion, Crawford timing, dead-cube restrictions, double-drop scoring, match history, and legacy save restoration.
2. Run the existing GitHub Actions checks and record the expected red tests before changing engine behavior.
3. Implement typed match state and game-result aggregation in the Backgammon engine.
4. Implement Crawford and dead-cube legality in the engine; validate every persisted match field and impossible state.
5. Add UI for match target selection, match scoreboard, game number, Crawford indicator, between-game summary, next-game action and final match result.
6. Add complete English/Persian copy and RTL-safe responsive layout.
7. Add E2E coverage for a complete match flow, Crawford restrictions, reload/restore mid-match, and a final match result.
8. Update the Backgammon rules documentation, ADR and `فاز.md`.
9. Run TypeScript, ESLint, all Vitest tests, production build and Playwright desktop/mobile tests. Merge only when all checks pass.

## Acceptance criteria

- The engine never allows a double in the Crawford game.
- The engine never offers a dead cube to a player who is already within the current cube value of match victory.
- Match points accumulate correctly across games and match completion is immediate at target.
- A Crawford game occurs exactly once, in the correct next game, and cube use resumes afterward.
- A dropped double awards the correct points and can finish the match.
- Match target, scores, game number, Crawford status and match history survive save/restore.
- Existing legacy single-game saves restore safely without data loss.
- The UI clearly distinguishes a completed game from a completed match.
- All new states and transitions have unit, integration and browser tests.
- Phase 6 was closed after all acceptance criteria passed and the implementation was squash-merged to main.
