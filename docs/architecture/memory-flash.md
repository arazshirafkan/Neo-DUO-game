# Memory Flash — Rules and Engine Contract

## Goal
Each player watches a sequence of symbols and repeats it in the same order. Sequences grow with each level.

## Rules
- Exactly two local players.
- Players alternate turns through GameSession.
- Each player completes three levels with sequence lengths 3, 4, and 5.
- The UI reveals one symbol at a time, then accepts the player's input sequence.
- A fully correct sequence earns points equal to its length.
- A wrong symbol ends the attempt and earns zero points for that level.
- The higher total score wins; equal scores draw.
- A rematch resets scores, levels, and progress.

## Engine boundary
The engine generates and stores the sequence and gives both players the same sequence in a paired round. The UI controls reveal timing and collects the player's attempt. It submits the complete attempted sequence; the engine compares every symbol and determines correctness and score. The engine does not accept a UI-supplied correctness flag or expected length as a substitute for the actual attempt.

## UX and accessibility
- Reveal symbols sequentially, not all at once.
- Provide a clear transition from memorization to input.
- Large, touch-friendly symbol controls with translated accessible labels.
- Display input progress and current player.
- Support Persian RTL and English LTR.
