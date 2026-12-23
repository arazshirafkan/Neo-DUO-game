# Speed Click — Rules and Engine Contract

## Goal
Two local players compete in a rapid clicking challenge. Each player receives three rounds of ten seconds. The player with the highest total click count wins.

## Rules
- Exactly two players on one device.
- Players alternate turns using the shared GameSession turn manager.
- Each player completes exactly three rounds.
- Each round lasts 10 seconds, measured with the browser's monotonic `performance.now()` clock.
- The UI records the number of valid pad activations during the round.
- A single round is capped at 1,000 accepted clicks to bound input and score values.
- Total score is the sum of all three rounds.
- Personal best is the highest single-round count.
- The higher total wins; equal totals produce a draw.
- A rematch resets all round counts, totals, and best-round values.

## Engine boundary
The engine is pure and does not own timers, browser events, or React state. It accepts one `record-round` action containing an integer click count in the range 0–1,000. The UI owns the 10-second timer and submits the completed count through `GameSession`.

## Validation
- Exactly two players.
- Exactly three rounds per player.
- Integer counts only; no negative, fractional, or oversized values.
- No further action after a player completes all three rounds.
- State snapshots are immutable and can be validated after serialization.

## UX requirements
- Show the active player and round count.
- Show a clear countdown and high-contrast click target.
- Keep the target large and touch-friendly.
- Stop accepting clicks immediately when the timer expires.
- Display total clicks, personal best, and final winner/draw.
- Support Persian RTL and English LTR.
