import { Chess, SQUARES } from "chess.js";
import type { GameModule, GameResult, Player } from "../../../platform/games/game-types";

export const CHESS_INITIAL_FEN = new Chess().fen();
export const CHESS_RULES_VERSION = 1 as const;
export type ChessSquare = (typeof SQUARES)[number];
export type ChessColor = "w" | "b";
export type ChessPieceSymbol = "p" | "n" | "b" | "r" | "q" | "k";
export type ChessPromotion = Exclude<ChessPieceSymbol, "p" | "k">;
export type ChessDrawClaim = "threefold-repetition" | "fifty-move-rule";

export interface ChessMoveRecord {
  readonly color: ChessColor;
  readonly from: ChessSquare;
  readonly to: ChessSquare;
  readonly piece: ChessPieceSymbol;
  readonly san: string;
  readonly flags: string;
  readonly captured?: ChessPieceSymbol;
  readonly promotion?: ChessPromotion;
  readonly before: string;
  readonly after: string;
}

export interface ChessState {
  readonly rulesVersion: typeof CHESS_RULES_VERSION;
  readonly playerIds: readonly [string, string];
  readonly initialFen: string;
  readonly fen: string;
  readonly pgn: string;
  readonly moveHistory: readonly ChessMoveRecord[];
  readonly positionHistory: readonly string[];
  readonly lastMove: ChessMoveRecord | null;
  readonly claimedDrawReason: ChessDrawClaim | null;
}

export type ChessAction =
  | { readonly type: "move"; readonly from: ChessSquare; readonly to: ChessSquare; readonly promotion?: ChessPromotion }
  | { readonly type: "claim-draw"; readonly reason: ChessDrawClaim };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function playerForColor(state: Pick<ChessState, "playerIds">, color: ChessColor): string {
  return color === "w" ? state.playerIds[0] : state.playerIds[1];
}

function halfmoveClock(fen: string): number {
  const value = Number(fen.split(" ")[4] ?? "0");
  return Number.isInteger(value) && value >= 0 ? value : 0;
}

function positionKey(fen: string): string {
  return fen.split(" ").slice(0, 4).join(" ");
}

function currentPositionCount(positions: readonly string[]): number {
  const current = positions.at(-1);
  if (!current) return 0;
  const key = positionKey(current);
  return positions.filter((fen) => positionKey(fen) === key).length;
}

function loadChess(state: Pick<ChessState, "initialFen" | "pgn" | "fen">): Chess {
  const chess = new Chess(state.initialFen);
  if (state.pgn.trim()) chess.loadPgn(state.pgn);
  const pgnInitialFen = chess.getHeaders()["FEN"] ?? CHESS_INITIAL_FEN;
  if (pgnInitialFen !== state.initialFen) {
    throw new Error("Chess state initial FEN does not match its PGN setup header.");
  }
  if (chess.fen() !== state.fen) throw new Error("Chess state FEN does not match its PGN history.");
  return chess;
}

function getMoveHistory(chess: Chess): ChessMoveRecord[] {
  return chess.history({ verbose: true }).map((move) => ({
    color: move.color,
    from: move.from,
    to: move.to,
    piece: move.piece,
    san: move.san,
    flags: move.flags,
    ...(move.captured ? { captured: move.captured } : {}),
    ...(move.promotion ? { promotion: move.promotion as ChessPromotion } : {}),
    before: move.before,
    after: move.after,
  }));
}

function createState(
  chess: Chess,
  playerIds: readonly [string, string],
  initialFen: string,
  claimedDrawReason: ChessDrawClaim | null = null,
): ChessState {
  const moveHistory = getMoveHistory(chess);
  const positionHistory = [initialFen, ...moveHistory.map((move) => move.after)];
  if (initialFen !== CHESS_INITIAL_FEN) {
    chess.setHeader("SetUp", "1");
    chess.setHeader("FEN", initialFen);
  }
  return {
    rulesVersion: CHESS_RULES_VERSION,
    playerIds,
    initialFen,
    fen: chess.fen(),
    pgn: chess.pgn(),
    moveHistory,
    positionHistory,
    lastMove: moveHistory.at(-1) ?? null,
    claimedDrawReason,
  };
}

