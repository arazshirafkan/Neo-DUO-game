# Phase 7 — Ludo: Engineering Plan

**Status:** Completed; merged into main via PR #31  
**Main commit:** `5cd86c3ea23e4e2e966ba0abf18a5c9efd24dd89`  
**Scope:** Complete two-player local Ludo, integrated into ARAZ DUO with the shared board-theme system.

## 1. Baseline audit

The initial audit found an engine-only scaffold. The implementation now includes a hardened rules engine, canonical board geometry shared by the SVG renderer, a bilingual React game page, catalog and route integration, layered theme controls, local session persistence, rules documentation and desktop/mobile Playwright coverage.

### Existing implementation worth retaining
- Two players with four tokens each.
- 52 shared-track indices and opposite start offsets 0 and 26.
- Six home-lane positions plus an exact-roll finish.
- Six required to leave base.
- Safe squares and single-token capture.
- Bonus roll on six, capture and home arrival.
- GameSession-compatible state and deterministic dice injection for tests.
- A shared board-theme hook and catalog entry already exist.

### Defects and gaps found
1. Blockades were initially checked only at the destination. Fixed with path scanning that prevents landing on or crossing an opponent blockade.
2. Consecutive sixes were initially untracked. Fixed: the third consecutive six forfeits the roll and ends the turn.
3. State validation was expanded to cover turn/event/dice consistency, consecutive-six state and legacy-save migration.
4. A playable route and catalog entry are now integrated; Ludo is exposed from the board-games pack.
5. Responsive SVG board UI, independent theme controls, browser tests and full rules documentation are implemented.
6. Unit and browser coverage now includes blockade traversal, three consecutive sixes, legacy state validation and full user journeys.

## 2. ARAZ DUO rule profile

Ludo has many publisher and regional variants. To avoid silently mixing incompatible rule sets, ARAZ DUO will ship one explicit two-player profile:

- Two local players use opposite corners and four tokens each: Player One / Red and Player Two / Yellow.
- Player One takes the first turn.
- A token leaves base only on a six and enters its own start square.
- Tokens move clockwise around the 52-square shared track, then through their six-cell home lane.
- An exact roll is required to finish. Overshooting is not legal.
- The four start squares and four star squares are safe from capture.
- Landing on a lone opponent token on an unsafe shared square sends it back to base.
- Two tokens of the same player on a shared square form a blockade. Opponents may neither land on nor pass through it. The owning player may pass their own blockade. Moving one token away breaks the blockade.
- Own-token stacking is allowed on the shared track and home lane.
- A six grants a bonus roll. A capture and a home arrival also grant a bonus roll, matching the existing ARAZ DUO engine behavior.
- Three consecutive sixes forfeit the third roll and end the turn. Moves made on the first two sixes remain in place.
- The first player to bring all four tokens home wins.
- No AI, online matchmaking, account system or server is required in this phase.

These are product rules, not claims that every commercial Ludo set uses the same house rules. The rules panel must explain the selected profile in both languages.

## 3. Engine work

### State model
- Add consecutiveSixes: 0 | 1 | 2 to LudoState.
- Add a three-sixes event.
- Reset the counter when a non-six is rolled, a turn ends, or the third six is forfeited.
- Preserve the counter through bonus rolls after a six.
- Preserve zero through bonus rolls earned by a capture or home arrival after a non-six.
- Keep the engine independent of React and DOM.

### Legal movement
- Replace destination-only blockade detection with a path scan from the next square through the destination.
- Check every shared-track square crossed, including the entry square when leaving base.
- Do not scan home-lane cells.
- A blockade blocks both passing and landing; a single opponent remains capturable only on an unsafe destination.
- Keep exact-home and no-overshoot rules.

### Validation and compatibility
- Validate player ids, token counts, progress bounds, phase, dice, turnEnded, event and consecutive-six consistency.
- Reject impossible finished states, invalid winners and inconsistent third-six states.
- Keep injected dice deterministic for tests and reject invalid dice values.
- Preserve old persisted Ludo snapshots where feasible; add a migration/default for the new counter rather than silently discarding an active game.

## 4. Board and interaction design

