import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";
import { assertTwoPlayers, isRecord, otherPlayerId } from "../shared";

export const DOTS_BOXES_SIZE = 4;
export type EdgeOrientation = "horizontal" | "vertical";

export interface DotsAndBoxesState {
  readonly horizontal: readonly (readonly boolean[])[];
  readonly vertical: readonly (readonly boolean[])[];
  readonly owners: readonly (readonly (string | null)[])[];
  readonly scores: Readonly<Record<string, number>>;
  readonly moveCount: number;
  readonly lastCompletedBoxes: number;
}

export interface DotsAndBoxesAction {
  readonly type: "draw-edge";
  readonly orientation: EdgeOrientation;
  readonly row: number;
  readonly column: number;
}

function edgeExists(state: DotsAndBoxesState, orientation: EdgeOrientation, row: number, column: number): boolean {
  return orientation === "horizontal"
    ? state.horizontal[row]?.[column] === true
    : state.vertical[row]?.[column] === true;
}

function completedBoxes(state: DotsAndBoxesState, action: DotsAndBoxesAction): readonly [number, number][] {
  const boxes: [number, number][] = [];
  for (let row = 0; row < DOTS_BOXES_SIZE; row += 1) {
    for (let column = 0; column < DOTS_BOXES_SIZE; column += 1) {
      if (state.owners[row]?.[column]) continue;
      const top = state.horizontal[row]?.[column] || (action.orientation === "horizontal" && action.row === row && action.column === column);
      const bottom = state.horizontal[row + 1]?.[column] || (action.orientation === "horizontal" && action.row === row + 1 && action.column === column);
      const left = state.vertical[row]?.[column] || (action.orientation === "vertical" && action.row === row && action.column === column);
      const right = state.vertical[row]?.[column + 1] || (action.orientation === "vertical" && action.row === row && action.column === column + 1);
      if (top && bottom && left && right) boxes.push([row, column]);
    }
  }
  return boxes;
}

function validateState(value: unknown): value is DotsAndBoxesState {
  if (!isRecord(value) || !Array.isArray(value["horizontal"]) || !Array.isArray(value["vertical"]) ||
      !Array.isArray(value["owners"]) || !isRecord(value["scores"])) return false;
  const horizontal = value["horizontal"];
  const vertical = value["vertical"];
  const owners = value["owners"];
  if (horizontal.length !== DOTS_BOXES_SIZE + 1 || vertical.length !== DOTS_BOXES_SIZE ||
      owners.length !== DOTS_BOXES_SIZE) return false;
  if (!horizontal.every((row) => Array.isArray(row) && row.length === DOTS_BOXES_SIZE && row.every((edge) => typeof edge === "boolean")) ||
      !vertical.every((row) => Array.isArray(row) && row.length === DOTS_BOXES_SIZE + 1 && row.every((edge) => typeof edge === "boolean")) ||
      !owners.every((row) => Array.isArray(row) && row.length === DOTS_BOXES_SIZE && row.every((owner) => owner === null || (typeof owner === "string" && owner.length > 0)))) return false;
  const edgeCount = horizontal.flat().filter(Boolean).length + vertical.flat().filter(Boolean).length;
  const ownedCount = owners.flat().filter((owner) => owner !== null).length;
  const scoreEntries = Object.entries(value["scores"]);
  const scoreIds = scoreEntries.map(([id]) => id);
  const scoreTotal = scoreEntries.reduce((total, [, score]) => total + (typeof score === "number" ? score : Number.NaN), 0);
  if (scoreEntries.length !== 2 || scoreIds.some((id) => id.trim().length === 0) ||
      new Set(scoreIds).size !== 2 ||
      !scoreEntries.every(([, score]) => Number.isSafeInteger(score) && (score as number) >= 0)) return false;
  for (let row = 0; row < DOTS_BOXES_SIZE; row += 1) {
    for (let column = 0; column < DOTS_BOXES_SIZE; column += 1) {
      const owner = owners[row]?.[column];
      const hasAllEdges = Boolean(horizontal[row]?.[column] && horizontal[row + 1]?.[column] &&
        vertical[row]?.[column] && vertical[row]?.[column + 1]);
      if (owner !== null && (!scoreIds.includes(owner as string) || !hasAllEdges)) return false;
      if (hasAllEdges && owner === null) return false;
    }
  }
  const actualScores = new Map<string, number>();
  for (const owner of owners.flat()) if (owner) actualScores.set(owner, (actualScores.get(owner) ?? 0) + 1);
  return Number.isSafeInteger(value["moveCount"]) && value["moveCount"] === edgeCount && edgeCount <= 40 &&
    Number.isSafeInteger(value["lastCompletedBoxes"]) && (value["lastCompletedBoxes"] as number) >= 0 &&
    (value["lastCompletedBoxes"] as number) <= 2 &&
    (edgeCount > 0 || value["lastCompletedBoxes"] === 0) &&
    (edgeCount < 40 || ownedCount === DOTS_BOXES_SIZE * DOTS_BOXES_SIZE) &&
    Number.isSafeInteger(scoreTotal) && scoreTotal === ownedCount &&
    scoreEntries.every(([id, score]) => (actualScores.get(id) ?? 0) === score);
}

