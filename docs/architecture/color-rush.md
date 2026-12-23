# Color Rush — Rules and Engine Contract

## Goal
Two local players identify a target color under time pressure. Correct and faster answers earn more points.

## Rules
- Exactly two players on one device.
- Players alternate turns through the shared GameSession.
- Each player completes five rounds.
- Each round has a five-second response window measured with `performance.now()`.
- A target color is presented with four distinct color choices.
- Correct answers score from one to five points based on response time.
- Incorrect answers and timeouts score zero.
- The player with the highest score wins; equal scores draw.
- A rematch resets rounds, scores, correct-answer counts, and timing statistics.

## Scoring
- 1–500 ms: 5 points.
- 501–1,000 ms: 4 points.
- 1,001–1,500 ms: 3 points.
- 1,501–2,500 ms: 2 points.
- 2,501–5,000 ms: 1 point.
- Incorrect or invalid answers: 0 points.

## Engine boundary
The engine creates and stores the target color and four unique options. Its random source is injectable for deterministic tests. Both players receive the same challenge in a paired round. The UI submits the selected `colorId` and measured response time; the engine determines correctness and calculates the score. Countdown, color rendering, and physical input remain UI responsibilities.

## UX and accessibility
- Display target color name in the selected language.
- Provide four large touch-friendly color buttons.
- Give every color button an accessible text label; color alone is not the accessible name.
- Show a clear countdown, current player, round count, score, and feedback.
- Support Persian RTL and English LTR.
