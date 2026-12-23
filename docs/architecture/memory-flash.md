# Memory Flash — Rules and Engine Contract

## Goal
Each player watches a sequence of symbols and repeats it in the same order. Sequences grow with each successful level.

## Rules
- Exactly two local players.
- Players alternate turns through GameSession.
- Each player completes three levels with sequence lengths 3, 4, and 5.
- The UI reveals one symbol at a time, then accepts the player's input sequence.
- A fully correct sequence earns points equal to its length.
- A wrong symbol ends the attempt and earns zero points for that level.
- The higher total score wins; equal totals draw.
- A rematch resets scores, levels, and progress.

## Engine boundary
The engine receives only the completed attempt: expected sequence length and a correctness flag. Random sequence generation, reveal timing, input collection, and visual feedback remain in the UI. The engine validates that the submitted length matches the player's current level.

## UX and accessibility
- Reveal symbols sequentially, not all at once.
- Provide a clear transition from memorization to input.
- Large, touch-friendly symbol controls with translated accessible labels.
- Display input progress and current player.
- Support Persian RTL and English LTR.
