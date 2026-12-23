import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";
import { assertTwoPlayers, isCoordinate, isRecord, otherPlayerId } from "../shared";

export const CONNECT_FOUR_ROWS = 6;
export const CONNECT_FOUR_COLUMNS = 7;

export interface ConnectFourState {
  readonly board: readonly (readonly (string | null)[])[];
  readonly playerIds: readonly [string, string];
  readonly moveCount: number;
}

export interface ConnectFourAction {
  readonly type: "drop";
  readonly column: number;
}

function hasFour(board: readonly (readonly (string | null)[])[], row: number, column: number, playerId: string): boolean {
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]] as const;
  return directions.some(([dr, dc]) => {
    let count = 1;
    for (const sign of [-1, 1]) {
      let r = row + dr * sign;
      let c = column + dc * sign;
      while (r >= 0 && r < CONNECT_FOUR_ROWS && c >= 0 && c < CONNECT_FOUR_COLUMNS && board[r]?.[c] === playerId) {
        count += 1;
        r += dr * sign;
        c += dc * sign;
      }
    }
    return count >= 4;
  });
}

function findWinner(board: readonly (readonly (string | null)[])[]): string | null {
  for (let row = 0; row < CONNECT_FOUR_ROWS; row += 1) {
    for (let column = 0; column < CONNECT_FOUR_COLUMNS; column += 1) {
      const playerId = board[row]?.[column];
      if (playerId && hasFour(board, row, column, playerId)) return playerId;
    }
  }
  return null;
}

function validateState(value: unknown): value is ConnectFourState {
  if (!isRecord(value) || !Array.isArray(value["board"]) || value["board"].length !== CONNECT_FOUR_ROWS || !Array.isArray(value["playerIds"]) || value["playerIds"].length !== 2) return false;
  const board = value["board"];
  const ids = value["playerIds"];
  if (typeof ids[0] !== "string" || typeof ids[1] !== "string" || ids[0] === ids[1]) return false;
  if (!board.every((row) => Array.isArray(row) && row.length === CONNECT_FOUR_COLUMNS &&
    row.every((cell) => cell === null || cell === ids[0] || cell === ids[1]))) return false;
  const count = board.flat().filter((cell) => cell !== null).length;
  return Number.isSafeInteger(value["moveCount"]) && value["moveCount"] === count &&
    count <= CONNECT_FOUR_ROWS * CONNECT_FOUR_COLUMNS;
}

export const connectFourEngine: GameEngine<ConnectFourState, ConnectFourAction> = {
  createInitialState(players: readonly Player[]) {
    assertTwoPlayers(players, "Connect Four");
    return { board: Array.from({ length: CONNECT_FOUR_ROWS }, () => Array.from({ length: CONNECT_FOUR_COLUMNS }, () => null)), playerIds: [players[0]!.id, players[1]!.id] as const, moveCount: 0 };
  },
  getLegalActions(state, playerId) {
    if (!state.playerIds.includes(playerId) || findWinner(state.board) || state.moveCount >= CONNECT_FOUR_ROWS * CONNECT_FOUR_COLUMNS) return [];
    return Array.from({ length: CONNECT_FOUR_COLUMNS }, (_, column) => column)
      .filter((column) => state.board[0]?.[column] === null)
      .map((column) => ({ type: "drop" as const, column }));
  },
  isActionLegal(state, _playerId, action) {
    return action.type === "drop" && state.playerIds.includes(_playerId) && isCoordinate(action.column, CONNECT_FOUR_COLUMNS) &&
      state.board[0]?.[action.column] === null &&
      !findWinner(state.board) && state.moveCount < CONNECT_FOUR_ROWS * CONNECT_FOUR_COLUMNS;
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Connect Four move.");
    const board = state.board.map((row) => [...row]);
    let targetRow = -1;
    for (let row = CONNECT_FOUR_ROWS - 1; row >= 0; row -= 1) {
      if (board[row]?.[action.column] === null) { targetRow = row; break; }
    }
    if (targetRow < 0) throw new TypeError("Connect Four column is full.");
    board[targetRow]![action.column] = playerId;
    return { board, playerIds: state.playerIds, moveCount: state.moveCount + 1 };
  },
  getResult(state) {
    const winner = findWinner(state.board);
    if (winner) return { type: "win", winnerId: winner, reason: "four-connected" };
    return state.moveCount === CONNECT_FOUR_ROWS * CONNECT_FOUR_COLUMNS
      ? { type: "draw", reason: "board-full" }
      : null;
  },
  getNextPlayerId(_state, currentPlayerId, players) {
    return otherPlayerId(players, currentPlayerId);
  },
  validateState,
};

export const connectFourModule: GameModule<ConnectFourState, ConnectFourAction> = {
  definition: {
    id: "connect-four", pack: "strategy", nameKey: "connectFour",
    descriptionKey: "connectFourSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 5, tags: ["strategy", "grid", "classic"],
  },
  engine: connectFourEngine,
};
