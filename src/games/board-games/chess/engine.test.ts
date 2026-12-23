import { describe, expect, it } from "vitest";
import type { Player } from "../../../platform/games/game-types";
import {
  CHESS_INITIAL_FEN,
  chessEngine,
  createChessStateFromFen,
  createChessStateFromPgn,
  type ChessAction,
  type ChessSquare,
  type ChessState,
} from "./engine";

const players: readonly Player[] = [
  { id: "white", name: "White" },
  { id: "black", name: "Black" },
];

function move(state: ChessState, playerId: string, from: string, to: string, promotion?: "q" | "r" | "b" | "n") {
  const action: ChessAction = {
    type: "move",
    from: from as ChessSquare,
    to: to as ChessSquare,
    ...(promotion ? { promotion } : {}),
  } as ChessAction;
  return chessEngine.applyAction(state, playerId, action);
}

describe("Chess rules engine", () => {
  it("creates the standard initial position and exposes 20 legal opening moves", () => {
    const state = chessEngine.createInitialState(players);
    expect(state.fen).toBe("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    expect(chessEngine.getLegalActions(state, "white")).toHaveLength(20);
    expect(chessEngine.getLegalActions(state, "black")).toHaveLength(0);
  });

  it("rejects illegal moves and out-of-turn actions", () => {
    const state = chessEngine.createInitialState(players);
    expect(() => move(state, "white", "e2", "e5")).toThrow("Illegal chess action");
    expect(() => move(state, "black", "e7", "e5")).toThrow("Illegal chess action");
  });

  it("updates turns, SAN, FEN and PGN after legal moves", () => {
    let state = chessEngine.createInitialState(players);
    state = move(state, "white", "e2", "e4");
    state = move(state, "black", "e7", "e5");
    state = move(state, "white", "g1", "f3");
    expect(state.moveHistory.map((entry) => entry.san)).toEqual(["e4", "e5", "Nf3"]);
    expect(state.fen).toContain(" b KQkq ");
    expect(state.pgn).toContain("1. e4 e5 2. Nf3");
    expect(chessEngine.getNextPlayerId(state, "white")).toBe("black");
    expect(chessEngine.validateState(state)).toBe(true);
  });

  it("selects the correct starting player when an imported FEN has Black to move", () => {
    const state = createChessStateFromFen(
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1",
      players,
    );
    expect(chessEngine.getStartingPlayerId(state, players)).toBe("black");
    expect(chessEngine.getLegalActions(state, "black").length).toBeGreaterThan(0);
    expect(chessEngine.getLegalActions(state, "white")).toHaveLength(0);
  });

  it("supports kingside and queenside castling", () => {
    const position = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
    let state = createChessStateFromFen(position, players);
    state = move(state, "white", "e1", "g1");
    expect(state.fen).toContain("R4RK1");
    expect(state.moveHistory.at(-1)?.san).toBe("O-O");

    let queenSide = createChessStateFromFen(position, players);
    queenSide = move(queenSide, "white", "e1", "c1");
    expect(queenSide.fen).toContain("2KR3R");
    expect(queenSide.moveHistory.at(-1)?.san).toBe("O-O-O");
  });

  it("supports en passant and removes the captured pawn", () => {
    const position = "8/8/8/3pP3/8/8/8/4K2k w - d6 0 1";
    const state = move(createChessStateFromFen(position, players), "white", "e5", "d6");
    expect(state.fen).toContain("3P4");
    expect(state.fen).not.toContain("3pP3");
    expect(state.moveHistory.at(-1)?.flags).toContain("e");
  });

  it("supports all four promotion choices", () => {
    const position = "4k3/P7/8/8/8/8/8/4K3 w - - 0 1";
    for (const promotion of ["q", "r", "b", "n"] as const) {
      const state = move(createChessStateFromFen(position, players), "white", "a7", "a8", promotion);
      expect(state.fen.split(" ")[0]).toContain(promotion.toUpperCase());
      expect(state.moveHistory.at(-1)?.promotion).toBe(promotion);
    }
  });

  it("detects checkmate and returns the correct winner", () => {
    let state = chessEngine.createInitialState(players);
    state = move(state, "white", "f2", "f3");
    state = move(state, "black", "e7", "e5");
    state = move(state, "white", "g2", "g4");
    state = move(state, "black", "d8", "h4");
    expect(chessEngine.getResult(state)).toEqual({ type: "win", winnerId: "black", reason: "checkmate" });
  });

  it("detects stalemate and insufficient material", () => {
    const stalemate = createChessStateFromFen("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", players);
    expect(chessEngine.getResult(stalemate)).toEqual({ type: "draw", reason: "stalemate" });
    const insufficient = createChessStateFromFen("8/8/8/8/8/8/4k3/6K1 w - - 0 1", players);
    expect(chessEngine.getResult(insufficient)).toEqual({ type: "draw", reason: "insufficient-material" });
  });

  it("offers a threefold-repetition claim and records the claim", () => {
    let state = chessEngine.createInitialState(players);
    for (let repetition = 0; repetition < 2; repetition += 1) {
      state = move(state, "white", "g1", "f3");
      state = move(state, "black", "g8", "f6");
      state = move(state, "white", "f3", "g1");
      state = move(state, "black", "f6", "g8");
    }
    const claim: ChessAction = { type: "claim-draw", reason: "threefold-repetition" };
    expect(chessEngine.getLegalActions(state, "white")).toContainEqual(claim);
    const finished = chessEngine.applyAction(state, "white", claim);
    expect(chessEngine.getResult(finished)).toEqual({ type: "draw", reason: "threefold-repetition" });
    expect(chessEngine.validateState(finished)).toBe(true);
  });

  it("automatically ends the game after fivefold repetition", () => {
    let state = chessEngine.createInitialState(players);
    for (let repetition = 0; repetition < 4; repetition += 1) {
      state = move(state, "white", "g1", "f3");
      state = move(state, "black", "g8", "f6");
      state = move(state, "white", "f3", "g1");
      state = move(state, "black", "f6", "g8");
    }
    expect(chessEngine.getResult(state)).toEqual({ type: "draw", reason: "fivefold-repetition" });
    expect(chessEngine.getLegalActions(state, "white")).toHaveLength(0);
  });

  it("offers a fifty-move draw claim and applies the automatic 75-move rule", () => {
    const claimable = createChessStateFromFen("4k2r/8/8/8/8/8/8/R3K2R w KQk - 100 51", players);
    expect(chessEngine.getLegalActions(claimable, "white")).toContainEqual({ type: "claim-draw", reason: "fifty-move-rule" });
    const automatic = createChessStateFromFen("4k2r/8/8/8/8/8/8/R3K2R w KQk - 150 76", players);
    expect(chessEngine.getResult(automatic)).toEqual({ type: "draw", reason: "seventy-five-move-rule" });
  });

  it("round-trips PGN and rejects corrupted state", () => {
    let state = chessEngine.createInitialState(players);
    state = move(state, "white", "d2", "d4");
    state = move(state, "black", "d7", "d5");
    const restored = createChessStateFromPgn(state.pgn, players);
    expect(restored.fen).toBe(state.fen);
    expect(chessEngine.validateState(restored)).toBe(true);
    expect(chessEngine.validateState({ ...state, fen: "not a FEN" })).toBe(false);
    expect(chessEngine.validateState({ ...state, rulesVersion: 2 })).toBe(false);
  });

  it("rejects a saved state whose initial FEN disagrees with the PGN setup header", () => {
    const imported = createChessStateFromFen(
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1",
      players,
    );
    const corrupted = {
      ...imported,
      initialFen: CHESS_INITIAL_FEN,
      positionHistory: [CHESS_INITIAL_FEN],
    };
    expect(chessEngine.validateState(corrupted)).toBe(false);
  });
});
