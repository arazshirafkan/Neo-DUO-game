import { describe, expect, it } from "vitest";
import { GameSession } from "../../../platform/session/game-session";
import { speedClickEngine, speedClickModule } from "./engine";

const players = [{ id: "p1", name: "One" }, { id: "p2", name: "Two" }];
const record = (clicks: number) => ({ type: "record-round" as const, clicks });

describe("Speed Click engine", () => {
  it("creates a valid three-round state for two players", () => {
    const state = speedClickEngine.createInitialState(players);
    expect(speedClickEngine.validateState?.(state)).toBe(true);
    expect(state.rounds).toEqual({ p1: 0, p2: 0 });
  });

  it("records round clicks, totals and personal best without mutating input", () => {
    const initial = speedClickEngine.createInitialState(players);
    const first = speedClickEngine.applyAction(initial, "p1", record(72));
    const second = speedClickEngine.applyAction(first, "p1", record(95));
    expect(initial.totalClicks["p1"]).toBe(0);
    expect(first.totalClicks["p1"]).toBe(72);
    expect(second.totalClicks["p1"]).toBe(167);
    expect(second.bestRound["p1"]).toBe(95);
    expect(second.rounds["p1"]).toBe(2);
  });

  it("rejects fractional, negative, oversized and exhausted actions", () => {
    const state = speedClickEngine.createInitialState(players);
    expect(speedClickEngine.isActionLegal(state, "p1", record(-1))).toBe(false);
    expect(speedClickEngine.isActionLegal(state, "p1", record(1.5))).toBe(false);
    expect(speedClickEngine.isActionLegal(state, "p1", record(1001))).toBe(false);
    expect(speedClickEngine.isActionLegal(state, "missing", record(1))).toBe(false);
    let exhausted = state;
    for (let round = 0; round < 3; round += 1) exhausted = speedClickEngine.applyAction(exhausted, "p1", record(1));
    expect(speedClickEngine.getLegalActions(exhausted, "p1")).toEqual([]);
    expect(speedClickEngine.validateState?.({ ...state, totalClicks: { p1: 3001, p2: 0 } })).toBe(false);
  });

  it("determines a winner or draw only after every round is recorded", () => {
    let state = speedClickEngine.createInitialState(players);
    expect(speedClickEngine.getResult(state)).toBeNull();
    for (let round = 0; round < 3; round += 1) {
      state = speedClickEngine.applyAction(state, "p1", record(80));
      state = speedClickEngine.applyAction(state, "p2", record(50));
    }
    expect(speedClickEngine.getResult(state)).toEqual({ type: "win", winnerId: "p1", reason: "most-clicks" });
    let tied = speedClickEngine.createInitialState(players);
    for (let round = 0; round < 3; round += 1) {
      tied = speedClickEngine.applyAction(tied, "p1", record(50));
      tied = speedClickEngine.applyAction(tied, "p2", record(50));
    }
    expect(speedClickEngine.getResult(tied)).toEqual({ type: "draw", reason: "equal-click-count" });
  });

  it("uses the shared session for turn ownership", () => {
    const session = new GameSession(speedClickModule, players);
    session.start();
    expect(session.applyAction("p2", record(10))).toEqual({ ok: false, reason: "not-active-player" });
    for (let round = 0; round < 3; round += 1) {
      expect(session.applyAction("p1", record(80)).ok).toBe(true);
      expect(session.applyAction("p2", record(60)).ok).toBe(true);
    }
    expect(session.snapshot()).toMatchObject({
      status: "finished",
      result: { type: "win", winnerId: "p1" },
      state: { rounds: { p1: 3, p2: 3 } },
    });
  });
});
