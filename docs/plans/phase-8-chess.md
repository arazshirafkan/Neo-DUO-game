# Phase 8 — Chess

**Status:** Implementation merged into `main` via PR #32; automated CI passed. Final live-site/manual release audit remains in Phase 11.  
**Merge commit:** [a2f0070](https://github.com/arazshirafkan/Neo-DUO-game/commit/a2f007048c00ebac1a4da394aa5a2c1c53db0b08)  
**Pull request:** [#32](https://github.com/arazshirafkan/Neo-DUO-game/pull/32) (merged)  
**Scope:** Complete local two-player chess with official movement rules, accessible premium UI, layered themes, persistent sessions and notation export.

## 1. Product scope

- Local two-player chess on one device; no account or backend.
- English and Persian, with correct RTL/LTR behavior.
- Responsive desktop, tablet and mobile board.
- Standard chess rules, including all special moves and draw conditions.
- Undo, new game, board flip, move history, FEN and PGN support.
- Independent board, playing-field, pieces and environment theme controls, reusing the shared board-game theme system.
- Local save/restore through the shared game-session repository.

## 2. Rules-engine decision

Use `chess.js@1.4.0` behind a project-owned adapter. It provides TypeScript declarations and implements legal move generation, move validation, check/checkmate/draw detection, FEN and PGN. It has zero runtime dependencies and is BSD-2-Clause licensed.

**Long-term maintenance risk:** the upstream package has not had a recent release and its maintenance activity is low. Therefore:
- UI components must never import `chess.js` directly.
- All package calls live behind `chess-engine.ts`.
- Project-owned interfaces and tests define the behavior ARAZ DUO relies on.
- The package can be replaced without changing React components or persisted schema.
- The dependency is pinned exactly and its license is stored in `third_party/chess.js/LICENSE`.

## 3. Engine and state model

- Stable player IDs map to White and Black.
- FEN is the canonical current position.
- PGN and verbose move history preserve the full game for restore, undo and export.
- Every move is validated by the adapter before it is committed.
- State validation must load the FEN and verify the move history/PGN consistency.
- Result detection must distinguish checkmate, stalemate, insufficient material, repetition and move-count draws.
- Draw claims must be explicit where the rules require a player claim; automatic draw conditions must be handled separately.
- The shared GameSession persistence envelope owns the storage schema version; the Chess state carries an explicit rules-engine version so future rule changes can be migrated without guessing.

## 4. Rules acceptance matrix

- [ ] Initial position and legal move generation.
- [ ] Pawn single/double move, capture and blocked movement.
- [ ] Knight, bishop, rook, queen and king movement.
- [ ] Check detection and illegal self-check prevention.
- [ ] Checkmate and stalemate.
- [ ] Kingside and queenside castling with every eligibility condition.
- [ ] En passant, including expiration after one reply.
- [ ] Promotion to queen, rook, bishop or knight.
- [ ] Insufficient material.
- [ ] Threefold repetition and fifty-move draw claim.
- [ ] Automatic draw conditions supported by the rules engine.
- [ ] Undo and replay consistency.
- [ ] FEN load/export and validation.
- [ ] PGN import/export and move history.
- [ ] Invalid/corrupted saved-state rejection and legacy migration.

## 5. UI/UX acceptance

- [ ] Premium 8×8 board with clear square contrast and custom piece treatment.
- [ ] Selected square, legal destinations, captures, last move and check state are distinct.
- [ ] Click/tap-to-move; drag-and-drop is progressive enhancement, not the only control.
- [ ] Keyboard navigation and visible focus across all 64 squares.
- [ ] Board flip without changing game state.
- [ ] Promotion dialog with four valid piece choices.
- [ ] Current player, move number, game status and result are always clear.
- [ ] Scrollable move history with move navigation.
- [ ] Undo, new game, rematch and confirmation where state would be lost.
- [ ] FEN/PGN copy/export.
- [ ] Theme selection for board, field, pieces and environment.
- [ ] Persian/English labels, RTL, reduced motion and responsive layouts.
- [ ] Screen-reader labels for pieces and squares; no color-only communication.

## 6. Automated test plan

### Unit
- Standard opening legal move set.
- Every piece movement and blocked-path rules.
- Castling rights, attacked transit squares and rook/king movement history.
- En passant legal and illegal timing.
- Promotion choices and resulting FEN.
- Check, checkmate, stalemate and self-check rejection.
- Insufficient material, threefold and fifty-move conditions.
- FEN and PGN round-trip.
- Undo/redo sequence integrity.
- State validation and corrupted save rejection.

### Integration
- Engine adapter and GameSession lifecycle.
- Current-player transition after each ply.
- Save/restore, undo and rematch.
- Theme persistence independent of rules state.

### Browser
- Start a game and play legal moves.
- Illegal move cannot be applied.
- Promotion dialog flow.
- Undo and board flip.
- Reload and restore the active position.
- Persian RTL and English LTR.
- Theme persistence.
- Mobile viewport, keyboard navigation and no page-level horizontal overflow.

## 7. Implementation order

1. Dependency pin, license notice, adapter boundary and rules tests.
2. Chess game module and versioned state validation.
3. React page and accessible 8×8 board.
4. Promotion, history, undo, FEN/PGN and board orientation.
5. Layered theme controls and persistence.
6. English/Persian localization and responsive polish.
7. E2E, regression, accessibility and performance gates.
8. Update `فاز.md`, merge PR and verify production deployment.

## 8. Completion criteria

Phase 8 is complete only when all rules matrix items, UI/UX acceptance items, unit/integration/browser tests and production build pass. A board that merely moves pieces is not a completed chess game.

## 9. Audit and validation record

**Audit snapshot — 2026-12-23**

- PR #32 was merged into `main` on 2026-12-23. Merge commit: `a2f007048c00ebac1a4da394aa5a2c1c53db0b08`.
- GitHub Actions CI run `51346667589` completed successfully on the exact PR head `fee3ec8e5a2bfb6ef668945c6a659ea201026d71`.
- Both CI jobs passed: TypeScript, ESLint, unit tests, production build, and Playwright desktop/mobile smoke tests.
- The PR review-thread and submitted-review lists were empty at the time of this audit.
- GitHub reported the PR as mergeable before merge. No submitted reviews or unresolved review threads were present.
- Automated checks do not prove the live GitHub Pages deployment works. Production URL smoke testing, accessibility review beyond the existing automated coverage, and final manual acceptance remain release gates.
- The acceptance checklists above are intentionally not marked complete merely because CI is green. Each item must be traced to implementation and evidence before phase closure.

**Post-merge gate:** CI passed on the PR head. A Pages deployment was triggered by merge (run `51348221800`) and a push CI run was triggered (run `51348221847`). Their final results are tracked separately; live browser/manual acceptance remains part of Phase 11. The rules acceptance checklist remains intentionally open until every rule and UX item has a traceable test or manual evidence.