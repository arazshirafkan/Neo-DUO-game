# Phase 10 — Co-op & Chaos

**Status:** All ten games are playable in `main` after PR #90. A follow-up polish candidate adds the full Drawing Duel toolset (color, brush size, eraser, undo/clear) and alternates artist/guesser roles each round. Exact-head CI for that follow-up and device-level acceptance remain open. Twin Control is integrated with a shared-avatar physics loop, independent horizontal/vertical controls, simultaneous input, deterministic collisions, touch/keyboard support, stage progression, local best score and visibility pause.  
**Target:** Five cooperative games + five chaos/fun games.  
**Primary mode:** Two players sharing one device; no backend or account required.

## Progress record

- `src/games/coop-chaos/shared/seeded-random.ts` is integrated into `main` with deterministic seeded random generation, weighted selection with strict weight validation, and non-mutating seeded shuffle.
- Unit tests cover replayability, distinct seeds, invalid seeds, weighted boundaries, zero weights, source immutability and empty/singleton decks.
- Memory Partners: cooperative seeded card-pair matching, four board sizes/difficulty levels, shared or alternating-pair-turn coordination, accessible card labels, optional 60-second mode (pauses while the tab is hidden), explicit mismatch resolution and unit/E2E coverage.
- Rock Paper Scissors Arena: private sequential choices, reveal only after both players submit, best-of match scoring and full nine-combination rule coverage.
- PR #69 merged the first two games into `main` at `5f95e21471d7bd5c0d11fde0083bb87c08338b11`. Exact-head CI run `51543468568` passed typecheck, lint, unit tests, production build and Playwright desktop/tablet/mobile.
- Escape Together was merged in PR #78 at `7d8c8f7ab1184da70f59590bc3514562f148e614`. It adds five themed rooms, quick/full difficulty, private sequential clues, retryable locks, one-use score-penalty hints and validated local progress persistence. Exact-head CI run `51546102972` passed.
- Puzzle Partners was merged in PR #80 at `08b211d699f2c4e9db566b410deb571e9fa5599e`. It adds five sequence/grid/logic rounds, asymmetric clue-holder/solver roles, a private device handoff, automatic role rotation, retryable answers and score-costed hints. Exact-head CI run `51547518643` passed TypeScript, ESLint, unit tests, production build and Playwright desktop/mobile.
- Lucky Battle was merged in PR #83 at `28025a5ec07aa1163b6ff054e9224f6bafb0751d`. It adds deterministic weighted event selection, visible event rules/weights, private player handoff, energy-limited responses, round scoring, a five-round match and a round-by-round event log. Unit tests include a deterministic distribution sanity check; exact-head CI run `51552589902` passed TypeScript, ESLint, unit tests, production build and desktop/mobile Playwright.
- Crazy Choices merged in PR #84 at `b7e577a057745cdfa1896669194978a786fd4ba3`: twelve original bilingual scenarios, seeded shuffle, private two-player choices, matching sync points, playful consequence text, configurable rounds, no-score conversation mode, skip/stop, a round log and unit/E2E coverage. Exact-head CI run `51554254835` passed.
- Shared Mission merged in PR #85 at `3b77734afc272361fe7f5832c9065e92838e0dae`: four bilingual mission briefs, alternating turns, shared resource budgets, five action types, deterministic weighted events, transparent event logs and success/failure/stop outcomes. Exact-head CI run `51555951329` passed.
- Random Challenge merged in PR #86 at `d90c3e53bcf98f6d3acff860434464925d4eb67d`: twelve bilingual low-risk cards across six categories, category filtering, configurable countdown, pause/resume, automatic pause when the tab is hidden, skip/complete/stop controls and an accessible alternative for every card. Exact-head CI run `51558704683` passed.
- Twin Control merged in PR #89: a shared-avatar physics loop with independent horizontal/vertical controls, simultaneous keyboard/touch input, deterministic obstacle collisions, health, stage progression, local best score and pause-on-hidden-tab behavior. Unit and desktop/tablet/mobile E2E coverage passed.
- Drawing Duel merged in PR #90: responsive SVG canvas, private artist/guesser handoff, accessible text-clue alternative that rejects the exact answer, seeded bilingual 12-prompt deck, 60-second timer that pauses while hidden, skip/reveal/scoring and session-only drawings. Exact-head PR #90 CI passed unit, build and desktop/tablet/mobile E2E.
- Follow-up polish branch `feat/phase-10-drawing-duel-polish` adds selectable ink colors, brush size, pen/eraser, undo/clear and alternating artist/guesser roles, with unit and browser regression coverage. Its exact-head CI is pending.
- All ten Phase 10 game loops are integrated into `main`. The phase's implementation work is complete; only the polish candidate's CI and real-device accessibility/UX acceptance remain.

