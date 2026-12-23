# Ludo — ARAZ DUO Rules and Product Specification

**Status:** Complete in `main`; PR #31 merged as `5cd86c3ea23e4e2e966ba0abf18a5c9efd24dd89`. CI run `51331531669` passed TypeScript, ESLint, 194 unit tests, production build and 38 desktop/mobile Playwright tests. GitHub Pages deployment run `51332043280` completed successfully. The public URL is published; a final visual smoke-test in a real browser remains pending.  
**Mode:** Two local players on one device  
**Languages:** English and Persian  
**Players:** Exactly two, using opposite corners  
**Tokens:** Four per player

## Objective

Be the first player to move all four tokens from base, around the shared track, through the player's home lane and into the center finish.

## Board

- A 15×15 cross-shaped board.
- 52 shared track cells moving clockwise.
- Four corner yards; Player One and Player Two use opposite yards.
- Four start squares and four star squares are safe.
- Each active player has a six-cell home lane leading to the center.
- The engine uses route progress -1 for base, 0..50 for the shared track, 51..56 for the home lane and 57 for finished.

## ARAZ DUO rules

1. Player One takes the first turn.
2. A six is required to bring a token out of base. The token enters its own start square.
3. On each roll, move one token by the full die value. Tokens move clockwise.
4. A six grants a bonus roll.
5. Landing on one opponent token on an unsafe shared square captures it and sends it back to base. A capture grants another roll.
6. Safe squares protect tokens from capture.
7. Two same-player tokens on one shared square form a blockade. Opponents cannot land on or pass through it. The owner can pass their own blockade. Moving one token away breaks the blockade.
8. Own-token stacking is allowed on shared-track and home-lane cells.
9. After completing the shared circuit, tokens enter their own six-cell home lane.
10. An exact roll is required to finish; overshooting is not allowed.
11. Reaching home grants another roll, unless that move finishes the game.
12. Three consecutive sixes forfeit the third roll and end the turn. Moves made on the first two sixes remain.
13. The first player with all four tokens at progress 57 wins.

These rules intentionally define one consistent ARAZ DUO profile. Other Ludo sets may use different house rules.

## User experience

- The setup screen lets players edit their names and review the rules.
- The board highlights only legal tokens after a roll.
- Every token is keyboard-focusable and has a localized accessible label.
- The active player, die result, token counts, event message and bonus-roll status remain visible.
- Progress is saved locally and restored on refresh.
- Board, playing field, tokens and environment can be themed independently. Custom colors override the selected piece palette.

## Storage and privacy

- No account or backend is needed.
- Game state is persisted locally using the shared session repository.
- Invalid or incompatible saves must be rejected or migrated safely without crashing the app.
