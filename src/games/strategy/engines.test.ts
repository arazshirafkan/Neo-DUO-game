import { describe, expect, it } from "vitest";
import { GameSession } from "../../platform/session/game-session";
import { battleshipEngine, BATTLESHIP_FLEET, type BattleshipAction } from "./battleship/engine";
import { connectFourEngine } from "./connect-four/engine";
import { dotsAndBoxesModule, dotsAndBoxesEngine } from "./dots-and-boxes/engine";
import { nimEngine } from "./nim/engine";
import { reversiEngine } from "./reversi/engine";
import { ticTacToeEngine } from "./tic-tac-toe/engine";

const players = [
  { id: "p1", name: "Player One" },
  { id: "p2", name: "Player Two" },
] as const;

describe("Tic Tac Toe engine", () => {
  it("detects a win and rejects occupied cells", () => {
    let state = ticTacToeEngine.createInitialState(players);
    const moves = [
      ["p1", 0], ["p2", 3], ["p1", 1], ["p2", 4], ["p1", 2],
    ] as const;
    for (const [playerId, index] of moves) {
      state = ticTacToeEngine.applyAction(state, playerId, { type: "place", index });
    }
    expect(ticTacToeEngine.getResult(state)).toEqual({ type: "win", winnerId: "p1", reason: "three-in-a-row" });
    expect(ticTacToeEngine.isActionLegal(state, "p2", { type: "place", index: 2 })).toBe(false);
    expect(ticTacToeEngine.validateState?.(state)).toBe(true);
  });

  it("rejects impossible turn counts and simultaneous winners while allowing a double-line final move", () => {
    const initial = ticTacToeEngine.createInitialState(players);
    expect(ticTacToeEngine.validateState?.({
      ...initial,
      board: ["p2", null, null, null, null, null, null, null, null],
      moveCount: 1,
    })).toBe(false);
    expect(ticTacToeEngine.validateState?.({
      ...initial,
      board: ["p1", "p1", "p1", "p2", "p2", "p2", null, null, null],
      moveCount: 6,
    })).toBe(false);
    expect(ticTacToeEngine.validateState?.({
      ...initial,
      board: ["p1", "p1", "p1", "p1", "p2", "p2", "p1", "p2", "p2"],
      moveCount: 9,
    })).toBe(true);
  });

  it("rejects a player id outside the session", () => {
    const state = ticTacToeEngine.createInitialState(players);
    expect(ticTacToeEngine.isActionLegal(state, "intruder", { type: "place", index: 0 })).toBe(false);
  });
});

describe("Connect Four engine", () => {
  it("drops pieces to the lowest free row and detects vertical four", () => {
    let state = connectFourEngine.createInitialState(players);
    for (const [playerId, column] of [
      ["p1", 0], ["p2", 1], ["p1", 0], ["p2", 1],
      ["p1", 0], ["p2", 1], ["p1", 0],
    ] as const) {
      state = connectFourEngine.applyAction(state, playerId, { type: "drop", column });
    }
    expect(state.board[5]?.[0]).toBe("p1");
    expect(state.board[2]?.[0]).toBe("p1");
    expect(connectFourEngine.getResult(state)).toEqual({ type: "win", winnerId: "p1", reason: "four-connected" });
    expect(connectFourEngine.validateState?.(state)).toBe(true);
  });

  it("rejects floating pieces and impossible turn counts in restored boards", () => {
    const initial = connectFourEngine.createInitialState(players);
    const floating = initial.board.map((row) => [...row]);
    floating[0]![0] = "p1";
    expect(connectFourEngine.validateState?.({ ...initial, board: floating, moveCount: 1 })).toBe(false);
    const wrongTurn = initial.board.map((row) => [...row]);
    wrongTurn[5]![0] = "p2";
    expect(connectFourEngine.validateState?.({ ...initial, board: wrongTurn, moveCount: 1 })).toBe(false);
  });

  it("rejects full columns and unknown players", () => {
    let state = connectFourEngine.createInitialState(players);
    for (let row = 0; row < 6; row += 1) {
      state = connectFourEngine.applyAction(state, row % 2 === 0 ? "p1" : "p2", { type: "drop", column: 0 });
    }
    expect(connectFourEngine.isActionLegal(state, "p1", { type: "drop", column: 0 })).toBe(false);
    expect(connectFourEngine.isActionLegal(state, "unknown", { type: "drop", column: 1 })).toBe(false);
  });
});

describe("Dots & Boxes engine", () => {
  it("awards a completed box and grants the same player another turn", () => {
    const session = new GameSession(dotsAndBoxesModule, players);
    session.start();
    const moves: readonly [string, DotsAndBoxesActionLike][] = [
      ["p1", { type: "draw-edge", orientation: "horizontal", row: 0, column: 0 }],
      ["p2", { type: "draw-edge", orientation: "horizontal", row: 0, column: 1 }],
      ["p1", { type: "draw-edge", orientation: "vertical", row: 0, column: 0 }],
      ["p2", { type: "draw-edge", orientation: "vertical", row: 0, column: 1 }],
      ["p1", { type: "draw-edge", orientation: "horizontal", row: 1, column: 0 }],
    ];
    for (const [playerId, action] of moves) {
      expect(session.snapshot().currentPlayerId).toBe(playerId);
      expect(session.applyAction(playerId, action).ok).toBe(true);
    }
    const snapshot = session.snapshot();
    expect(snapshot.currentPlayerId).toBe("p1");
    expect(snapshot.state?.scores).toEqual({ p1: 1, p2: 0 });
    expect(dotsAndBoxesEngine.validateState?.(snapshot.state)).toBe(true);
  });

  it("does not offer moves to a player outside the match", () => {
    const state = dotsAndBoxesEngine.createInitialState(players);
    expect(dotsAndBoxesEngine.getLegalActions(state, "intruder")).toHaveLength(0);
  });

  it("rejects drawing the same edge twice", () => {
    const state = dotsAndBoxesEngine.createInitialState(players);
    const edge = { type: "draw-edge", orientation: "horizontal", row: 0, column: 0 } as const;
    const next = dotsAndBoxesEngine.applyAction(state, "p1", edge);
    expect(dotsAndBoxesEngine.isActionLegal(next, "p2", edge)).toBe(false);
  });
});

