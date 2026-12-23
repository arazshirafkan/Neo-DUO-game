import { describe, expect, it } from "vitest";
import { GameSession } from "../../../platform/session/game-session";
import { memoryFlashEngine, memoryFlashModule } from "./engine";

const players = [{ id: "p1", name: "One" }, { id: "p2", name: "Two" }];
const complete = (length: number, correct: boolean) => ({ type: "complete-sequence" as const, length, correct });

describe("Memory Flash engine", () => {
  it("requires a sequence length that increases with each round", () => {
    const state = memoryFlashEngine.createInitialState(players);
    expect(memoryFlashEngine.isActionLegal(state, "p1", complete(3, true))).toBe(true);
    expect(memoryFlashEngine.isActionLegal(state, "p1", complete(4, true))).toBe(false);
    const next = memoryFlashEngine.applyAction(state, "p1", complete(3, true));
    expect(memoryFlashEngine.isActionLegal(next, "p1", complete(4, true))).toBe(true);
  });

  it("scores completed sequences and tracks the best level immutably", () => {
    const initial = memoryFlashEngine.createInitialState(players);
    const first = memoryFlashEngine.applyAction(initial, "p1", complete(3, true));
    const second = memoryFlashEngine.applyAction(first, "p1", complete(4, false));
    const third = memoryFlashEngine.applyAction(second, "p1", complete(5, true));
    expect(initial.scores["p1"]).toBe(0);
    expect(first.scores["p1"]).toBe(3);
    expect(second.scores["p1"]).toBe(3);
    expect(third.scores["p1"]).toBe(8);
    expect(third.bestLevel["p1"]).toBe(5);
  });

  it("rejects malformed sequence lengths and exhausted players", () => {
    let state = memoryFlashEngine.createInitialState(players);
    expect(memoryFlashEngine.isActionLegal(state, "p1", complete(2, true))).toBe(false);
    for (const length of [3, 4, 5]) state = memoryFlashEngine.applyAction(state, "p1", complete(length, true));
    expect(memoryFlashEngine.getLegalActions(state, "p1")).toEqual([]);
    expect(memoryFlashEngine.validateState?.({ ...state, scores: { p1: 13, p2: 0 } })).toBe(false);
  });

  it("determines a result after both players complete three rounds", () => {
    let state = memoryFlashEngine.createInitialState(players);
    for (const length of [3, 4, 5]) {
      state = memoryFlashEngine.applyAction(state, "p1", complete(length, true));
      state = memoryFlashEngine.applyAction(state, "p2", complete(length, false));
    }
    expect(memoryFlashEngine.getResult(state)).toEqual({ type: "win", winnerId: "p1", reason: "highest-memory-score" });
  });

  it("uses shared GameSession turn ownership", () => {
    const session = new GameSession(memoryFlashModule, players);
    session.start();
    expect(session.applyAction("p2", complete(3, true))).toEqual({ ok: false, reason: "not-active-player" });
    expect(session.applyAction("p1", complete(3, true)).ok).toBe(true);
  });
});
