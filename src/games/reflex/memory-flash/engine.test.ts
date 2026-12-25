import { describe, expect, it } from "vitest";
import { GameSession } from "../../../platform/session/game-session";
import { createMemoryFlashEngine, createMemorySequence, memoryFlashModule, type MemoryFlashAction } from "./engine";

const players = [{ id: "p1", name: "One" }, { id: "p2", name: "Two" }];
const correctSequence = (length: number) => Array.from({ length }, () => "circle" as const);
const complete = (sequence: readonly ("circle" | "square" | "triangle" | "diamond")[]): MemoryFlashAction => ({
  type: "complete-sequence",
  sequence,
});

describe("Memory Flash engine", () => {
  it("generates a valid sequence and rejects invalid random sources", () => {
    expect(createMemorySequence(3, () => 0)).toEqual(["circle", "circle", "circle"]);
    expect(() => createMemorySequence(3, () => 1)).toThrow(RangeError);
  });

  it("keeps the same sequence for both players and increases its length after each paired round", () => {
    const engine = createMemoryFlashEngine(() => 0);
    let state = engine.createInitialState(players);
    expect(state.sequence).toHaveLength(3);
    state = engine.applyAction(state, "p1", complete(correctSequence(3)));
    expect(state.sequence).toHaveLength(3);
    state = engine.applyAction(state, "p2", complete(correctSequence(3)));
    expect(state.sequence).toHaveLength(4);
    state = engine.applyAction(state, "p1", complete(correctSequence(4)));
    expect(state.sequence).toHaveLength(4);
    state = engine.applyAction(state, "p2", complete(correctSequence(4)));
    expect(state.sequence).toHaveLength(5);
  });

  it("scores only the exact sequence and tracks the best level immutably", () => {
    const engine = createMemoryFlashEngine(() => 0);
    const initial = engine.createInitialState(players);
    const first = engine.applyAction(initial, "p1", complete(correctSequence(3)));
    const firstPair = engine.applyAction(first, "p2", complete(["square", "circle", "circle"]));
    const second = engine.applyAction(firstPair, "p1", complete(["square", "circle", "circle", "circle"]));
    const secondPair = engine.applyAction(second, "p2", complete(["square", "circle", "circle", "circle"]));
    const third = engine.applyAction(secondPair, "p1", complete(correctSequence(5)));
    expect(initial.scores["p1"]).toBe(0);
    expect(first.scores["p1"]).toBe(3);
    expect(second.scores["p1"]).toBe(3);
    expect(third.scores["p1"]).toBe(8);
    expect(third.bestLevel["p1"]).toBe(5);
  });

  it("rejects invalid symbols, empty input, and input longer than the current sequence", () => {
    const engine = createMemoryFlashEngine(() => 0);
    const state = engine.createInitialState(players);
    expect(engine.isActionLegal(state, "p1", complete([]))).toBe(false);
    expect(engine.isActionLegal(state, "p1", complete(["circle"]))).toBe(false);
    expect(engine.isActionLegal(state, "p1", complete(["circle", "circle", "circle", "circle"]))).toBe(false);
    expect(engine.isActionLegal(state, "p1", complete(["unknown"] as never))).toBe(false);
    expect(engine.isActionLegal(state, "missing", complete(["circle"]))).toBe(false);
    expect(engine.validateState?.({ ...state, sequence: ["circle"] })).toBe(false);
  });

  it("enumerates every possible complete sequence as a legal guess", () => {
    const engine = createMemoryFlashEngine(() => 0);
    const state = engine.createInitialState(players);
    const actions = engine.getLegalActions(state, "p1");
    expect(actions).toHaveLength(4 ** 3);
    expect(actions).toContainEqual(complete(correctSequence(3)));
  });

  it("determines a result after both players complete three rounds", () => {
    const engine = createMemoryFlashEngine(() => 0);
    let state = engine.createInitialState(players);
    for (const length of [3, 4, 5]) {
      state = engine.applyAction(state, "p1", complete(correctSequence(length)));
      state = engine.applyAction(state, "p2", complete(["square", ...correctSequence(length - 1)]));
    }
    expect(engine.getResult(state)).toEqual({ type: "win", winnerId: "p1", reason: "highest-memory-score" });
  });

  it("finishes the final paired round with a valid five-symbol state", () => {
    const session = new GameSession(memoryFlashModule, players);
    session.start();
    for (const length of [3, 4, 5]) {
      const firstSequence = session.snapshot().state!.sequence;
      expect(firstSequence).toHaveLength(length);
      expect(session.applyAction("p1", complete(firstSequence)).ok).toBe(true);
      const secondSequence = session.snapshot().state!.sequence;
      expect(secondSequence).toHaveLength(length);
      expect(session.applyAction("p2", complete(secondSequence)).ok).toBe(true);
    }
    const finished = session.snapshot();
    expect(finished.status).toBe("finished");
    expect(finished.state?.challengeIndex).toBe(3);
    expect(finished.state?.sequence).toHaveLength(5);
    expect(finished.result).toEqual({ type: "draw", reason: "equal-memory-score" });
  });

  it("uses shared GameSession turn ownership", () => {
    const session = new GameSession(memoryFlashModule, players);
    session.start();
    const sequence = session.snapshot().state!.sequence;
    expect(session.applyAction("p2", complete(sequence))).toEqual({ ok: false, reason: "not-active-player" });
    expect(session.applyAction("p1", complete(sequence)).ok).toBe(true);
  });
});
