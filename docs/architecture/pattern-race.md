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
The engine validates correctness and response time only. Pattern generation, prompt rendering, accessible option labels, and timer behavior remain in the UI.

## UX
Show the full sequence with a clear missing next position, four large options, a countdown, active player, score, and round progress. Support keyboard, touch, Persian RTL, and English LTR.
