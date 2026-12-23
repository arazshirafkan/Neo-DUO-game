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

  it("supports bonus turns and setting a known player", () => {
    const turns = new TurnManager(["p1", "p2", "p3"]);
    turns.advanceTo("p1");
    expect(turns.currentPlayerId).toBe("p1");
    expect(turns.turnNumber).toBe(2);
    turns.setCurrentPlayer("p3");
    expect(turns.currentPlayerId).toBe("p3");
    turns.reset();
    expect(turns.currentPlayerId).toBe("p1");
    expect(turns.turnNumber).toBe(1);
    expect(() => turns.setCurrentPlayer("missing")).toThrow(RangeError);
    expect(() => turns.advanceTo("missing")).toThrow(RangeError);
  });

  it("restores a validated player and turn number", () => {
    const turns = new TurnManager(["p1", "p2"]);
    turns.restore("p2", 7);
    expect(turns.currentPlayerId).toBe("p2");
    expect(turns.turnNumber).toBe(7);
    expect(() => turns.restore("missing", 3)).toThrow(RangeError);
    expect(() => turns.restore("p1", 0)).toThrow(RangeError);
  });

  it("rejects empty or duplicate player ids", () => {
    expect(() => new TurnManager([])).toThrow(RangeError);
    expect(() => new TurnManager(["p1", "p1"])).toThrow(TypeError);
  });
});
