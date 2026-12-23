import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";
import { assertTwoPlayers, isRecord, otherPlayerId } from "../shared";

export interface TicTacToeState {
  readonly board: readonly (string | null)[];
  readonly playerIds: readonly [string, string];
  readonly moveCount: number;
}

export interface TicTacToeAction {
  readonly type: "place";
  readonly index: number;
}

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
] as const;

function winnerId(state: TicTacToeState): string | null {
  for (const [a, b, c] of WIN_LINES) {
    const playerId = state.board[a];
    if (playerId && playerId === state.board[b] && playerId === state.board[c]) return playerId;
  }
  return null;
}

function validateState(value: unknown): value is TicTacToeState {
  if (!isRecord(value) || !Array.isArray(value["board"]) || value["board"].length !== 9 || !Array.isArray(value["playerIds"]) || value["playerIds"].length !== 2) return false;
  const board = value["board"];
  const ids = value["playerIds"];
  if (typeof ids[0] !== "string" || typeof ids[1] !== "string" || ids[0] === ids[1]) return false;
  if (ids.some((id) => id.trim().length === 0)) return false;
  const occupied = board.filter((cell) => cell !== null);
  if (!board.every((cell) => cell === null || cell === ids[0] || cell === ids[1])) return false;
  const firstCount = board.filter((cell) => cell === ids[0]).length;
  const secondCount = board.filter((cell) => cell === ids[1]).length;
  const winningPlayers = new Set<string>();
  for (const [a, b, c] of WIN_LINES) {
    const playerId = board[a];
    if (typeof playerId === "string" && playerId === board[b] && playerId === board[c]) {
      winningPlayers.add(playerId);
    }
  }
  const winner = [...winningPlayers][0];
  const winnerCountIsValid = winningPlayers.size === 0 ||
    (winner === ids[0] && firstCount === secondCount + 1) ||
    (winner === ids[1] && firstCount === secondCount);
  return Number.isSafeInteger(value["moveCount"]) &&
    value["moveCount"] === occupied.length &&
    occupied.length <= 9 &&
    (firstCount === secondCount || firstCount === secondCount + 1) &&
    winningPlayers.size <= 1 &&
    winnerCountIsValid;
}

export const ticTacToeEngine: GameEngine<TicTacToeState, TicTacToeAction> = {
  createInitialState(players: readonly Player[]) {
    assertTwoPlayers(players, "Tic Tac Toe");
    return { board: Array.from({ length: 9 }, () => null), playerIds: [players[0]!.id, players[1]!.id] as const, moveCount: 0 };
  },
  getLegalActions(state, playerId) {
    if (!validateState(state) || !state.playerIds.includes(playerId) || winnerId(state) || state.moveCount >= 9) return [];
    return state.board.flatMap((cell, index) => cell === null ? [{ type: "place" as const, index }] : []);
  },
  isActionLegal(state, playerId, action) {
    return validateState(state) && action.type === "place" && state.playerIds.includes(playerId) &&
      Number.isSafeInteger(action.index) && action.index >= 0 && action.index < 9 &&
      state.board[action.index] === null &&
      !winnerId(state) && state.moveCount < 9;
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Tic Tac Toe move.");
    const board = [...state.board];
    board[action.index] = playerId;
    return { board, playerIds: state.playerIds, moveCount: state.moveCount + 1 };
  },
  getResult(state) {
    const winner = winnerId(state);
    if (winner) return { type: "win", winnerId: winner, reason: "three-in-a-row" };
    return state.moveCount === 9 ? { type: "draw", reason: "board-full" } : null;
  },
  getNextPlayerId(_state, currentPlayerId, players) {
    return otherPlayerId(players, currentPlayerId);
  },
  validateState,
};

export const ticTacToeModule: GameModule<TicTacToeState, TicTacToeAction> = {
  definition: {
    id: "tic-tac-toe-pro", pack: "strategy", nameKey: "ticTacToePro",
    descriptionKey: "ticTacToeProSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 3, tags: ["classic", "grid", "strategy"],
  },
  engine: ticTacToeEngine,
};
