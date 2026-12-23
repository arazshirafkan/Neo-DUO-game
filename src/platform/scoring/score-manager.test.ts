import { describe, expect, it } from "vitest";
import { ScoreManager } from "./score-manager";

describe("ScoreManager", () => {
  it("tracks scores and ranks players with stable tie ordering", () => {
    const scores = new ScoreManager(["p1", "p2", "p3"]);
    scores.addPoints("p2", 5);
    scores.addPoints("p1", 5);
    scores.addPoints("p3", -2);
    expect(scores.leaderboard()).toEqual([
      { playerId: "p1", score: 5, rank: 1 },
      { playerId: "p2", score: 5, rank: 2 },
      { playerId: "p3", score: -2, rank: 3 },
    ]);
  });

  it("supports setting and resetting scores", () => {
    const scores = new ScoreManager(["p1", "p2"]);
    scores.setScore("p1", 12);
    expect(scores.get("p1")).toBe(12);
    scores.reset();
    expect(scores.get("p1")).toBe(0);
  });

  it("rejects unknown players and non-finite scores", () => {
    const scores = new ScoreManager(["p1"]);
    expect(() => scores.addPoints("missing", 1)).toThrow(RangeError);
    expect(() => scores.addPoints("p1", Number.NaN)).toThrow(TypeError);
    expect(() => scores.setScore("p1", Number.POSITIVE_INFINITY)).toThrow(TypeError);
  });

  it("rejects totals that overflow and preserves the previous score", () => {
    const scores = new ScoreManager(["p1"]);
    scores.setScore("p1", Number.MAX_VALUE);
    expect(() => scores.addPoints("p1", Number.MAX_VALUE)).toThrow(RangeError);
    expect(scores.get("p1")).toBe(Number.MAX_VALUE);
  });
});
