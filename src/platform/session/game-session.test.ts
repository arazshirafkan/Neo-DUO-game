import { describe, expect, it } from "vitest";
import { GameSession } from "./game-session";
import type { GameModule } from "../games/game-types";

interface CounterState { readonly count: number; readonly lastPlayerId: string | null }
type CounterAction = { readonly type: "increment" };

const counterGame: GameModule<CounterState, CounterAction> = {
  definition: {
    id: "counter-duel", pack: "strategy", nameKey: "counter.name", descriptionKey: "counter.description",
    minPlayers: 2, maxPlayers: 2,
  },
  engine: {
    createInitialState: () => ({ count: 0, lastPlayerId: null }),
    getLegalActions: (state) => state.count < 2 ? [{ type: "increment" }] : [],
    isActionLegal: (state, _playerId, action) => state.count < 2 && action.type === "increment",
    applyAction: (state, playerId) => ({ count: state.count + 1, lastPlayerId: playerId }),
    getResult: (state) => state.count === 2 && state.lastPlayerId
      ? { type: "win", winnerId: state.lastPlayerId }
      : null,
    validateState: (state): state is CounterState =>
      typeof state === "object" && state !== null &&
      typeof (state as CounterState).count === "number" &&
      ((state as CounterState).lastPlayerId === null || typeof (state as CounterState).lastPlayerId === "string"),
  },
};

const players = [{ id: "p1", name: "One" }, { id: "p2", name: "Two" }];
const increment: CounterAction = { type: "increment" };

