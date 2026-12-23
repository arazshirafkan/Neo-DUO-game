import { describe, expect, it } from "vitest";
import { GameSession } from "../../../platform/session/game-session";
import {
  BACKGAMMON_CHECKERS_PER_PLAYER,
  BACKGAMMON_POINT_COUNT,
  backgammonEngine,
  createBackgammonModule,
  type BackgammonState,
} from "./engine";

const players = [{ id: "p1", name: "Player one" }, { id: "p2", name: "Player two" }] as const;

function makeState(
  first: Readonly<Record<number, number>>,
  second: Readonly<Record<number, number>>,
  options: {
    readonly bar?: Readonly<Record<string, number>>;
    readonly borneOff?: Readonly<Record<string, number>>;
    readonly cubeValue?: number;
    readonly cubeOwnerId?: string | null;
    readonly phase?: BackgammonState["phase"];
    readonly lastRoll?: readonly [number, number] | null;
    readonly remainingDice?: readonly number[];
    readonly turnEnded?: boolean;
    readonly doubleOfferById?: string | null;
    readonly resignationWinnerId?: string | null;
  } = {},
): BackgammonState {
  const points = Array.from({ length: BACKGAMMON_POINT_COUNT }, () => ({ ownerId: null as string | null, count: 0 }));
  for (const [point, count] of Object.entries(first)) points[Number(point)] = { ownerId: "p1", count };
  for (const [point, count] of Object.entries(second)) points[Number(point)] = { ownerId: "p2", count };
  return {
    playerIds: ["p1", "p2"],
    points,
    bar: { p1: options.bar?.["p1"] ?? 0, p2: options.bar?.["p2"] ?? 0 },
    borneOff: { p1: options.borneOff?.["p1"] ?? 0, p2: options.borneOff?.["p2"] ?? 0 },
    phase: options.phase ?? "awaiting-roll",
    lastRoll: options.lastRoll ?? null,
    remainingDice: options.remainingDice ?? [],
    turnEnded: options.turnEnded ?? false,
    openingPlayerId: null,
    cubeValue: options.cubeValue ?? 1,
    cubeOwnerId: options.cubeOwnerId ?? null,
    doubleOfferById: options.doubleOfferById ?? null,
    resignationWinnerId: options.resignationWinnerId ?? null,
  };
}

function roll(state: BackgammonState, dice: readonly [number, number]) {
  const module = createBackgammonModule(() => dice);
  return module.engine.applyAction(state, "p1", state.phase === "opening-roll" ? { type: "opening-roll" } : { type: "roll" });
}

function checkerTotals(state: BackgammonState) {
  return Object.fromEntries(state.playerIds.map((playerId) => [
    playerId,
    state.points.reduce((sum, point) => sum + (point.ownerId === playerId ? point.count : 0), 0) +
      state.bar[playerId]! + state.borneOff[playerId]!,
  ]));
}

