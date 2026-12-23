import { describe, expect, it } from "vitest";
import type { Player } from "../../../platform/games/game-types";
import {
  LUDO_FINISH_PROGRESS,
  LUDO_SAFE_TRACK_INDICES,
  createLudoModule,
  type LudoState,
} from "./engine";

const players: readonly Player[] = [
  { id: "red", name: "Red" },
  { id: "yellow", name: "Yellow" },
];

function engineWithDie(die: number) {
  return createLudoModule(() => die).engine;
}

function movingState(
  tokens: Readonly<Record<string, readonly number[]>>,
  die: number,
): LudoState {
  return {
    playerIds: ["red", "yellow"],
    tokens,
    phase: "moving",
    diceValue: die,
    lastDice: die,
    turnEnded: false,
    consecutiveSixes: die === 6 ? 1 : 0,
    lastEvent: "roll",
  };
}

function tokens(red: readonly number[] = [-1, -1, -1, -1], yellow: readonly number[] = [-1, -1, -1, -1]) {
  return { red: [...red], yellow: [...yellow] };
}

describe("Ludo rules engine", () => {
  it("creates four tokens in base for each of exactly two players", () => {
    const engine = engineWithDie(6);
    const state = engine.createInitialState(players);
    expect(state.playerIds).toEqual(["red", "yellow"]);
    expect(state.tokens).toEqual(tokens());
    expect(state.phase).toBe("awaiting-roll");
    expect(state.consecutiveSixes).toBe(0);
    expect(engine.validateState?.(state)).toBe(true);
  });

  it("requires exactly two players with unique, non-empty ids", () => {
    const engine = engineWithDie(6);
    expect(() => engine.createInitialState([players[0]!])).toThrow(RangeError);
    expect(() => engine.createInitialState([
      { id: "red", name: "Red" },
      { id: "red", name: "Duplicate" },
    ])).toThrow(RangeError);
    expect(() => engine.createInitialState([
      { id: " ", name: "Blank" },
      { id: "yellow", name: "Yellow" },
    ])).toThrow(RangeError);
  });

  it("requires a six to bring a token out of base", () => {
    const engine = engineWithDie(5);
    const state = engine.createInitialState(players);
    const rolled = engine.applyAction(state, "red", { type: "roll" });
    expect(rolled.phase).toBe("awaiting-roll");
    expect(rolled.turnEnded).toBe(true);
    expect(rolled.lastDice).toBe(5);
    expect(rolled.tokens["red"]).toEqual([-1, -1, -1, -1]);
    expect(engine.getNextPlayerId?.(rolled, "red", players)).toBe("yellow");
  });

  it("enters a token on six and grants the player another roll", () => {
    const engine = engineWithDie(6);
    const state = engine.createInitialState(players);
    const rolled = engine.applyAction(state, "red", { type: "roll" });
    expect(rolled.phase).toBe("moving");
    expect(engine.getLegalActions(rolled, "red")).toEqual([
      { type: "move", tokenIndex: 0 },
      { type: "move", tokenIndex: 1 },
      { type: "move", tokenIndex: 2 },
      { type: "move", tokenIndex: 3 },
    ]);
    const moved = engine.applyAction(rolled, "red", { type: "move", tokenIndex: 0 });
    expect(moved.tokens["red"]).toEqual([0, -1, -1, -1]);
    expect(moved.phase).toBe("awaiting-roll");
    expect(moved.turnEnded).toBe(false);
    expect(moved.consecutiveSixes).toBe(1);
    expect(engine.getNextPlayerId?.(moved, "red", players)).toBe("red");
  });

  it("keeps the turn when a six has no legal move", () => {
    const engine = engineWithDie(6);
    const state = engine.createInitialState(players);
    const blocked = {
      ...state,
      tokens: tokens([-1, -1, -1, -1], [26, 26, -1, -1]),
    };
    const rolled = engine.applyAction(blocked, "red", { type: "roll" });
    expect(rolled.phase).toBe("awaiting-roll");
    expect(rolled.turnEnded).toBe(false);
    expect(rolled.lastEvent).toBe("no-move");
    expect(rolled.consecutiveSixes).toBe(1);
    expect(engine.getNextPlayerId?.(rolled, "red", players)).toBe("red");
  });

  it("forfeits the third consecutive six and passes the turn without moving a token", () => {
    const engine = engineWithDie(6);
    let state = engine.createInitialState(players);
    state = engine.applyAction(state, "red", { type: "roll" });
    state = engine.applyAction(state, "red", { type: "move", tokenIndex: 0 });
    state = engine.applyAction(state, "red", { type: "roll" });
    state = engine.applyAction(state, "red", { type: "move", tokenIndex: 0 });
    expect(state.consecutiveSixes).toBe(2);
    expect(state.tokens["red"]).toEqual([6, -1, -1, -1]);

    const thirdSix = engine.applyAction(state, "red", { type: "roll" });
    expect(thirdSix.lastEvent).toBe("three-sixes");
    expect(thirdSix.turnEnded).toBe(true);
    expect(thirdSix.consecutiveSixes).toBe(0);
    expect(thirdSix.tokens["red"]).toEqual([6, -1, -1, -1]);
    expect(engine.getNextPlayerId?.(thirdSix, "red", players)).toBe("yellow");
  });

  it("resets the consecutive-six counter after a non-six roll", () => {
    const engine = engineWithDie(4);
    const state: LudoState = {
      ...engineWithDie(6).createInitialState(players),
      phase: "awaiting-roll",
      tokens: tokens([1, -1, -1, -1]),
      lastDice: 6,
      turnEnded: false,
      consecutiveSixes: 2,
      lastEvent: "move",
    };
    const rolled = engine.applyAction(state, "red", { type: "roll" });
    expect(rolled.phase).toBe("moving");
    expect(rolled.consecutiveSixes).toBe(0);
  });

  it("passes the turn when a non-six roll has no legal move", () => {
    const engine = engineWithDie(4);
    const state = engine.createInitialState(players);
    const rolled = engine.applyAction(state, "red", { type: "roll" });
    expect(rolled.turnEnded).toBe(true);
    expect(engine.getNextPlayerId?.(rolled, "red", players)).toBe("yellow");
  });

  it("does not capture an opponent token on a safe square", () => {
    const engine = engineWithDie(1);
    const state = movingState(tokens([7, -1, -1, -1], [34, -1, -1, -1]), 1);
    expect(engine.validateState?.(state)).toBe(true);
    expect(LUDO_SAFE_TRACK_INDICES).toContain(8);
    const moved = engine.applyAction(state, "red", { type: "move", tokenIndex: 0 });
    expect(moved.tokens["red"]![0]).toBe(8);
    expect(moved.tokens["yellow"]![0]).toBe(34);
    expect(moved.lastEvent).toBe("move");
    expect(moved.turnEnded).toBe(true);
  });

  it("captures a lone opponent token on an unsafe square and grants a bonus roll", () => {
    const engine = engineWithDie(2);
    const state = movingState(tokens([7, -1, -1, -1], [35, -1, -1, -1]), 2);
    const moved = engine.applyAction(state, "red", { type: "move", tokenIndex: 0 });
    expect(moved.tokens["red"]![0]).toBe(9);
    expect(moved.tokens["yellow"]![0]).toBe(-1);
    expect(moved.lastEvent).toBe("capture");
    expect(moved.turnEnded).toBe(false);
    expect(engine.getNextPlayerId?.(moved, "red", players)).toBe("red");
  });

  it("treats two opponent tokens on one track cell as a blockade", () => {
    const engine = engineWithDie(2);
    const state = movingState(tokens([7, -1, -1, -1], [35, 35, -1, -1]), 2);
    expect(engine.getLegalActions(state, "red")).not.toContainEqual({ type: "move", tokenIndex: 0 });
  });

  it("does not allow a token to pass through an opponent blockade", () => {
    const engine = engineWithDie(4);
    const state = movingState(tokens([7, -1, -1, -1], [35, 35, -1, -1]), 4);
    expect(engine.getLegalActions(state, "red")).not.toContainEqual({ type: "move", tokenIndex: 0 });
  });

  it("allows a player to pass through and break their own blockade", () => {
    const engine = engineWithDie(1);
    const state = movingState(tokens([7, 7, -1, -1]), 1);
    expect(engine.getLegalActions(state, "red")).toContainEqual({ type: "move", tokenIndex: 0 });
    const moved = engine.applyAction(state, "red", { type: "move", tokenIndex: 0 });
    expect(moved.tokens["red"]!.slice(0, 2)).toEqual([8, 7]);
  });

  it("allows a player to stack their own tokens", () => {
    const engine = engineWithDie(2);
    const state = movingState(tokens([7, 9, -1, -1]), 2);
    const moved = engine.applyAction(state, "red", { type: "move", tokenIndex: 0 });
    expect(moved.tokens["red"]!.slice(0, 2)).toEqual([9, 9]);
  });

  it("requires an exact roll to finish and rejects overshooting the goal", () => {
    const overshootEngine = engineWithDie(2);
    const nearGoal = movingState(tokens([56, -1, -1, -1]), 2);
    expect(overshootEngine.getLegalActions(nearGoal, "red")).toEqual([]);

    const finishEngine = engineWithDie(1);
    const exact = movingState(tokens([56, -1, -1, -1]), 1);
    const finishedToken = finishEngine.applyAction(exact, "red", { type: "move", tokenIndex: 0 });
    expect(finishedToken.tokens["red"]![0]).toBe(LUDO_FINISH_PROGRESS);
    expect(finishedToken.lastEvent).toBe("home");
    expect(finishedToken.turnEnded).toBe(false);
  });

  it("awards a bonus roll when a token reaches home", () => {
    const engine = engineWithDie(1);
    const state = movingState(tokens([56, -1, -1, -1]), 1);
    const moved = engine.applyAction(state, "red", { type: "move", tokenIndex: 0 });
    expect(moved.turnEnded).toBe(false);
    expect(engine.getNextPlayerId?.(moved, "red", players)).toBe("red");
  });

  it("wins only when all four tokens reach home", () => {
    const engine = engineWithDie(1);
    const state = movingState(tokens([56, 57, 57, 57]), 1);
    const moved = engine.applyAction(state, "red", { type: "move", tokenIndex: 0 });
    expect(moved.phase).toBe("finished");
    expect(moved.turnEnded).toBe(true);
    expect(engine.getResult(moved)).toEqual({ type: "win", winnerId: "red", reason: "all-tokens-home" });
    expect(engine.getLegalActions(moved, "red")).toEqual([]);
  });

  it("migrates legacy saves that do not contain a consecutive-six counter", () => {
    const engine = engineWithDie(6);
    const initial = engine.createInitialState(players);
    const legacy = {
      ...initial,
      phase: "awaiting-roll" as const,
      tokens: tokens([1, -1, -1, -1]),
      lastDice: 6,
      turnEnded: false,
      lastEvent: "move" as const,
    } as Record<string, unknown>;
    delete legacy["consecutiveSixes"];
    expect(engine.validateState?.(legacy)).toBe(true);
    const rolled = engine.applyAction(legacy as unknown as LudoState, "red", { type: "roll" });
    expect(rolled.consecutiveSixes).toBe(2);
    expect(rolled.lastEvent).toBe("roll");
  });

  it("rejects malformed saved states, extra player keys and invalid dice", () => {
    const engine = engineWithDie(6);
    const initial = engine.createInitialState(players);
    expect(engine.validateState?.({ ...initial, tokens: { ...initial.tokens, spectator: [0, 0, 0, 0] } })).toBe(false);
    expect(engine.validateState?.({ ...initial, tokens: { red: [-1, -1], yellow: [-1, -1, -1, -1] } })).toBe(false);
    expect(engine.validateState?.({ ...initial, tokens: tokens([58, -1, -1, -1]) })).toBe(false);
    expect(engine.validateState?.({ ...initial, phase: "moving", diceValue: 9, lastDice: 9 })).toBe(false);
    expect(engine.getLegalActions({ ...initial, phase: "unknown" } as unknown as LudoState, "red")).toEqual([]);
  });

  it("rejects an invalid injected dice result instead of creating corrupt state", () => {
    const engine = engineWithDie(9);
    const initial = engine.createInitialState(players);
    expect(() => engine.applyAction(initial, "red", { type: "roll" })).toThrow(TypeError);
  });
});