type DotsAndBoxesActionLike = Parameters<typeof dotsAndBoxesEngine.applyAction>[2];

describe("Reversi engine", () => {
  it("offers four opening moves and flips the captured disc", () => {
    let state = reversiEngine.createInitialState(players);
    expect(reversiEngine.getLegalActions(state, "p1")).toHaveLength(4);
    state = reversiEngine.applyAction(state, "p1", { type: "place", row: 2, column: 3 });
    expect(state.board[3]?.[3]).toBe("p1");
    expect(reversiEngine.getNextPlayerId?.(state, "p1", players)).toBe("p2");
    expect(reversiEngine.validateState?.(state)).toBe(true);
  });

  it("rejects a move that captures no opposing discs", () => {
    const state = reversiEngine.createInitialState(players);
    expect(reversiEngine.isActionLegal(state, "p1", { type: "place", row: 0, column: 0 })).toBe(false);
  });
});

describe("Nim engine", () => {
  it("supports taking any positive number from one pile and awards the last move", () => {
    let state = nimEngine.createInitialState(players);
    state = nimEngine.applyAction(state, "p1", { type: "take", pileIndex: 2, count: 5 });
    state = nimEngine.applyAction(state, "p2", { type: "take", pileIndex: 1, count: 4 });
    state = nimEngine.applyAction(state, "p1", { type: "take", pileIndex: 0, count: 3 });
    expect(state.piles).toEqual([0, 0, 0]);
    expect(nimEngine.getResult(state)).toEqual({ type: "win", winnerId: "p1", reason: "last-object-wins" });
    expect(nimEngine.validateState?.(state)).toBe(true);
  });

  it("rejects inconsistent move history and pile growth in restored states", () => {
    const initial = nimEngine.createInitialState(players);
    expect(nimEngine.validateState?.({ ...initial, piles: [4, 4, 5], objectsTaken: -1, lastPlayerId: "p1" })).toBe(false);
    expect(nimEngine.validateState?.({ ...initial, piles: [2, 4, 5], objectsTaken: 1, lastPlayerId: null })).toBe(false);
  });

  it("rejects taking more objects than remain", () => {
    const state = nimEngine.createInitialState(players);
    expect(nimEngine.isActionLegal(state, "p1", { type: "take", pileIndex: 0, count: 4 })).toBe(false);
  });
});

describe("Battleship engine", () => {
  it("requires valid non-overlapping fleets before battle and detects a destroyed fleet", () => {
    let state = battleshipEngine.createInitialState(players);
    const placeFleet = (playerId: string) => {
      for (let index = 0; index < BATTLESHIP_FLEET.length; index += 1) {
        const ship = BATTLESHIP_FLEET[index]!;
        const action: BattleshipAction = {
          type: "place-ship", shipId: ship.id, row: index, column: 0, orientation: "horizontal",
        };
        expect(battleshipEngine.isActionLegal(state, playerId, action)).toBe(true);
        state = battleshipEngine.applyAction(state, playerId, action);
      }
    };
    placeFleet("p1");
    expect(state.phase).toBe("placement");
    placeFleet("p2");
    expect(state.phase).toBe("battle");
    expect(battleshipEngine.validateState?.(state)).toBe(true);

    const targetCells = state.fleets["p2"]!.flatMap((ship) => {
      const length = BATTLESHIP_FLEET.find((entry) => entry.id === ship.id)!.length;
      return Array.from({ length }, (_, index) =>
        ship.orientation === "horizontal"
          ? { row: ship.row, column: ship.column + index }
          : { row: ship.row + index, column: ship.column },
      );
    });
    for (const cell of targetCells) {
      state = battleshipEngine.applyAction(state, "p1", { type: "fire", ...cell });
    }
    expect(battleshipEngine.getResult(state)).toEqual({ type: "win", winnerId: "p1", reason: "fleet-destroyed" });
  });

  it("rejects overlapping ship placements", () => {
    let state = battleshipEngine.createInitialState(players);
    state = battleshipEngine.applyAction(state, "p1", {
      type: "place-ship", shipId: "carrier", row: 0, column: 0, orientation: "horizontal",
    });
    expect(battleshipEngine.isActionLegal(state, "p1", {
      type: "place-ship", shipId: "battleship", row: 0, column: 4, orientation: "horizontal",
    })).toBe(false);
  });

  it("rejects repeated shots and malformed shot collections without throwing", () => {
    let state = battleshipEngine.createInitialState(players);
    for (const playerId of ["p1", "p2"]) {
      for (let index = 0; index < BATTLESHIP_FLEET.length; index += 1) {
        const ship = BATTLESHIP_FLEET[index]!;
        state = battleshipEngine.applyAction(state, playerId, {
          type: "place-ship", shipId: ship.id, row: index, column: 0, orientation: "horizontal",
        });
      }
    }
    const shot = { type: "fire", row: 9, column: 9 } as const;
    state = battleshipEngine.applyAction(state, "p1", shot);
    expect(battleshipEngine.isActionLegal(state, "p1", shot)).toBe(false);
    expect(battleshipEngine.validateState?.({
      ...state,
      shots: { ...state.shots, p1: null },
    })).toBe(false);
  });
});