export const dotsAndBoxesEngine: GameEngine<DotsAndBoxesState, DotsAndBoxesAction> = {
  createInitialState(players: readonly Player[]) {
    assertTwoPlayers(players, "Dots & Boxes");
    return {
      horizontal: Array.from({ length: DOTS_BOXES_SIZE + 1 }, () => Array.from({ length: DOTS_BOXES_SIZE }, () => false)),
      vertical: Array.from({ length: DOTS_BOXES_SIZE }, () => Array.from({ length: DOTS_BOXES_SIZE + 1 }, () => false)),
      owners: Array.from({ length: DOTS_BOXES_SIZE }, () => Array.from({ length: DOTS_BOXES_SIZE }, () => null)),
      scores: Object.fromEntries(players.map((player) => [player.id, 0])),
      moveCount: 0,
      lastCompletedBoxes: 0,
    };
  },
  getLegalActions(state, playerId) {
    if (!validateState(state) || !Object.hasOwn(state.scores, playerId) || state.moveCount >= 40) return [];
    const actions: DotsAndBoxesAction[] = [];
    for (let row = 0; row <= DOTS_BOXES_SIZE; row += 1) {
      for (let column = 0; column < DOTS_BOXES_SIZE; column += 1) {
        if (!state.horizontal[row]?.[column]) actions.push({ type: "draw-edge", orientation: "horizontal", row, column });
      }
    }
    for (let row = 0; row < DOTS_BOXES_SIZE; row += 1) {
      for (let column = 0; column <= DOTS_BOXES_SIZE; column += 1) {
        if (!state.vertical[row]?.[column]) actions.push({ type: "draw-edge", orientation: "vertical", row, column });
      }
    }
    return actions;
  },
  isActionLegal(state, _playerId, action) {
    if (!validateState(state) || action.type !== "draw-edge" || !Object.hasOwn(state.scores, _playerId) || !Number.isSafeInteger(action.row) || !Number.isSafeInteger(action.column)) return false;
    const inBounds = action.orientation === "horizontal"
      ? action.row >= 0 && action.row <= DOTS_BOXES_SIZE && action.column >= 0 && action.column < DOTS_BOXES_SIZE
      : action.orientation === "vertical" && action.row >= 0 && action.row < DOTS_BOXES_SIZE && action.column >= 0 && action.column <= DOTS_BOXES_SIZE;
    return inBounds && !edgeExists(state, action.orientation, action.row, action.column) && state.moveCount < 40;
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Dots & Boxes edge.");
    const horizontal = state.horizontal.map((row) => [...row]);
    const vertical = state.vertical.map((row) => [...row]);
    if (action.orientation === "horizontal") horizontal[action.row]![action.column] = true;
    else vertical[action.row]![action.column] = true;
    const nextState: DotsAndBoxesState = {
      ...state, horizontal, vertical, moveCount: state.moveCount + 1, lastCompletedBoxes: 0,
    };
    const completed = completedBoxes(nextState, action);
    const owners = nextState.owners.map((row) => [...row]);
    for (const [row, column] of completed) owners[row]![column] = playerId;
    return {
      ...nextState,
      owners,
      scores: { ...state.scores, [playerId]: state.scores[playerId]! + completed.length },
      lastCompletedBoxes: completed.length,
    };
  },
  getResult(state) {
    if (state.moveCount < 40) return null;
    const [first, second] = Object.keys(state.scores);
    if (!first || !second) return null;
    if (state.scores[first] === state.scores[second]) return { type: "draw", reason: "equal-boxes" };
    return { type: "win", winnerId: state.scores[first]! > state.scores[second]! ? first : second, reason: "most-boxes" };
  },
  getNextPlayerId(state, currentPlayerId, players) {
    return state.lastCompletedBoxes > 0 ? currentPlayerId : otherPlayerId(players, currentPlayerId);
  },
  validateState,
};

export const dotsAndBoxesModule: GameModule<DotsAndBoxesState, DotsAndBoxesAction> = {
  definition: {
    id: "dots-and-boxes", pack: "strategy", nameKey: "dotsAndBoxes",
    descriptionKey: "dotsAndBoxesSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 8, tags: ["strategy", "territory", "classic"],
  },
  engine: dotsAndBoxesEngine,
};
