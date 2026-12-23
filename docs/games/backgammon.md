# Backgammon — Rules, UX and implementation notes

**Status:** Single-game mode shipped; Phase 6 match-play completion remains in progress  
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

**Not implemented yet (required to complete Phase 6):** cumulative match-series score, configurable match target, match winner/series completion, and the Crawford rule. The current game calculates and displays the score for each individual game only. Phase 6 must remain open until match state is persisted, restored and covered by engine and browser tests.

## Controls and experience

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
