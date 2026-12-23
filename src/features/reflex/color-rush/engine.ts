import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";

export interface ColorRushState {
  readonly maxRounds: number;
  readonly rounds: Readonly<Record<string, number>>;
  readonly scores: Readonly<Record<string, number>>;
  readonly correctAnswers: Readonly<Record<string, number>>;
  readonly bestTimes: Readonly<Record<string, number | null>>;
  readonly totalTimes: Readonly<Record<string, number>>;
}
export interface ColorRushAction {
  readonly type: "answer";
  readonly correct: boolean;
  readonly responseMs: number;
}

export function scoreColorAnswer(correct: boolean, responseMs: number): number {
  if (!correct || !Number.isSafeInteger(responseMs) || responseMs <= 0 || responseMs > 5000) return 0;
  if (responseMs <= 500) return 5;
  if (responseMs <= 1000) return 4;
  if (responseMs <= 1500) return 3;
  if (responseMs <= 2500) return 2;
  return 1;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function validateState(value: unknown): value is ColorRushState {
  if (!isRecord(value) || value["maxRounds"] !== 5) return false;
  const maps = ["rounds", "scores", "correctAnswers", "bestTimes", "totalTimes"].map((key) => value[key]);
  if (!maps.every(isRecord)) return false;
  const [rounds, scores, correct, best, total] = maps as Record<string, unknown>[];
  const ids = Object.keys(rounds!);
  if (ids.length !== 2 || maps.some((map) => Object.keys(map as object).length !== 2)) return false;
  return ids.every((id) => {
    const round = rounds![id];
    const score = scores![id];
    const correctCount = correct![id];
    const bestTime = best![id];
    const totalTime = total![id];
    return Number.isSafeInteger(round) && (round as number) >= 0 && (round as number) <= 5 &&
      Number.isSafeInteger(score) && (score as number) >= 0 && (score as number) <= 25 &&
      Number.isSafeInteger(correctCount) && (correctCount as number) >= 0 && (correctCount as number) <= 5 &&
      (bestTime === null || (Number.isSafeInteger(bestTime) && (bestTime as number) > 0 && (bestTime as number) <= 5000)) &&
      Number.isSafeInteger(totalTime) && (totalTime as number) >= 0 && (totalTime as number) <= (round as number) * 5000 &&
      (correctCount as number) <= (round as number) && (score as number) <= (correctCount as number) * 5 &&
      (bestTime === null ? (correctCount as number) === 0 : (correctCount as number) > 0 && (bestTime as number) <= (totalTime as number));
  });
}

export const colorRushEngine: GameEngine<ColorRushState, ColorRushAction> = {
  createInitialState(players: readonly Player[]) {
    if (players.length !== 2) throw new RangeError("Color Rush requires exactly two players.");
    return {
      maxRounds: 5,
      rounds: Object.fromEntries(players.map((player) => [player.id, 0])),
      scores: Object.fromEntries(players.map((player) => [player.id, 0])),
      correctAnswers: Object.fromEntries(players.map((player) => [player.id, 0])),
      bestTimes: Object.fromEntries(players.map((player) => [player.id, null])),
      totalTimes: Object.fromEntries(players.map((player) => [player.id, 0])),
    };
  },
  getLegalActions(state, playerId) {
    if (!(playerId in state.rounds) || state.rounds[playerId]! >= state.maxRounds) return [];
    return [{ type: "answer", correct: false, responseMs: 1 }];
  },
  isActionLegal(state, playerId, action) {
    return action.type === "answer" &&
      typeof action.correct === "boolean" &&
      playerId in state.rounds &&
      state.rounds[playerId]! < state.maxRounds &&
      Number.isSafeInteger(action.responseMs) &&
      action.responseMs > 0 &&
      action.responseMs <= 5000;
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Color Rush action.");
    const points = scoreColorAnswer(action.correct, action.responseMs);
    const previousBest = state.bestTimes[playerId]!;
    return {
      ...state,
      rounds: { ...state.rounds, [playerId]: state.rounds[playerId]! + 1 },
      scores: { ...state.scores, [playerId]: state.scores[playerId]! + points },
      correctAnswers: { ...state.correctAnswers, [playerId]: state.correctAnswers[playerId]! + (action.correct ? 1 : 0) },
      bestTimes: { ...state.bestTimes, [playerId]: action.correct ? (previousBest === null ? action.responseMs : Math.min(previousBest, action.responseMs)) : previousBest },
      totalTimes: { ...state.totalTimes, [playerId]: state.totalTimes[playerId]! + action.responseMs },
    };
  },
  getResult(state) {
    const playerIds = Object.keys(state.rounds);
    if (!playerIds.every((id) => state.rounds[id]! >= state.maxRounds)) return null;
    const [first, second] = playerIds as [string, string];
    const firstScore = state.scores[first]!;
    const secondScore = state.scores[second]!;
    if (firstScore === secondScore) return { type: "draw", reason: "equal-color-rush-score" };
    return { type: "win", winnerId: firstScore > secondScore ? first : second, reason: "highest-color-rush-score" };
  },
  validateState,
};

export const colorRushModule: GameModule<ColorRushState, ColorRushAction> = {
  definition: {
    id: "color-rush", pack: "reflex", nameKey: "colorRush",
    descriptionKey: "colorRushSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 2, tags: ["color", "reaction", "speed"],
  },
  engine: colorRushEngine,
};
