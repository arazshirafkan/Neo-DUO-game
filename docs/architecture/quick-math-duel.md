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
The engine generates the arithmetic challenge, creates four unique answer options, and stores the correct answer ID. Both players receive the same challenge during a paired round. The UI submits the selected `optionId` and measured response time; the engine derives correctness and score. Prompt rendering, countdown and input handling remain in the UI.

## UX
Show a legible equation, four large answer buttons, a countdown, active player, score, and round progress. Support keyboard, touch, Persian RTL, and English LTR.
