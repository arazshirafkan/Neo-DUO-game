# Game Module Contract

Every game module is an independent domain package. Its engine owns rules and state transitions; React owns presentation only.

## Required metadata
- Stable kebab-case id.
- Pack id from the platform catalogue.
- Translation keys for name and description.
- Minimum and maximum player counts.
- Optional estimated duration and tags.

## Engine contract
A game engine provides:
- `createInitialState(players)`
- `getLegalActions(state, playerId)`
- `isActionLegal(state, playerId, action)`
- `applyAction(state, playerId, action)`
- `getResult(state)`
- Optional runtime `validateState(unknown)` guard

Engines must be deterministic for a given state and action, return new state instead of mutating the prior state, and must not import React, DOM APIs, browser storage, analytics, or hosting SDKs. Game state and actions must be structured-cloneable JSON-compatible data so snapshots can be isolated and versioned persistence can safely serialize them. The session boundary clones engine inputs, actions, and snapshots; engine implementations must still treat inputs as immutable.

## Session lifecycle
The platform session controller owns the lifecycle: ready → playing ↔ paused → finished. It checks active-player ownership, asks the engine to validate actions, advances turns only after accepted actions, and records the terminal result.

Game-specific rules such as chess castling or backgammon dice usage stay inside the corresponding engine. The shared turn manager is only a generic turn-order primitive and must not replace game-specific turn rules.

## Persistence
Persisted game state must be wrapped in a versioned envelope. Each game owns its state schema version and migration functions. Reads validate untrusted data before exposing it to an engine. Unsupported future versions, missing migrations, migration exceptions, and invalid schemas must be reported without overwriting the original stored value.

## UI integration
A game screen subscribes to session snapshots and renders legal actions. It must not change domain state directly. All player actions pass through the session controller and engine validation.
