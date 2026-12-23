# Reaction Duel

Reaction Duel is the first playable game built on the shared platform.

## Rules
- Exactly two local players.
- Players alternate attempts on the same device.
- Each player receives five attempts.
- A random delay is followed by a green signal.
- Tapping before the signal is a false start and scores zero.
- Valid reaction times are scored by fixed thresholds in the engine.
- The player with the higher total score wins; equal scores draw.

## Timing boundary
Random signal delay and `performance.now()` measurement belong to the browser UI. The engine receives a recorded action and applies deterministic scoring. No timer, DOM, or random-number API is imported into the engine.

## State
The engine stores attempt counts, scores, best times, total valid reaction time, and false starts per player. State validation checks player-map consistency, numeric bounds, and attempt limits.

## Fairness note
This is a local pass-and-play game, not a simultaneous online contest. Each player receives the same number of turns and the same signal-delay distribution. The screen should be handed to the active player only when their turn begins.
