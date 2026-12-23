import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";
import { assertTwoPlayers, isRecord, otherPlayerId } from "../shared";

export const REVERSI_SIZE = 8;
type Cell = string | null;

export interface ReversiState {
  readonly board: readonly (readonly Cell[])[];
  readonly playerIds: readonly [string, string];
  readonly moveCount: number;
}

export interface ReversiAction {
  readonly type: "place";
  readonly row: number;
  readonly column: number;
}

const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1], [0, -1],
  [0, 1], [1, -1], [1, 0], [1, 1],
] as const;

function flipsFor(board: readonly (readonly Cell[])[], playerId: string, row: number, column: number): readonly [number, number][] {
  if (board[row]?.[column] !== null) return [];
  const opponentId = board.flat().find((cell) => cell !== null && cell !== playerId);
  if (!opponentId) return [];
  const flips: [number, number][] = [];
  for (const [dr, dc] of DIRECTIONS) {
    const line: [number, number][] = [];
    let r = row + dr;
    let c = column + dc;
    while (r >= 0 && r < REVERSI_SIZE && c >= 0 && c < REVERSI_SIZE && board[r]?.[c] === opponentId) {
      line.push([r, c]);
      r += dr;
      c += dc;
    }
    if (line.length > 0 && r >= 0 && r < REVERSI_SIZE && c >= 0 && c < REVERSI_SIZE && board[r]?.[c] === playerId) {
      flips.push(...line);
    }
  }
  return flips;
}

function legalMoves(board: readonly (readonly Cell[])[], playerId: string): ReversiAction[] {
  const actions: ReversiAction[] = [];
  for (let row = 0; row < REVERSI_SIZE; row += 1) {
    for (let column = 0; column < REVERSI_SIZE; column += 1) {
      if (flipsFor(board, playerId, row, column).length > 0) actions.push({ type: "place", row, column });
    }
  }
  return actions;
}

function validateState(value: unknown): value is ReversiState {
  if (!isRecord(value) || !Array.isArray(value["board"]) || value["board"].length !== REVERSI_SIZE ||
      !Array.isArray(value["playerIds"]) || value["playerIds"].length !== 2) return false;
  const board = value["board"];
  const ids = value["playerIds"];
  if (typeof ids[0] !== "string" || typeof ids[1] !== "string" || ids[0] === ids[1]) return false;
  if (!board.every((row) => Array.isArray(row) && row.length === REVERSI_SIZE &&
    row.every((cell) => cell === null || cell === ids[0] || cell === ids[1]))) return false;
  const count = board.flat().filter((cell) => cell !== null).length;
  return Number.isSafeInteger(value["moveCount"]) && value["moveCount"] === count - 4 && count >= 4 && count <= 64;
}

export const reversiEngine: GameEngine<ReversiState, ReversiAction> = {
  createInitialState(players: readonly Player[]) {
    assertTwoPlayers(players, "Reversi");
    const [first, second] = players;
    const board: Cell[][] = Array.from({ length: REVERSI_SIZE }, () => Array.from({ length: REVERSI_SIZE }, () => null));
    board[3]![3] = second!.id;
    board[3]![4] = first!.id;
    board[4]![3] = first!.id;
    board[4]![4] = second!.id;
    return { board, playerIds: [first!.id, second!.id], moveCount: 0 };
  },
  getLegalActions(state, playerId) {
    if (!state.playerIds.includes(playerId)) return [];
    return legalMoves(state.board, playerId);
  },
  isActionLegal(state, playerId, action) {
    return action.type === "place" &&
      Number.isSafeInteger(action.row) && Number.isSafeInteger(action.column) &&
      action.row >= 0 && action.row < REVERSI_SIZE &&
      action.column >= 0 && action.column < REVERSI_SIZE &&
      state.playerIds.includes(playerId) &&
      flipsFor(state.board, playerId, action.row, action.column).length > 0;
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Reversi move.");
    const board = state.board.map((row) => [...row]);
    board[action.row]![action.column] = playerId;
    for (const [row, column] of flipsFor(state.board, playerId, action.row, action.column)) {
      board[row]![column] = playerId;
    }
    return { ...state, board, moveCount: state.moveCount + 1 };
  },
  getResult(state) {
    const [first, second] = state.playerIds;
    const firstMoves = legalMoves(state.board, first!);
    const secondMoves = legalMoves(state.board, second!);
    const occupied = state.board.flat().filter((cell) => cell !== null).length;
    if (occupied < 64 && (firstMoves.length > 0 || secondMoves.length > 0)) return null;
    const firstCount = state.board.flat().filter((cell) => cell === first).length;
    const secondCount = state.board.flat().filter((cell) => cell === second).length;
    if (firstCount === secondCount) return { type: "draw", reason: "equal-disc-count" };
    return { type: "win", winnerId: firstCount > secondCount ? first! : second!, reason: "most-discs" };
  },
  getNextPlayerId(state, currentPlayerId, players) {
    const other = otherPlayerId(players, currentPlayerId);
    if (legalMoves(state.board, other).length > 0) return other;
    if (legalMoves(state.board, currentPlayerId).length > 0) return currentPlayerId;
    return other;
  },
  validateState,
};

export const reversiModule: GameModule<ReversiState, ReversiAction> = {
  definition: {
    id: "reversi", pack: "strategy", nameKey: "reversi",
    descriptionKey: "reversiSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 12, tags: ["strategy", "board", "territory"],
  },
  engine: reversiEngine,
};