- Use a 15×15 cross-shaped board with a 52-cell shared track, four corner yards, safe-star markers, two active opposite home lanes and a central finish.
- Render the two active yards and lanes with the selected piece-theme colors; keep unused corners visually subdued.
- Use SVG for the board and accessible HTML buttons for tokens.
- Highlight only tokens with a legal move after a roll.
- Token buttons must have localized accessible names, visible focus, disabled states and touch-friendly targets.
- Display the die, last roll, current player, token counts, event feedback, and bonus-roll state.
- Support start, resume, undo, rematch and local persistence through the existing GameSession infrastructure.
- Use useBoardGameTheme("ludo") for board, field, token and environment themes, including custom colors.
- Provide polished loading, restore, error, empty/setup, playing and result states.

## 5. Localization and accessibility

- Complete English and Persian copy for every visible label, rule, event and accessible name.
- Correct RTL/LTR direction, with numeric track labels isolated where needed.
- Keyboard-operable token buttons and dice control.
- Focus indicators, semantic headings, status announcements and adequate contrast.
- Respect reduced-motion settings; animations must never be required to understand a move.

## 6. Test plan

### Unit tests
- Two-player setup and four tokens per player.
- Six-to-enter and non-six base behavior.
- Bonus roll on six, capture and home arrival.
- No-move behavior for six and non-six.
- Safe-square protection and unsafe capture.
- Blockade blocks landing and crossing.
- Own blockade can be passed and broken.
- Exact finish and overshoot rejection.
- First and second consecutive six behavior.
- Third consecutive six forfeits the roll and passes the turn.
- Winner detection only after all four tokens finish.
- Invalid dice and malformed/contradictory saved states.
- Legacy snapshot migration for missing consecutive-six data.

### Browser tests
- Start a match and enter a token on six.
- Verify bonus roll retains the same player.
- Verify a non-bonus move passes the turn.
- Verify theme selection and persistence.
- Verify refresh restores a live match.
- Verify the board is usable in desktop and mobile Playwright projects.
- Verify Persian RTL rendering.

## 7. Acceptance criteria

Phase 7 is complete only when:
- All engine defects and test gaps above are addressed.
- The game is reachable from the board-games library and direct route.
- The complete game can be played from setup to a valid winner.
- Board and piece themes work independently and persist.
- State survives refresh and malformed saves fail safely.
- English and Persian UI are complete.
- Unit tests, TypeScript, ESLint, production build and desktop/mobile Playwright tests all pass.
- Rules and developer documentation match the implemented behavior.
- No known high-severity blocker remains.

## 8. Rule references

The board geometry follows the common 15×15 cross layout with a 52-square shared track and separate home columns. The product-specific blockade and bonus-roll profile is documented above.

- https://ludotalk.com/learn/ludo-board-and-equipment/
- https://vogclub.com/en/s/ludo/rules/0
- https://www.dashain.app/ludo/rules
- https://www.mastersofgames.com/rules/ludo-rules-instructions-guide.htm


## 8. Completion report

**Implementation branch:** `feat/phase-7-ludo-clean`  
**PR head validated:** `98a89810758a187229a5b2e368fc559ac8f5ab8d`  
**CI run:** [51331531669](https://github.com/arazshirafkan/Neo-DUO-game/actions/runs/51331531669)

### Delivered
- Hardened Ludo engine with legal-path blockade scanning, safe-square capture rules, six-to-enter, exact home finish, capture/home bonus rolls and third-consecutive-six forfeiture.
- Explicit state validation, legacy snapshot migration and GameResult contract.
- Canonical 52-square board geometry shared by engine mapping, SVG renderer and tests.
- Responsive React board with accessible token controls, legal-move highlighting, current-player status, dice state, undo and rematch.
- Two-player setup, local session save/restore and validated persistence.
- Independent board, field, pieces and environment theme selection, custom color overrides and theme persistence.
- Complete English/Persian copy, RTL layout and mirrored navigation.
- Rules documentation and phase acceptance plan.

### Verification evidence
- TypeScript: passed.
- ESLint: passed.
- Unit tests: 194 passed.
- Production build: passed.
- Playwright desktop + mobile: 38 passed.
- CI run 51330108166: success.

### Remaining release steps
- Pages deployment run `51332043280` completed successfully. Perform the final visual smoke-test of the public URL in a real browser.
- Keep the final manual accessibility and visual review in the global Phase 11 release audit.