## 1. Product goals

- Co-op games must reward communication and shared problem solving, not merely alternate two solo turns.
- Chaos games should feel surprising but fair: rules, random odds and outcomes must be understandable.
- Every game must work with touch and keyboard where practical.
- Timer behavior must be fair when the tab loses visibility or the device is under load.
- Randomness must be injectable/seedable in tests and must not be used to hide unfair scoring.
- Session state must be local and versioned.

## 2. Shared co-op architecture

Define a cooperative game contract with:
- Shared team state and per-player role/input state.
- Explicit objective list and completion conditions.
- Action validation and simultaneous-action conflict policy.
- Shared score, lives, timer and progress only where appropriate.
- Pause/resume, retry, reset and rematch.
- Versioned save/restore with validation.
- Accessibility announcements for shared progress and objective changes.

Co-op games must be completable by two people physically sharing the same device. Do not assume network communication, two devices or online matchmaking.

## 3. Co-op pack — five games

### 3.1 Escape Together
**Core loop**
1. Start a room with a clear objective and a small set of interactive objects.
2. Reveal clues that may be split between the players.
3. Players combine clues to solve locks, sequences or logic puzzles.
4. Solve the room before the optional timer expires.
5. Advance through a sequence of rooms and show a cooperative result.

**Requirements**
- At least three themed room sets and multiple difficulty levels.
- Clues must be understandable without relying on color alone.
- Hint system with an optional score/time trade-off.
- No dead-end state without a recovery/reset action.
- Room progress persists locally.

**Tests**
- Puzzle solution validation, hint use, reset, room progression, invalid input and restore.

### 3.2 Puzzle Partners
**Core loop**
1. Assign asymmetric roles: one player sees a clue, the other manipulates the puzzle.
2. The clue-holder describes information without directly controlling the board.
3. The solver acts on the board and requests clarification.
4. Roles switch between rounds.
5. Team score reflects completion and hints used.

**Requirements**
- Multiple puzzle types (sequence, pattern, spatial, logic).
- Both players must contribute meaningful actions.
- Role switching is explicit and accessible.
- Difficulty progression and hint limits are configurable.

**Tests**
- Role-specific visibility, action permissions, role rotation, hint scoring and completion.

### 3.3 Twin Control
**Core loop**
1. Two players control different action channels of one shared avatar or machine.
2. Player A controls one axis/action set; Player B controls another.
3. The team navigates short stages and avoids obstacles.
4. A collision or failure triggers a clear retry state.
5. Complete a set of stages and record best local time/score.

**Requirements**
- Input mapping works with keyboard and touch buttons.
- No precision requirement that makes the game inaccessible on mobile.
- Clear separation of each player's controls.
- Physics update loop is deterministic in tests and cleans up on unmount.
- Pause on tab visibility change.

**Tests**
- Input ownership, simultaneous input, collision, timer cleanup, pause/resume and responsive controls.

### 3.4 Shared Mission
**Core loop**
1. Draw a mission card with a shared objective and action budget.
2. Players take turns selecting actions from a constrained set.
3. The engine resolves consequences and updates shared resources.
4. The team adapts its plan until the mission succeeds or fails.
5. Show a short debrief and allow retry with a new seed.

**Requirements**
- Mission packs with explicit rules and outcome tables.
- Deterministic action resolution for a given seed.
- No hidden scoring penalties.
- Multiple viable paths to success.
- Difficulty and round count settings.

**Tests**
- Action legality, state transitions, seeded outcomes, win/fail conditions and restore.

### 3.5 Memory Partners
**Core loop**
1. Reveal a shared board of paired symbols.
2. Players alternate or coordinate flips.
3. Correct pairs remain visible and add to team progress.
4. A limited mistake/time budget may be configured.
5. Complete the board cooperatively.

**Requirements**
- Several board sizes and difficulty levels.
- Accessible labels for symbols and non-color cues.
- Turn/coordination mode setting.
- Seeded shuffle for repeatable tests.
- Optional no-timer mode.

**Tests**
- Pair matching, mismatch reset, duplicate clicks, turn rules, seeded shuffle and completion.

## 4. Chaos & Fun pack — five games

### 4.1 Drawing Duel
**Core loop**
1. A player receives a drawing prompt privately.
2. Draw on a local canvas while the other player guesses.
3. Timer ends or the guess is correct.
4. Switch artist/guesser and compare round scores.

