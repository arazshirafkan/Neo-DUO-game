# Game modules

Production games live under `src/games/<pack>/<game-id>/`. Each game owns its domain engine, typed state and action contracts, presentation components, localization keys, instructions, and tests.

A game engine must not import React, browser storage, or hosting SDKs. The shared platform owns registration and lifecycle orchestration; the game module owns its rules.

Expected module shape (adapt only when the game genuinely needs fewer files):
```text
src/games/<pack>/<game-id>/
  domain/
    model.ts
    engine.ts
    engine.test.ts
  ui/
    game-screen.tsx
    components/
  content/
  index.ts
```

Every game must provide an understandable start flow, rules/help, active play, valid end states, rematch/restart, and a clear return to the arcade.
