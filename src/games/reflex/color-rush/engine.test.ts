import { describe, expect, it, vi } from "vitest";
import { GameSession } from "../../../platform/session/game-session";
import { colorRushEngine, colorRushModule, createColorRushEngine, scoreColorAnswer, type ColorRushAction, type ColorRushChallenge } from "./engine";

const players = [{ id: "p1", name: "One" }, { id: "p2", name: "Two" }];
const challengeA: ColorRushChallenge = { target: "red", options: ["red", "blue", "green", "yellow"] };
const challengeB: ColorRushChallenge = { target: "purple", options: ["purple", "orange", "blue", "green"] };
const answer = (colorId: ColorRushAction["colorId"], responseMs: number): ColorRushAction => ({
  type: "answer",
  colorId,
  responseMs,
});

describe("Color Rush engine", () => {
  it("scores correct answers by reaction speed and rejects invalid timing", () => {
    expect(scoreColorAnswer(true, 400)).toBe(5);
    expect(scoreColorAnswer(true, 800)).toBe(4);
    expect(scoreColorAnswer(true, 1200)).toBe(3);
    expect(scoreColorAnswer(true, 2000)).toBe(2);
    expect(scoreColorAnswer(true, 4000)).toBe(1);
    expect(scoreColorAnswer(false, 100)).toBe(0);
    expect(scoreColorAnswer(true, 0)).toBe(0);
    expect(scoreColorAnswer(true, 5001)).toBe(0);
  });

  it("creates a valid challenge with four unique options containing the target", () => {
    const state = colorRushEngine.createInitialState(players);
    expect(state.challenge.options).toHaveLength(4);
    expect(new Set(state.challenge.options).size).toBe(4);
    expect(state.challenge.options).toContain(state.challenge.target);
  });

  it("records score and timing from the engine-owned target, not a UI-supplied correctness flag", () => {
    const engine = createColorRushEngine(() => challengeA);
    const initial = engine.createInitialState(players);
    const first = engine.applyAction(initial, "p1", answer("red", 700));
    const firstPair = engine.applyAction(first, "p2", answer("blue", 700));
    const second = engine.applyAction(firstPair, "p1", answer("blue", 1200));
    const secondPair = engine.applyAction(second, "p2", answer("blue", 700));
    const third = engine.applyAction(secondPair, "p1", answer("red", 400));
    expect(initial.scores["p1"]).toBe(0);
    expect(first.scores["p1"]).toBe(4);
    expect(second.scores["p1"]).toBe(4);
    expect(third.scores["p1"]).toBe(9);
    expect(third.correctAnswers["p1"]).toBe(2);
    expect(third.bestTimes["p1"]).toBe(400);
    expect(third.totalTimes["p1"]).toBe(2300);
  });

  it("keeps the same target and options for both players in a paired round", () => {
    const factory = vi.fn().mockReturnValueOnce(challengeA).mockReturnValueOnce(challengeB);
    const engine = createColorRushEngine(factory);
    let state = engine.createInitialState(players);
    expect(state.challenge).toEqual(challengeA);
    state = engine.applyAction(state, "p1", answer("red", 500));
    expect(state.challenge).toEqual(challengeA);
    state = engine.applyAction(state, "p2", answer("red", 600));
    expect(state.challenge).toEqual(challengeB);
    expect(factory).toHaveBeenCalledTimes(2);
  });

  it("rejects unknown colors, invalid timing and malformed state", () => {
    const state = createColorRushEngine(() => challengeA).createInitialState(players);
    expect(colorRushEngine.isActionLegal(state, "p1", answer("orange", 100))).toBe(false);
    expect(colorRushEngine.isActionLegal(state, "p1", answer("red", 0))).toBe(false);
    expect(colorRushEngine.isActionLegal(state, "p1", answer("red", 5001))).toBe(false);
    expect(colorRushEngine.isActionLegal(state, "p1", answer("red", 10.5))).toBe(false);
    expect(colorRushEngine.isActionLegal(state, "missing", answer("red", 100))).toBe(false);
    expect(colorRushEngine.validateState?.({ ...state, challenge: { ...challengeA, target: "orange" } })).toBe(false);
    expect(colorRushEngine.validateState?.({ ...state, scores: { p1: 26, p2: 0 } })).toBe(false);
  });

  it("records timeout as an incorrect answer and exposes legal color choices", () => {
    const state = createColorRushEngine(() => challengeA).createInitialState(players);
    const actions = colorRushEngine.getLegalActions(state, "p1");
    expect(actions.map((action) => action.colorId)).toEqual(expect.arrayContaining(["red", "blue", "green", "yellow", null]));
    const timedOut = colorRushEngine.applyAction(state, "p1", answer(null, 5_000));
    expect(timedOut.scores["p1"]).toBe(0);
    expect(timedOut.rounds["p1"]).toBe(1);
  });

  it("ends after five paired rounds and selects the higher score", () => {
    const engine = createColorRushEngine(() => challengeA);
    let state = engine.createInitialState(players);
    for (let round = 0; round < 5; round += 1) {
      state = engine.applyAction(state, "p1", answer("red", 400));
      state = engine.applyAction(state, "p2", answer("blue", 700));
    }
    expect(engine.getResult(state)).toEqual({ type: "win", winnerId: "p1", reason: "highest-color-rush-score" });
  });

  it("uses shared GameSession for player turn ownership", () => {
    const session = new GameSession(colorRushModule, players);
    session.start();
    const target = session.snapshot().state!.challenge.target;
    expect(session.applyAction("p2", answer(target, 500))).toEqual({ ok: false, reason: "not-active-player" });
    expect(session.applyAction("p1", answer(target, 500)).ok).toBe(true);
    expect(session.snapshot().currentPlayerId).toBe("p2");
  });
});