function assertPlayers(players: readonly Player[]): asserts players is readonly [Player, Player] {
  if (players.length !== 2 || !players[0] || !players[1] || players[0].id === players[1].id) {
    throw new Error("Chess requires exactly two players with unique IDs.");
  }
}

export function createChessStateFromFen(fen: string, players: readonly Player[]): ChessState {
  assertPlayers(players);
  const chess = new Chess(fen);
  return createState(chess, [players[0].id, players[1].id], chess.fen());
}

export function createChessStateFromPgn(pgn: string, players: readonly Player[]): ChessState {
  assertPlayers(players);
  const chess = new Chess();
  chess.loadPgn(pgn);
  const headers = chess.getHeaders();
  const initialFen = headers["FEN"] ?? CHESS_INITIAL_FEN;
  return createState(chess, [players[0].id, players[1].id], initialFen);
}

function getResult(state: Readonly<ChessState>): GameResult | null {
  if (state.claimedDrawReason) return { type: "draw", reason: state.claimedDrawReason };
  const chess = loadChess(state);
  if (chess.isCheckmate()) {
    return { type: "win", winnerId: playerForColor(state, chess.turn() === "w" ? "b" : "w"), reason: "checkmate" };
  }
  if (chess.isStalemate()) return { type: "draw", reason: "stalemate" };
  if (chess.isInsufficientMaterial()) return { type: "draw", reason: "insufficient-material" };
  if (currentPositionCount(state.positionHistory) >= 5) return { type: "draw", reason: "fivefold-repetition" };
  if (halfmoveClock(state.fen) >= 150) return { type: "draw", reason: "seventy-five-move-rule" };
  return null;
}

function getLegalActions(state: Readonly<ChessState>, playerId: string): readonly ChessAction[] {
  if (getResult(state) || playerForColor(state, loadChess(state).turn()) !== playerId) return [];
  const chess = loadChess(state);
  const moves: ChessAction[] = chess.moves({ verbose: true }).map((move) => ({
    type: "move",
    from: move.from,
    to: move.to,
    ...(move.promotion ? { promotion: move.promotion as ChessPromotion } : {}),
  }));
  const claims: ChessAction[] = [];
  if (chess.isThreefoldRepetition()) claims.push({ type: "claim-draw", reason: "threefold-repetition" });
  if (chess.isDrawByFiftyMoves()) claims.push({ type: "claim-draw", reason: "fifty-move-rule" });
  return [...moves, ...claims];
}

function isActionLegal(state: Readonly<ChessState>, playerId: string, action: ChessAction): boolean {
  return getLegalActions(state, playerId).some((candidate) =>
    candidate.type === action.type &&
    (candidate.type === "claim-draw"
      ? action.type === "claim-draw" && candidate.reason === action.reason
      : action.type === "move" && candidate.from === action.from && candidate.to === action.to &&
        candidate.promotion === action.promotion),
  );
}

function applyAction(state: Readonly<ChessState>, playerId: string, action: ChessAction): ChessState {
  if (!isActionLegal(state, playerId, action)) throw new Error("Illegal chess action.");
  if (action.type === "claim-draw") {
    return { ...state, claimedDrawReason: action.reason };
  }
  const chess = loadChess(state);
  chess.move({
    from: action.from,
    to: action.to,
    ...(action.promotion ? { promotion: action.promotion } : {}),
  });
  return createState(chess, state.playerIds, state.initialFen);
}

function getStartingPlayerId(state: Readonly<ChessState>, players: readonly Player[]): string {
  const playerId = playerForColor(state, loadChess(state).turn());
  if (!players.some((player) => player.id === playerId)) throw new Error("Chess starting side is not mapped to a session player.");
  return playerId;
}

