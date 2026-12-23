import { describe, expect, it } from "vitest";
import { GameSession } from "../../../platform/session/game-session";
import { colorRushEngine, colorRushModule, scoreColorAnswer } from "./engine";

const players = [{ id: "p1", name: "One" }, { id: "p2", name: "Two" }];
const answer = (correct: boolean, responseMs: number) => ({ type: "answer" as const, correct, responseMs });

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

  it("records score, correct answers, best time and total time immutably", () => {
    const initial = colorRushEngine.createInitialState(players);
    const first = colorRushEngine.applyAction(initial, "p1", answer(true, 700));
    const second = colorRushEngine.applyAction(first, "p1", answer(false, 1200));
    const third = colorRushEngine.applyAction(second, "p1", answer(true, 400));
    expect(initial.scores["p1"]).toBe(0);
    expect(first.scores["p1"]).toBe(4);
    expect(second.scores["p1"]).toBe(4);
    expect(third.scores["p1"]).toBe(9);
    expect(third.correctAnswers["p1"]).toBe(2);
    expect(third.bestTimes["p1"]).toBe(400);
    expect(third.totalTimes["p1"]).toBe(2300);
  });

  it("rejects malformed, fractional, negative and out-of-range actions", () => {
    const state = colorRushEngine.createInitialState(players);
    expect(colorRushEngine.isActionLegal(state, "p1", answer(true, 0))).toBe(false);
    expect(colorRushEngine.isActionLegal(state, "p1", answer(true, 5001))).toBe(false);
    expect(colorRushEngine.isActionLegal(state, "p1", answer(true, 10.5))).toBe(false);
    expect(colorRushEngine.isActionLegal(state, "missing", answer(true, 100))).toBe(false);
    expect(colorRushEngine.validateState?.({ ...state, scores: { p1: 26, p2: 0 } })).toBe(false);
  });

  it("ends after five rounds each and selects the higher score", () => {
    let state = colorRushEngine.createInitialState(players);
    for (let round = 0; round < 5; round += 1) {
      state = colorRushEngine.applyAction(state, "p1", answer(true, 400));
      state = colorRushEngine.applyAction(state, "p2", answer(false, 700));
    }
    expect(colorRushEngine.getResult(state)).toEqual({ type: "win", winnerId: "p1", reason: "highest-color-rush-score" });
  });

  it("uses shared GameSession for player turn ownership", () => {
    const session = new GameSession(colorRushModule, players);
    session.start();
    expect(session.applyAction("p2", answer(true, 500))).toEqual({ ok: false, reason: "not-active-player" });
    expect(session.applyAction("p1", answer(true, 500)).ok).toBe(true);
    expect(session.snapshot().currentPlayerId).toBe("p2");
  });
});
