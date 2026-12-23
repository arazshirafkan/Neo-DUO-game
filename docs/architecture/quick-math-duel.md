# Quick Math Duel — Rules and Engine Contract

## Goal
Two local players solve short arithmetic questions under a five-second response window.

## Rules
- Exactly two players alternate turns.
- Each player completes five questions.
- Questions use addition, non-negative subtraction, and multiplication with small operands.
- Each question has four answer options.
- Correct answers score from one to five points based on response time.
- Incorrect answers and timeouts score zero.
- Highest total score wins; equal scores draw.

## Engine boundary
The engine validates only correctness and an integer response time between 1 and 5,000 ms. Question generation, arithmetic prompt rendering, option generation, and timeout handling remain in the UI.

## UX
Show a legible equation, four large answer buttons, a countdown, active player, score, and round progress. Support keyboard, touch, Persian RTL, and English LTR.
