# Pattern Race — Rules and Engine Contract

## Goal
Two local players identify the rule in a short visual sequence and select the next symbol.

## Rules
- Exactly two players alternate turns.
- Each player completes five patterns.
- Patterns use alternating, paired, repeating-cycle, and mirrored arrangements.
- Each pattern has four distinct symbol options.
- Each answer has a five-second response window.
- Correct answers score from one to five points based on response time.
- Incorrect answers and timeouts score zero.
- Highest total score wins; equal scores draw.

## Engine boundary
The engine generates and stores the visual pattern, four unique options and the correct answer ID. Both players receive the same challenge in a paired round. The UI submits the selected `optionId` and response time; the engine validates the choice and calculates the score. Prompt rendering, countdown and accessible labels remain UI responsibilities.

## UX
Show the full sequence with a clear missing next position, four large options, a countdown, active player, score, and round progress. Support keyboard, touch, Persian RTL, and English LTR.
