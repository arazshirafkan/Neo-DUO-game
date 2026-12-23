import { describe, expect, it } from "vitest";
import { TurnManager } from "./turn-manager";

describe("TurnManager", () => {
  it("cycles through players and counts turns", () => {
    const turns = new TurnManager(["p1", "p2"]);
    expect(turns.currentPlayerId).toBe("p1");
    expect(turns.turnNumber).toBe(1);
    expect(turns.advance()).toBe("p2");
    expect(turns.turnNumber).toBe(2);
    expect(turns.advance()).toBe("p1");
    expect(turns.turnNumber).toBe(3);
  });

  it("supports setting a known player and resetting", () => {
    const turns = new TurnManager(["p1", "p2", "p3"]);
    turns.setCurrentPlayer("p3");
    expect(turns.currentPlayerId).toBe("p3");
    turns.reset();
    expect(turns.currentPlayerId).toBe("p1");
    expect(turns.turnNumber).toBe(1);
    expect(() => turns.setCurrentPlayer("missing")).toThrow(RangeError);
  });

  it("rejects empty or duplicate player ids", () => {
    expect(() => new TurnManager([])).toThrow(RangeError);
    expect(() => new TurnManager(["p1", "p1"])).toThrow(TypeError);
  });
});
