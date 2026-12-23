# Phase 7 — Ludo: Engineering Plan

**Status:** In progress  
**Branch:** feat/phase-7-ludo-v2  
**Scope:** Complete two-player local Ludo, integrated into ARAZ DUO with the shared board-theme system.

## 1. Baseline audit

The repository already contains a Ludo rules engine and 13 unit tests, but no playable Ludo page, board renderer, route integration, browser tests or dedicated rules documentation.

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
1. Blockades are checked only at the destination. An opponent can currently pass through a two-token blockade.
2. There is no consecutive-six counter, so players can roll six indefinitely.
3. State validation does not validate turn/event/dice consistency or a consecutive-six state.
4. The engine is not exposed through a playable route; the catalog still marks Ludo as planned.
5. There is no Ludo UI, responsive board, theme controls, browser coverage or rules documentation.
6. Existing tests do not cover blockade traversal, three consecutive sixes, legacy state validation, or the full user flow.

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
