import { describe, expect, it, vi } from "vitest";
import { GameSession } from "../../../platform/session/game-session";
import { createMathChallenge, createPatternChallenge, type TimedChallenge } from "./challenge-generators";
import { createTimedChallengeModule, scoreTimedAnswer, type TimedChallengeAction, type TimedChallengeState } from "./timed-challenge-engine";

const players = [
  { id: "p1", name: "Player 1" },
  { id: "p2", name: "Player 2" },
] as const;

const challengeA: TimedChallenge = {
  prompt: "2 + 2 = ?",
  options: [
    { id: "4", label: "4" },
    { id: "3", label: "3" },
    { id: "5", label: "5" },
    { id: "6", label: "6" },
  ],
  answerId: "4",
};

const challengeB: TimedChallenge = {
  prompt: "3 × 3 = ?",
  options: [
    { id: "9", label: "9" },
    { id: "6", label: "6" },
    { id: "12", label: "12" },
    { id: "8", label: "8" },
  ],
  answerId: "9",
};

function createTestModule(factory: () => TimedChallenge = () => challengeA) {
  return createTimedChallengeModule(
    "quick-math-duel",
    "quickMathDuel",
    "quickMathDuelSubtitle",
    ["math", "test"],
    factory,
  );
}

function createSession(factory: () => TimedChallenge = () => challengeA) {
  return new GameSession<TimedChallengeState, TimedChallengeAction>(createTestModule(factory), players);
}

describe("timed challenge generators", () => {
  it("creates four unique math choices containing the correct answer", () => {
    const challenge = createMathChallenge(() => 0.5);
    expect(challenge.prompt).toMatch(/= \?$/);
    expect(challenge.options).toHaveLength(4);
    expect(new Set(challenge.options.map((option) => option.id)).size).toBe(4);
    expect(challenge.options.some((option) => option.id === challenge.answerId)).toBe(true);
  });

  it("creates a pattern with four unique symbol choices and a valid answer", () => {
    const challenge = createPatternChallenge(() => 0.5);
    expect(challenge.prompt).toContain("?");
    expect(challenge.options).toHaveLength(4);
    expect(new Set(challenge.options.map((option) => option.id)).size).toBe(4);
    expect(challenge.options.some((option) => option.id === challenge.answerId)).toBe(true);
  });

  it("rejects an invalid random source", () => {
    expect(() => createMathChallenge(() => 1)).toThrow(RangeError);
    expect(() => createPatternChallenge(() => Number.NaN)).toThrow(RangeError);
  });
});

describe("timed challenge engine", () => {
  it("scores only correct answers and respects response-time bands", () => {
    expect(scoreTimedAnswer(false, 100)).toBe(0);
    expect(scoreTimedAnswer(true, 500)).toBe(5);
    expect(scoreTimedAnswer(true, 1_000)).toBe(4);
    expect(scoreTimedAnswer(true, 1_500)).toBe(3);
    expect(scoreTimedAnswer(true, 2_500)).toBe(2);
    expect(scoreTimedAnswer(true, 5_000)).toBe(1);
    expect(scoreTimedAnswer(true, 5_001)).toBe(0);
  });

  it("keeps one identical challenge for both players in each paired round", () => {
    const factory = vi.fn()
      .mockReturnValueOnce(challengeA)
      .mockReturnValueOnce(challengeB);
    const session = createSession(factory);
    session.start();

    const firstChallenge = session.snapshot().state!.challenge;
    expect(firstChallenge).toEqual(challengeA);
    expect(session.applyAction("p1", { type: "answer", optionId: "4", responseMs: 500 }).ok).toBe(true);
    expect(session.snapshot().state!.challenge).toEqual(challengeA);
    expect(session.applyAction("p2", { type: "answer", optionId: "4", responseMs: 700 }).ok).toBe(true);
    expect(session.snapshot().state!.challenge).toEqual(challengeB);
    expect(factory).toHaveBeenCalledTimes(2);
  });

  it("validates option ids and calculates correctness inside the engine", () => {
    const session = createSession();
    session.start();
    expect(session.applyAction("p1", { type: "answer", optionId: "unknown", responseMs: 100 }).ok).toBe(false);
    expect(session.applyAction("p1", { type: "answer", optionId: "3", responseMs: 500 }).ok).toBe(true);
    expect(session.snapshot().state!.scores["p1"]).toBe(0);
    expect(session.snapshot().state!.correctAnswers["p1"]).toBe(0);
  });

  it("records timeouts as incorrect answers", () => {
    const session = createSession();
    session.start();
    expect(session.applyAction("p1", { type: "answer", optionId: null, responseMs: 5_000 }).ok).toBe(true);
    expect(session.snapshot().state!.scores["p1"]).toBe(0);
    expect(session.snapshot().state!.rounds["p1"]).toBe(1);
  });

  it("exposes only options belonging to the current challenge", () => {
    const session = createSession();
    session.start();
    const actions = session.getLegalActions("p1");
    expect(actions).toHaveLength(5);
    expect(actions.map((action) => action.optionId)).toEqual(expect.arrayContaining(["4", "3", "5", "6", null]));
  });

  it("finishes after five paired rounds and reports the higher score", () => {
    const session = createSession();
    session.start();
    for (let round = 0; round < 5; round += 1) {
      const answerId = session.snapshot().state!.challenge.answerId;
      expect(session.applyAction("p1", { type: "answer", optionId: answerId, responseMs: 400 }).ok).toBe(true);
      expect(session.applyAction("p2", { type: "answer", optionId: "wrong", responseMs: 400 }).ok).toBe(false);
      const secondAnswer = session.snapshot().state!.challenge.answerId;
      expect(session.applyAction("p2", { type: "answer", optionId: secondAnswer, responseMs: 4_500 }).ok).toBe(true);
    }
    expect(session.snapshot().status).toBe("finished");
    expect(session.snapshot().result).toEqual({ type: "win", winnerId: "p1", reason: "highest-timed-challenge-score" });
  });

  it("rejects malformed challenge state", () => {
    const session = createSession();
    session.start();
    const state = session.snapshot().state!;
    expect(createTestModule().engine.validateState?.({ ...state, challenge: { ...challengeA, answerId: "missing" } })).toBe(false);
  });
});