**Requirements**
- Canvas tools: pen, color, size, eraser and clear.
- Pointer/touch drawing with responsive scaling.
- Prompt visibility must remain private to the artist until reveal.
- Drawing data remains local and is cleared when the session is discarded.
- Provide a text alternative for users who cannot draw.

**Tests**
- Pointer mapping at different viewport sizes, undo/clear, privacy before reveal, timer and role switch.

### 4.2 Rock Paper Scissors Arena
**Core loop**
1. Both players choose privately.
2. Reveal simultaneously.
3. Resolve win/loss/draw using the canonical rules.
4. Track a configurable best-of series and streaks.
5. Rematch.

**Requirements**
- No early reveal of the other player's selection.
- Clear tie handling and configurable match length.
- Optional animation with reduced-motion fallback.
- No network randomness or server dependency.

**Tests**
- All nine choice combinations, simultaneous reveal, series scoring, ties and rematch.

### 4.3 Lucky Battle
**Core loop**
1. Each player receives an equal starting resource/health value.
2. A seeded event deck resolves a random event.
3. Players choose from available responses where applicable.
4. The event modifies shared or individual state.
5. The match ends at a defined threshold or round limit.

**Requirements**
- Published odds/weights for random event classes.
- Equal starting conditions and transparent resolution.
- Seeded deterministic test mode.
- No paid loot boxes, wagering or real-money mechanics.
- Event log explains each state change.

**Tests**
- Probability distribution sanity, deterministic seeds, equal setup, event resolution and end conditions.

### 4.4 Crazy Choices
**Core loop**
1. Show a humorous scenario with a small set of choices.
2. Both players choose privately or take turns depending on the round.
3. Reveal choices and apply a clear, playful consequence.
4. Continue through a configurable number of rounds.

**Requirements**
- Original scenario content with Persian and English copy.
- No humiliation, harassment or unsafe dares.
- Consequences are cosmetic or score-based and clearly explained.
- Skip and no-score mode.

**Tests**
- Choice validation, private reveal, consequence mapping, content schema and skip.

### 4.5 Random Challenge
**Core loop**
1. Choose categories, intensity and session length.
2. Draw a challenge from the enabled deck.
3. Both players complete a cooperative or competitive task.
4. Confirm completion, skip or stop.
5. Track rounds and show a summary.

**Requirements**
- Distinct challenge types: reaction, memory, creativity, communication and quick logic.
- Clear time limits and reset rules.
- Accessibility alternatives for motor/sensory challenges.
- No unsafe physical, financial or privacy-invasive tasks.
- Skip/stop always available.

**Tests**
- Category filter, timer, accessibility alternatives, skip/stop, random seed and round progression.

## 5. Shared UI and performance requirements

- Distinct setup, active, pause, success, failure and results states.
- Touch controls with sufficient target size and no accidental page scrolling.
- Keyboard controls and visible focus where appropriate.
- Canvas/animation work must be bounded and cleaned up on route change.
- Reduced-motion and mute settings respected.
- Offline behavior with no remote assets required.
- Local persistence only for useful progress; avoid storing raw drawings longer than necessary.
- Lazy-load each game module and its assets only when launched.
- Responsive layout with no horizontal overflow on small phones.

## 6. Automated quality gates

- Unit tests for each engine and game-specific rule.
- Seeded randomness tests and statistical sanity tests for weighted decks.
- Integration tests for role/turn/action coordination.
- E2E for all ten games on desktop and mobile.
- Tests for timers, tab visibility, pause/resume and cleanup.
- Accessibility checks for keyboard, labels, contrast and reduced motion.
- Regression tests for every fixed defect.
- Performance tests for canvas, animation and route transitions.

## 7. Phase completion checklist

- [ ] All five Co-op games playable end-to-end.
- [ ] All five Chaos games playable end-to-end.
- [ ] Each game has distinct mechanics and meaningful player contribution.
- [ ] Random outcomes are fair, documented and seedable in tests.
- [ ] Timers and animation resources are cleaned up correctly.
- [ ] Local persistence and restore behavior verified.
- [ ] Bilingual content and RTL/LTR reviewed.
- [ ] Unit, integration and E2E tests pass.
- [ ] Desktop, tablet and mobile UX reviewed.
- [ ] Accessibility and reduced-motion checks pass.
- [ ] Documentation and game catalog statuses updated.

**Completion standard:** ten names in a menu are not ten games. Every game needs a distinct playable loop, rules, success/failure states and tests.
