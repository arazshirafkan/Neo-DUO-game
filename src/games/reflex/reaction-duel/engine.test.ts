import { describe, expect, it } from "vitest";
import { GameSession } from "../../../platform/session/game-session";
import { reactionDuelEngine, reactionDuelModule, scoreReaction } from "./engine";

const players = [{ id: "p1", name: "One" }, { id: "p2", name: "Two" }];
const record = (milliseconds: number, falseStart = false) => ({
  type: "record-reaction" as const, milliseconds, falseStart,
});

describe("Reaction Duel engine", () => {
  it("creates a valid two-player state", () => {
    const state = reactionDuelEngine.createInitialState(players);
    expect(reactionDuelEngine.validateState?.(state)).toBe(true);
    expect(state.attempts["p1"]).toBe(0);
    expect(state.attempts["p2"]).toBe(0);
  });

  it("scores reaction times using deterministic thresholds", () => {
    expect(scoreReaction(120)).toBe(5);
    expect(scoreReaction(0)).toBe(0);
    expect(scoreReaction(60_001)).toBe(0);
    expect(scoreReaction(175)).toBe(4);
    expect(scoreReaction(220)).toBe(3);
    expect(scoreReaction(300)).toBe(2);
    expect(scoreReaction(500)).toBe(1);
    expect(scoreReaction(Number.NaN)).toBe(0);
  });

  it("records attempts, best time, score and false starts without mutation", () => {
    const initial = reactionDuelEngine.createInitialState(players);
    const next = reactionDuelEngine.applyAction(initial, "p1", record(180));
    const afterFalseStart = reactionDuelEngine.applyAction(next, "p2", record(0, true));
    expect(initial.attempts["p1"]).toBe(0);
    expect(next.scores["p1"]).toBe(4);
    expect(afterFalseStart.falseStarts["p2"]).toBe(1);
    expect(afterFalseStart.scores["p2"]).toBe(0);
    expect(afterFalseStart.bestTimes["p1"]).toBe(180);
  });

  it("rejects illegal and exhausted attempts", () => {
    const initial = reactionDuelEngine.createInitialState(players);
    expect(reactionDuelEngine.isActionLegal(initial, "p1", record(-1))).toBe(false);
    expect(reactionDuelEngine.isActionLegal(initial, "p1", record(0))).toBe(false);
    expect(reactionDuelEngine.isActionLegal(initial, "p1", record(60_001))).toBe(false);
    expect(reactionDuelEngine.isActionLegal(initial, "p1", record(0, true))).toBe(true);
    expect(reactionDuelEngine.isActionLegal(initial, "missing", record(100))).toBe(false);
    let state = initial;
    for (let attempt = 0; attempt < 5; attempt += 1) state = reactionDuelEngine.applyAction(state, "p1", record(140));
    expect(reactionDuelEngine.getLegalActions(state, "p1")).toEqual([]);
    expect(reactionDuelEngine.isActionLegal(state, "p1", record(140))).toBe(false);
    expect(reactionDuelEngine.validateState?.({ ...state, falseStarts: { p1: 6, p2: 0 } })).toBe(false);
  });

  it("declares a winner or draw only after both players finish all attempts", () => {
    let state = reactionDuelEngine.createInitialState(players);
    expect(reactionDuelEngine.getResult(state)).toBeNull();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      state = reactionDuelEngine.applyAction(state, "p1", record(140));
      state = reactionDuelEngine.applyAction(state, "p2", record(220));
    }
    expect(reactionDuelEngine.getResult(state)).toEqual({
      type: "win", winnerId: "p1", reason: "higher-reaction-score",
    });
    let tied = reactionDuelEngine.createInitialState(players);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      tied = reactionDuelEngine.applyAction(tied, "p1", record(180));
      tied = reactionDuelEngine.applyAction(tied, "p2", record(180));
    }
    expect(reactionDuelEngine.getResult(tied)).toEqual({ type: "draw", reason: "equal-score" });
  });

  it("runs through the shared session controller without bypassing turn ownership", () => {
    const session = new GameSession(reactionDuelModule, players);
    session.start();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect(session.applyAction("p1", record(140)).ok).toBe(true);
      expect(session.applyAction("p2", record(220)).ok).toBe(true);
    }
    expect(session.snapshot()).toMatchObject({
      status: "finished",
      result: { type: "win", winnerId: "p1" },
      state: { attempts: { p1: 5, p2: 5 } },
    });
  });
});