describe("GameSession", () => {
  it("starts from an imported state and honors the engine-selected starting player", () => {
    const importedGame: GameModule<CounterState, CounterAction> = {
      ...counterGame,
      engine: {
        ...counterGame.engine,
        getStartingPlayerId: () => "p2",
      },
    };
    const session = new GameSession(importedGame, players);
    expect(session.start({ count: 1, lastPlayerId: null })).toMatchObject({
      status: "playing",
      state: { count: 1, lastPlayerId: null },
      currentPlayerId: "p2",
      turnNumber: 1,
    });
  });

  it("returns a stable immutable snapshot until the session revision changes", () => {
    const session = new GameSession(counterGame, players);
    const ready = session.snapshot();
    expect(session.snapshot()).toBe(ready);
    session.start();
    const playing = session.snapshot();
    expect(playing).not.toBe(ready);
    expect(session.snapshot()).toBe(playing);
    expect(Object.isFrozen(playing.state)).toBe(true);
  });

  it("invalidates a cached snapshot when restore reuses the same revision", () => {
    const renamedPlayers = [{ id: "p1", name: "First" }, { id: "p2", name: "Second" }];
    const saved = new GameSession(counterGame, renamedPlayers).snapshot();
    const session = new GameSession(counterGame, players);
    const previous = session.snapshot();
    expect(saved.revision).toBe(previous.revision);

    let notifications = 0;
    session.subscribe(() => { notifications += 1; });
    session.restore(saved);

    const restored = session.snapshot();
    expect(restored).not.toBe(previous);
    expect(restored.players).toEqual(renamedPlayers);
    expect(session.snapshot()).toBe(restored);
    expect(notifications).toBe(1);
  });

  it("undoes a move and restores the previous state, player and turn", () => {
    const session = new GameSession(counterGame, players);
    session.start();
    expect(session.applyAction("p1", increment).ok).toBe(true);
    expect(session.snapshot().canUndo).toBe(true);
    expect(session.undoLastAction()).toBe(true);
    expect(session.snapshot()).toMatchObject({
      status: "playing",
      state: { count: 0, lastPlayerId: null },
      currentPlayerId: "p1",
      turnNumber: 1,
      canUndo: false,
    });
    expect(session.undoLastAction()).toBe(false);
  });

  it("restores undo history so a move can still be undone after reload", () => {
    const original = new GameSession(counterGame, players);
    original.start();
    original.applyAction("p1", increment);
    const saved = original.snapshot();

    const restored = new GameSession(counterGame, players);
    restored.restore(saved);
    expect(restored.snapshot().canUndo).toBe(true);
    expect(restored.undoLastAction()).toBe(true);
    expect(restored.snapshot()).toMatchObject({
      status: "playing",
      state: { count: 0, lastPlayerId: null },
      currentPlayerId: "p1",
      turnNumber: 1,
      canUndo: false,
    });
  });

  it("can undo the winning move from a finished game", () => {
    const session = new GameSession(counterGame, players);
    session.start();
    session.applyAction("p1", increment);
    session.applyAction("p2", increment);
    expect(session.snapshot().status).toBe("finished");
    expect(session.snapshot().canUndo).toBe(true);
    expect(session.undoLastAction()).toBe(true);
    expect(session.snapshot()).toMatchObject({
      status: "playing",
      state: { count: 1, lastPlayerId: "p1" },
      currentPlayerId: "p2",
      turnNumber: 2,
      result: null,
      canUndo: true,
    });
  });

  it("runs a complete turn-based game and records the result", () => {
    const session = new GameSession(counterGame, players);
    expect(session.snapshot().status).toBe("ready");
    expect(session.start().currentPlayerId).toBe("p1");
    expect(session.applyAction("p1", increment).ok).toBe(true);
    expect(session.snapshot().currentPlayerId).toBe("p2");
    const finished = session.applyAction("p2", increment);
    expect(finished.ok).toBe(true);
    expect(session.snapshot()).toMatchObject({
      status: "finished", currentPlayerId: null,
      result: { type: "win", winnerId: "p2" },
      state: { count: 2 },
    });
  });

  it("supports games that grant an extra turn to the same player", () => {
    const bonusTurnGame: GameModule<CounterState, CounterAction> = {
      ...counterGame,
      engine: { ...counterGame.engine, getNextPlayerId: () => "p1" },
    };
    const session = new GameSession(bonusTurnGame, players);
    session.start();
    session.applyAction("p1", increment);
    expect(session.snapshot()).toMatchObject({ currentPlayerId: "p1", turnNumber: 2 });
    const result = session.applyAction("p1", increment);
    expect(result.ok).toBe(true);
    expect(session.snapshot().result).toEqual({ type: "win", winnerId: "p1" });
  });

  it("rejects out-of-turn and illegal actions without mutating state", () => {
    const session = new GameSession(counterGame, players);
    session.start();
    expect(session.applyAction("p2", increment)).toEqual({ ok: false, reason: "not-active-player" });
    const invalid = { type: "not-an-action" } as unknown as CounterAction;
    expect(session.applyAction("p1", invalid)).toEqual({ ok: false, reason: "illegal-action" });
    expect(session.snapshot().state).toEqual({ count: 0, lastPlayerId: null });
  });

  it("isolates engine state and snapshots from caller mutation", () => {
    const session = new GameSession(counterGame, players);
    const initial = session.start();
    if (initial.state) {
      expect(Object.isFrozen(initial.state)).toBe(true);
      expect(Reflect.set(initial.state, "count", 99)).toBe(false);
    }
    expect(session.snapshot().state).toEqual({ count: 0, lastPlayerId: null });
    const actions = [...session.getLegalActions("p1")];
    actions.push({ type: "invalid" } as unknown as CounterAction);
    expect(session.getLegalActions("p1")).toEqual([increment]);
  });

  it("does not partially commit when an engine selects an unknown next player", () => {
    const invalidTurnGame: GameModule<CounterState, CounterAction> = {
      ...counterGame,
      engine: { ...counterGame.engine, getNextPlayerId: () => "outsider" },
    };
    const session = new GameSession(invalidTurnGame, players);
    session.start();
    const before = session.snapshot();
    expect(() => session.applyAction("p1", increment)).toThrow(RangeError);
    expect(session.snapshot()).toMatchObject({
      state: before.state, currentPlayerId: before.currentPlayerId,
      revision: before.revision, status: "playing",
    });
  });

  it("restores a playing session with its current player, state and turn number", () => {
    const original = new GameSession(counterGame, [{ id: "p1", name: "Araz" }, { id: "p2", name: "Kimia" }]);
    original.start();
    original.applyAction("p1", increment);
    const saved = original.snapshot();
    const restored = new GameSession(counterGame, players);
    expect(restored.restore(saved)).toMatchObject({
      status: "playing", currentPlayerId: "p2", turnNumber: 2,
      players: [{ id: "p1", name: "Araz" }, { id: "p2", name: "Kimia" }],
      state: { count: 1, lastPlayerId: "p1" },
    });
    expect(restored.applyAction("p2", increment).ok).toBe(true);
    expect(restored.snapshot().result).toEqual({ type: "win", winnerId: "p2" });
  });

  it("restores a paused session without changing its turn", () => {
    const original = new GameSession(counterGame, players);
    original.start();
    original.applyAction("p1", increment);
    original.pause();
    const restored = new GameSession(counterGame, players);
    expect(restored.restore(original.snapshot())).toMatchObject({
      status: "paused", currentPlayerId: "p2", turnNumber: 2,
    });
    expect(restored.resume()).toBe(true);
    expect(restored.snapshot().status).toBe("playing");
  });

  it("restores finished sessions and rejects inconsistent snapshots", () => {
    const original = new GameSession(counterGame, players);
    original.start();
    original.applyAction("p1", increment);
    original.applyAction("p2", increment);
    const saved = original.snapshot();
    const restored = new GameSession(counterGame, players);
    expect(restored.restore(saved)).toMatchObject({ status: "finished", result: { type: "win", winnerId: "p2" } });
    const invalid = new GameSession(counterGame, players);
    expect(() => invalid.restore({ ...saved, currentPlayerId: "outsider" })).toThrow(TypeError);
    const atomic = new GameSession(counterGame, players);
    const malformed = { ...saved, players: [{ id: "p1", name: "Changed" }, { id: "p2", name: "Names" }], state: { count: "invalid" } } as unknown as typeof saved;
    expect(() => atomic.restore(malformed)).toThrow(TypeError);
    expect(atomic.snapshot()).toMatchObject({ status: "ready", players });
    const wrongGame = new GameSession({ ...counterGame, definition: { ...counterGame.definition, id: "another-game" } }, players);
    expect(() => wrongGame.restore(saved)).toThrow(TypeError);
  });

  it("notifies subscribers only after committed state changes", () => {
    const session = new GameSession(counterGame, players);
    let notifications = 0;
    const unsubscribe = session.subscribe(() => { notifications += 1; });
    session.start();
    session.applyAction("p1", increment);
    session.pause();
    session.resume();
    session.reset();
    expect(notifications).toBe(5);
    unsubscribe();
    session.start();
    expect(notifications).toBe(5);
  });

  it("supports pause, resume and reset", () => {
    const session = new GameSession(counterGame, players);
    session.start();
    expect(session.pause()).toBe(true);
    expect(session.applyAction("p1", increment)).toEqual({ ok: false, reason: "not-playing" });
    expect(session.resume()).toBe(true);
    session.applyAction("p1", increment);
    expect(session.reset().status).toBe("ready");
    expect(session.snapshot().turnNumber).toBe(0);
  });

  it("validates the player count and winner identity", () => {
    expect(() => new GameSession(counterGame, [players[0]!])).toThrow(RangeError);
    const invalidWinner: GameModule<CounterState, CounterAction> = {
      ...counterGame,
      engine: { ...counterGame.engine, getResult: () => ({ type: "win", winnerId: "p3" }) },
    };
    expect(() => new GameSession(invalidWinner, players).start()).toThrow(TypeError);
  });
});
