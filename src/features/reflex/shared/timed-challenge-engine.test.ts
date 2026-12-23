import { describe, expect, it } from "vitest";
import { GameSession } from "../../../platform/session/game-session";
import { patternRaceModule, quickMathDuelModule, scoreTimedAnswer, timedChallengeEngine } from "./timed-challenge-engine";

const players = [{ id: "p1", name: "One" }, { id: "p2", name: "Two" }];
const answer = (correct: boolean, responseMs: number) => ({ type: "answer" as const, correct, responseMs });

describe("shared timed challenge engine", () => {
  it("scores correct answers by response speed and zeroes incorrect answers", () => {
    expect(scoreTimedAnswer(true, 400)).toBe(5);
    expect(scoreTimedAnswer(true, 800)).toBe(4);
    expect(scoreTimedAnswer(true, 1200)).toBe(3);
    expect(scoreTimedAnswer(true, 2000)).toBe(2);
    expect(scoreTimedAnswer(true, 4000)).toBe(1);
    expect(scoreTimedAnswer(false, 400)).toBe(0);
    expect(scoreTimedAnswer(true, 0)).toBe(0);
    expect(scoreTimedAnswer(true, 5001)).toBe(0);
  });

  it("validates state and rejects invalid response times", () => {
    const state = timedChallengeEngine.createInitialState(players);
    expect(timedChallengeEngine.validateState?.(state)).toBe(true);
    expect(timedChallengeEngine.isActionLegal(state, "p1", answer(true, 0))).toBe(false);
    expect(timedChallengeEngine.isActionLegal(state, "p1", answer(true, 5001))).toBe(false);
    expect(timedChallengeEngine.validateState?.({ ...state, scores: { p1: 26, p2: 0 } })).toBe(false);
  });

  it("records correct answers, best time and totals immutably", () => {
    const state = timedChallengeEngine.createInitialState(players);
    const first = timedChallengeEngine.applyAction(state, "p1", answer(true, 700));
    const second = timedChallengeEngine.applyAction(first, "p1", answer(false, 900));
    const third = timedChallengeEngine.applyAction(second, "p1", answer(true, 400));
    expect(state.scores["p1"]).toBe(0);
    expect(third.scores["p1"]).toBe(9);
    expect(third.correctAnswers["p1"]).toBe(2);
    expect(third.bestTimes["p1"]).toBe(400);
    expect(third.totalTimes["p1"]).toBe(2000);
  });

  it("exposes two independently named game modules", () => {
    expect(quickMathDuelModule.definition.id).toBe("quick-math-duel");
    expect(patternRaceModule.definition.id).toBe("pattern-race");
    expect(quickMathDuelModule.engine).toBe(patternRaceModule.engine);
  });

  it("uses GameSession for alternating local players and a final result", () => {
    const session = new GameSession(quickMathDuelModule, players);
    session.start();
    expect(session.applyAction("p2", answer(true, 400))).toEqual({ ok: false, reason: "not-active-player" });
    for (let round = 0; round < 5; round += 1) {
      expect(session.applyAction("p1", answer(true, 400)).ok).toBe(true);
      expect(session.applyAction("p2", answer(false, 400)).ok).toBe(true);
    }
    expect(session.snapshot()).toMatchObject({ status: "finished", result: { type: "win", winnerId: "p1" } });
  });
});