function getNextPlayerId(state: Readonly<ChessState>, currentPlayerId: string): string {
  const chess = loadChess(state);
  const nextPlayerId = playerForColor(state, chess.turn());
  if (nextPlayerId === currentPlayerId) throw new Error("Chess move did not advance the active side.");
  return nextPlayerId;
}

function validateState(value: unknown): value is ChessState {
  if (!isRecord(value)) return false;
  const playerIds = value["playerIds"];
  const moveHistory = value["moveHistory"];
  const positionHistory = value["positionHistory"];
  if (value["rulesVersion"] !== CHESS_RULES_VERSION ||
      !Array.isArray(playerIds) || playerIds.length !== 2 ||
      typeof playerIds[0] !== "string" || typeof playerIds[1] !== "string" || playerIds[0] === playerIds[1] ||
      typeof value["initialFen"] !== "string" || typeof value["fen"] !== "string" ||
      typeof value["pgn"] !== "string" || !Array.isArray(moveHistory) || !Array.isArray(positionHistory) ||
      !positionHistory.every((fen) => typeof fen === "string") ||
      !(value["claimedDrawReason"] === null || value["claimedDrawReason"] === "threefold-repetition" ||
        value["claimedDrawReason"] === "fifty-move-rule")) return false;
  try {
    const chess = loadChess(value as unknown as ChessState);
    const expectedHistory = getMoveHistory(chess);
    const expectedPositions = [value["initialFen"], ...expectedHistory.map((move) => move.after)];
    if (JSON.stringify(expectedHistory) !== JSON.stringify(moveHistory)) return false;
    if (value["claimedDrawReason"] === "threefold-repetition" && !chess.isThreefoldRepetition()) return false;
    if (value["claimedDrawReason"] === "fifty-move-rule" && !chess.isDrawByFiftyMoves()) return false;
    if (JSON.stringify(expectedPositions) !== JSON.stringify(positionHistory)) return false;
    const expectedLastMove = expectedHistory.at(-1) ?? null;
    return JSON.stringify(expectedLastMove) === JSON.stringify(value["lastMove"]);
  } catch {
    return false;
  }
}

export interface ChessPieceView {
  readonly square: ChessSquare;
  readonly type: ChessPieceSymbol;
  readonly color: ChessColor;
}

export interface ChessPositionStatus {
  readonly turn: ChessColor;
  readonly isCheck: boolean;
  readonly checkSquare: ChessSquare | null;
  readonly canClaimThreefold: boolean;
  readonly canClaimFiftyMove: boolean;
}

export function getChessBoardView(state: Readonly<ChessState>): readonly (readonly (ChessPieceView | null)[])[] {
  return loadChess(state).board().map((row) => row.map((piece) => piece ? ({
    square: piece.square,
    type: piece.type,
    color: piece.color,
  }) : null));
}

export function getChessPositionStatus(state: Readonly<ChessState>): ChessPositionStatus {
  const chess = loadChess(state);
  const turn = chess.turn();
  const checkedKing = chess.isCheck()
    ? chess.board().flat().find((piece) => piece?.type === "k" && piece.color === turn)
    : null;
  return {
    turn,
    isCheck: chess.isCheck(),
    checkSquare: checkedKing?.square ?? null,
    canClaimThreefold: chess.isThreefoldRepetition(),
    canClaimFiftyMove: chess.isDrawByFiftyMoves(),
  };
}

export const chessEngine = {
  createInitialState(players: readonly Player[]): ChessState {
    assertPlayers(players);
    const chess = new Chess();
    return createState(chess, [players[0].id, players[1].id], chess.fen());
  },
  getLegalActions,
  isActionLegal,
  applyAction,
  getResult,
  getStartingPlayerId,
  getNextPlayerId,
  validateState,
};

export const chessModule: GameModule<ChessState, ChessAction> = {
  definition: {
    id: "chess",
    pack: "board-games",
    nameKey: "games.chess.name",
    descriptionKey: "games.chess.description",
    minPlayers: 2,
    maxPlayers: 2,
    estimatedMinutes: 25,
    tags: ["classic", "strategy", "board-game"],
  },
  engine: chessEngine,
};