describe("Backgammon engine", () => {
  it("creates the standard 15-checker starting position for both players", () => {
    const state = backgammonEngine.createInitialState(players);
    expect(checkerTotals(state)).toEqual({ p1: 15, p2: 15 });
    expect(state.points[23]).toEqual({ ownerId: "p1", count: 2 });
    expect(state.points[12]).toEqual({ ownerId: "p1", count: 5 });
    expect(state.points[7]).toEqual({ ownerId: "p1", count: 3 });
    expect(state.points[5]).toEqual({ ownerId: "p1", count: 5 });
    expect(state.points[0]).toEqual({ ownerId: "p2", count: 2 });
    expect(state.points[11]).toEqual({ ownerId: "p2", count: 5 });
    expect(state.points[16]).toEqual({ ownerId: "p2", count: 3 });
    expect(state.points[18]).toEqual({ ownerId: "p2", count: 5 });
    expect(state.phase).toBe("opening-roll");
    expect(backgammonEngine.validateState?.(state)).toBe(true);
  });

  it("requires exactly two players with unique ids", () => {
    expect(() => backgammonEngine.createInitialState([players[0]])).toThrow();
    expect(() => backgammonEngine.createInitialState([{ id: "p1", name: "A" }, { id: "p1", name: "B" }])).toThrow();
  });

  it("uses the higher opening die to choose who starts and gives that player both dice", () => {
    const module = createBackgammonModule(() => [2, 5]);
    const session = new GameSession(module, players);
    session.start();
    session.applyAction("p1", { type: "opening-roll" });
    expect(session.snapshot().currentPlayerId).toBe("p2");
    expect(session.snapshot().state).toMatchObject({ phase: "moving", openingPlayerId: "p2", remainingDice: [5, 2] });
  });

  it("rerolls tied opening dice without changing the starting player", () => {
    const module = createBackgammonModule(() => [4, 4]);
    const session = new GameSession(module, players);
    session.start();
    session.applyAction("p1", { type: "opening-roll" });
    expect(session.snapshot().currentPlayerId).toBe("p1");
    expect(session.snapshot().state).toMatchObject({ phase: "opening-roll", lastRoll: [4, 4], remainingDice: [] });
  });

  it("turns doubles into four playable dice", () => {
    const initial = backgammonEngine.createInitialState(players);
    const state = roll({ ...initial, phase: "awaiting-roll" }, [4, 4]);
    expect(state.lastRoll).toEqual([4, 4]);
    expect(state.remainingDice).toEqual([4, 4, 4, 4]);
    expect(state.phase).toBe("moving");
  });

  it("uses both dice whenever a legal sequence can use both", () => {
    const state = roll(backgammonEngine.createInitialState(players), [6, 1]);
    const actions = backgammonEngine.getLegalActions(state, "p1");
    expect(actions.length).toBeGreaterThan(0);
    const next = backgammonEngine.applyAction(state, "p1", actions[0]!);
    expect(next.remainingDice).toHaveLength(1);
    expect(backgammonEngine.getLegalActions(next, "p1").length).toBeGreaterThan(0);
  });

  it("requires the higher die when only one of two different dice can be used and both are possible", () => {
    const state = makeState(
      { 10: 1, 12: 14 },
      { 3: 2, 6: 2, 11: 2, 18: 9 },
    );
    const rolled = roll(state, [1, 6]);
    const moves = backgammonEngine.getLegalActions(rolled, "p1");
    expect(moves).toEqual([{ type: "move", from: 10, to: 4, die: 6 }]);
  });

  it("forces a checker on the bar to re-enter before any other checker can move", () => {
    const state = makeState({ 5: 14 }, { 0: 15 }, { bar: { p1: 1 } });
    const rolled = roll(state, [1, 2]);
    const moves = backgammonEngine.getLegalActions(rolled, "p1");
    expect(moves.length).toBeGreaterThan(0);
    expect(moves.every((move) => move.type === "move" && move.from === "bar")).toBe(true);
  });

  it("blocks entry points occupied by two or more opposing checkers", () => {
    const state = makeState({ 5: 14 }, { 0: 13, 23: 2 }, { bar: { p1: 1 } });
    const rolled = roll(state, [1, 2]);
    const moves = backgammonEngine.getLegalActions(rolled, "p1");
    expect(moves).toEqual([{ type: "move", from: "bar", to: 22, die: 2 }]);
  });

  it("hits a single opposing checker and sends it to the bar", () => {
    const state = makeState({ 5: 14 }, { 0: 14, 23: 1 }, { bar: { p1: 1 } });
    const rolled = roll(state, [1, 2]);
    const hit = backgammonEngine.applyAction(rolled, "p1", { type: "move", from: "bar", to: 23, die: 1 });
    expect(hit.bar["p1"]).toBe(0);
    expect(hit.bar["p2"]).toBe(1);
    expect(hit.points[23]).toEqual({ ownerId: "p1", count: 1 });
    expect(checkerTotals(hit)).toEqual({ p1: 15, p2: 15 });
  });

  it("passes the turn when every bar entry point is blocked", () => {
    const state = makeState(
      { 10: 14 },
      { 0: 3, 18: 2, 19: 2, 20: 2, 21: 2, 22: 2, 23: 2 },
      { bar: { p1: 1 } },
    );
    const module = createBackgammonModule(() => [1, 2]);
    const session = new GameSession(module, players);
    session.restore({
      ...session.snapshot(),
      status: "playing",
      state,
      currentPlayerId: "p1",
      turnNumber: 1,
      result: null,
      revision: 1,
      canUndo: false,
      undoHistory: [],
    });
    session.applyAction("p1", { type: "roll" });
    expect(session.snapshot().currentPlayerId).toBe("p2");
    expect(session.snapshot().state?.phase).toBe("awaiting-roll");
    expect(session.snapshot().state?.turnEnded).toBe(true);
  });

  it("bears off exactly and ends the game when all fifteen checkers are home", () => {
    const state = makeState({ 0: 1, 5: 1 }, { 18: 15 }, { borneOff: { p1: 13 } });
    const rolled = roll(state, [1, 6]);
    const firstMove = backgammonEngine.applyAction(rolled, "p1", { type: "move", from: 0, to: "off", die: 1 });
    const secondMoves = backgammonEngine.getLegalActions(firstMove, "p1");
    expect(secondMoves).toContainEqual({ type: "move", from: 5, to: "off", die: 6 });
    const finished = backgammonEngine.applyAction(firstMove, "p1", { type: "move", from: 5, to: "off", die: 6 });
    expect(finished.phase).toBe("finished");
    expect(finished.borneOff["p1"]).toBe(BACKGAMMON_CHECKERS_PER_PLAYER);
    expect(backgammonEngine.getResult(finished)).toEqual({ type: "win", winnerId: "p1", reason: "bear-off:2:2x" });
  });

  it("allows an oversized bear-off die only when no checker remains on a higher home point", () => {
    const state = makeState({ 0: 14, 4: 1 }, { 18: 15 });
    const rolled = roll(state, [6, 2]);
    expect(backgammonEngine.getLegalActions(rolled, "p1")).toContainEqual({ type: "move", from: 4, to: "off", die: 6 });

    const blocked = makeState({ 0: 13, 4: 1, 5: 1 }, { 18: 15 });
    const blockedRoll = roll(blocked, [6, 2]);
    expect(backgammonEngine.getLegalActions(blockedRoll, "p1")).not.toContainEqual({ type: "move", from: 4, to: "off", die: 6 });
  });

  it("scores a single, gammon and backgammon correctly", () => {
    const single = makeState({}, { 18: 14 }, { borneOff: { p1: 15, p2: 1 }, phase: "finished", turnEnded: true });
    const gammon = makeState({}, { 18: 15 }, { borneOff: { p1: 15 }, phase: "finished", turnEnded: true });
    const backgammon = makeState({}, { 3: 15 }, { borneOff: { p1: 15 }, phase: "finished", turnEnded: true });
    expect(backgammonEngine.getResult(single)?.reason).toBe("bear-off:1:1x");
    expect(backgammonEngine.getResult(gammon)?.reason).toBe("bear-off:2:2x");
    expect(backgammonEngine.getResult(backgammon)?.reason).toBe("bear-off:3:3x");
  });

  it("multiplies gammon and backgammon scores by the accepted cube value", () => {
    const state = makeState({}, { 3: 15 }, { borneOff: { p1: 15 }, phase: "finished", turnEnded: true, cubeValue: 4, cubeOwnerId: "p2" });
    expect(backgammonEngine.getResult(state)?.reason).toBe("bear-off:12:3x");
  });

  it("offers, accepts and transfers ownership of the doubling cube", () => {
    const module = createBackgammonModule(() => [2, 5]);
    const state = { ...module.engine.createInitialState(players), phase: "awaiting-roll" as const };
    const offered = module.engine.applyAction(state, "p1", { type: "offer-double" });
    expect(module.engine.getNextPlayerId?.(offered, "p1", players)).toBe("p2");
    const accepted = module.engine.applyAction(offered, "p2", { type: "accept-double" });
    expect(accepted.cubeValue).toBe(2);
    expect(accepted.cubeOwnerId).toBe("p2");
    expect(accepted.turnEnded).toBe(true);
    expect(module.engine.getNextPlayerId?.(accepted, "p2", players)).toBe("p1");
    expect(module.engine.getLegalActions(accepted, "p1")).toContainEqual({ type: "roll" });
    expect(module.engine.getLegalActions(accepted, "p1")).not.toContainEqual({ type: "offer-double" });
  });

  it("awards the current cube stake to the offerer when a double is rejected", () => {
    const module = createBackgammonModule();
    const initial = module.engine.createInitialState(players);
    const offered = module.engine.applyAction({ ...initial, phase: "awaiting-roll" }, "p1", { type: "offer-double" });
    const rejected = module.engine.applyAction(offered, "p2", { type: "reject-double" });
    expect(module.engine.getResult(rejected)).toEqual({ type: "win", winnerId: "p1", reason: "double-drop:1" });
  });

  it("rejects corrupted checker totals and invalid dice", () => {
    const initial = { ...backgammonEngine.createInitialState(players), phase: "awaiting-roll" as const };
    expect(backgammonEngine.validateState?.({ ...initial, bar: { p1: 1, p2: 0 } })).toBe(false);
    const module = createBackgammonModule(() => [0, 7]);
    expect(() => module.engine.applyAction(initial, "p1", { type: "roll" })).toThrow();
  });

  it("rejects impossible saved dice, extra player storage keys and blank player ids", () => {
    const initial = backgammonEngine.createInitialState(players);
    expect(backgammonEngine.validateState?.({
      ...initial,
      phase: "moving",
      lastRoll: [2, 3],
      remainingDice: [6],
    })).toBe(false);
    expect(backgammonEngine.validateState?.({
      ...initial,
      bar: { p1: 0, p2: 0, intruder: 1 },
    })).toBe(false);
    expect(backgammonEngine.validateState?.({
      ...initial,
      playerIds: ["", "p2"],
    })).toBe(false);
  });

  it("does not offer actions from a malformed saved position", () => {
    const initial = backgammonEngine.createInitialState(players);
    const invalid = {
      ...initial,
      phase: "moving" as const,
      lastRoll: [2, 3] as const,
      remainingDice: [6],
    };
    expect(backgammonEngine.getLegalActions(invalid, "p1")).toEqual([]);
  });

  it("rejects remaining dice that were not present in the recorded roll and malformed player keys", () => {
    const initial = backgammonEngine.createInitialState(players);
    expect(backgammonEngine.validateState?.({
      ...initial,
      phase: "moving",
      lastRoll: [2, 3],
      remainingDice: [6],
    })).toBe(false);
    expect(backgammonEngine.validateState?.({
      ...initial,
      bar: { p1: 0, p2: 0, intruder: 0 },
    })).toBe(false);
    expect(backgammonEngine.validateState?.({
      ...initial,
      playerIds: ["", "p2"],
    })).toBe(false);
  });

  it("preserves checker totals and validates state after every legal move", () => {
    const module = createBackgammonModule(() => [3, 5]);
    const initial = { ...module.engine.createInitialState(players), phase: "awaiting-roll" as const };
    const rolled = module.engine.applyAction(initial, "p1", { type: "roll" });
    for (const action of module.engine.getLegalActions(rolled, "p1")) {
      const next = module.engine.applyAction(rolled, "p1", action);
      expect(checkerTotals(next)).toEqual({ p1: 15, p2: 15 });
      expect(module.engine.validateState?.(next)).toBe(true);
    }
  });
});
