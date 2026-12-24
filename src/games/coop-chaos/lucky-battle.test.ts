import { describe, expect, it } from "vitest";
import {
  LUCKY_EVENTS,
  continueLuckyHandoff,
  createLuckyBattle,
  getLuckyEvent,
  getLuckyLegalActions,
  getLuckyWinner,
  nextLuckyRound,
  startLuckyBattle,
  submitLuckyAction,
} from "./lucky-battle";

describe("Lucky Battle deterministic local rules", () => {
  it("validates seeds and round limits", () => {
    expect(() => createLuckyBattle(-1)).toThrow(RangeError);
    expect(() => createLuckyBattle(0x1_0000_0000)).toThrow(RangeError);
    expect(() => createLuckyBattle(1, 0)).toThrow(RangeError);
    expect(() => createLuckyBattle(1, 11)).toThrow(RangeError);
  });

  it("uses a replayable event draw and publishes non-zero event weights", () => {
    const first = getLuckyEvent(startLuckyBattle(createLuckyBattle(12345)));
    const second = getLuckyEvent(startLuckyBattle(createLuckyBattle(12345)));
    expect(first?.id).toBe(second?.id);
    expect(LUCKY_EVENTS.every((event) => event.weight > 0)).toBe(true);
    expect(LUCKY_EVENTS.reduce((sum, event) => sum + event.weight, 0)).toBe(13);
  });

  it("keeps weighted event frequencies within a deterministic sanity band", () => {
    const samples = 13_000;
    const counts = new Map<string, number>();
    for (let seed = 0; seed < samples; seed += 1) {
      const event = getLuckyEvent(startLuckyBattle(createLuckyBattle(seed)));
      expect(event).not.toBeNull();
      counts.set(event!.id, (counts.get(event!.id) ?? 0) + 1);
    }
    for (const event of LUCKY_EVENTS) {
      const observed = (counts.get(event.id) ?? 0) / samples;
      const expected = event.weight / 13;
      expect(Math.abs(observed - expected)).toBeLessThan(0.025);
    }
  });

  it("keeps player one's action hidden through the handoff", () => {
    const started = startLuckyBattle(createLuckyBattle(42));
    const first = submitLuckyAction(started, "player-1", "boost");
    expect(first.phase).toBe("handoff");
    expect(first.choices).toEqual({ "player-1": "boost" });
    expect(submitLuckyAction(first, "player-1", "brace")).toBe(first);
    const secondTurn = continueLuckyHandoff(first);
    expect(secondTurn.phase).toBe("player-2-selecting");
    expect(submitLuckyAction(secondTurn, "player-1", "brace")).toBe(secondTurn);
  });

  it("rejects actions that the current energy cannot afford", () => {
    const state = { ...startLuckyBattle(createLuckyBattle(7)), energy: { "player-1": 1, "player-2": 0 } };
    expect(getLuckyLegalActions(0)).toEqual(["brace"]);
    expect(submitLuckyAction(state, "player-1", "boost")).toBe(state);
    const handoff = submitLuckyAction(state, "player-1", "brace");
    const playerTwo = continueLuckyHandoff(handoff);
    expect(submitLuckyAction(playerTwo, "player-2", "adapt")).toBe(playerTwo);
  });

  it("resolves five rounds, caps energy, records history and finishes deterministically", () => {
    let state = startLuckyBattle(createLuckyBattle(99, 5));
    for (let round = 1; round <= 5; round += 1) {
      expect(state.round).toBe(round);
      state = submitLuckyAction(state, "player-1", "brace");
      state = continueLuckyHandoff(state);
      state = submitLuckyAction(state, "player-2", "adapt");
      expect(state.phase).toBe("revealed");
      expect(state.history).toHaveLength(round);
      expect(state.energy["player-1"]).toBe(5);
      expect(state.energy["player-2"]).toBe(5 - round);
      if (round < 5) state = nextLuckyRound(state);
    }
    expect(getLuckyWinner(state)).toBeNull();
    state = nextLuckyRound(state);
    expect(state.phase).toBe("complete");
    expect(state.history).toHaveLength(5);
    expect(getLuckyWinner(state)).not.toBeNull();
    expect(nextLuckyRound(state)).toBe(state);
  });
});
