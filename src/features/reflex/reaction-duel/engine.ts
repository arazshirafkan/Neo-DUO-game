import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";

export interface ReactionDuelState {
  readonly maxAttempts: number;
  readonly attempts: Readonly<Record<string, number>>;
  readonly scores: Readonly<Record<string, number>>;
  readonly bestTimes: Readonly<Record<string, number | null>>;
  readonly totalTimes: Readonly<Record<string, number>>;
  readonly falseStarts: Readonly<Record<string, number>>;
}
export interface ReactionDuelAction {
  readonly type: "record-reaction";
  readonly milliseconds: number;
  readonly falseStart: boolean;
}

export function scoreReaction(milliseconds: number): number {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0 || milliseconds > 60_000) return 0;
  if (milliseconds < 150) return 5;
  if (milliseconds < 200) return 4;
  if (milliseconds < 250) return 3;
  if (milliseconds < 350) return 2;
  return 1;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateState(value: unknown): value is ReactionDuelState {
  if (!isRecord(value) || value["maxAttempts"] !== 5) return false;
  const attempts = value["attempts"];
  const scores = value["scores"];
  const bestTimes = value["bestTimes"];
  const totalTimes = value["totalTimes"];
  const falseStarts = value["falseStarts"];
  if (!isRecord(attempts) || !isRecord(scores) || !isRecord(bestTimes) ||
      !isRecord(totalTimes) || !isRecord(falseStarts)) return false;
  const ids = Object.keys(attempts);
  const maps = [scores, bestTimes, totalTimes, falseStarts];
  if (ids.length !== 2 || maps.some((map) => Object.keys(map).length !== 2) ||
      !ids.every((id) => maps.every((map) => id in map))) return false;
  return ids.every((id) => {
    const attemptCount = attempts[id];
    const score = scores[id];
    const best = bestTimes[id];
    const total = totalTimes[id];
    const falseStartCount = falseStarts[id];
    return Number.isSafeInteger(attemptCount) && (attemptCount as number) >= 0 && (attemptCount as number) <= 5 &&
      Number.isFinite(score) && (score as number) >= 0 && (score as number) <= 25 &&
      (best === null || (typeof best === "number" && Number.isFinite(best) && best > 0 && best <= 60_000)) &&
      Number.isFinite(total) && (total as number) >= 0 && (total as number) <= 300_000 &&
      Number.isSafeInteger(falseStartCount) && (falseStartCount as number) >= 0 &&
      (falseStartCount as number) <= (attemptCount as number);
  });
}

export const reactionDuelEngine: GameEngine<ReactionDuelState, ReactionDuelAction> = {
  createInitialState(players: readonly Player[]) {
    if (players.length !== 2) throw new RangeError("Reaction Duel requires exactly two players.");
    const attempts: Record<string, number> = {};
    const scores: Record<string, number> = {};
    const bestTimes: Record<string, number | null> = {};
    const totalTimes: Record<string, number> = {};
    const falseStarts: Record<string, number> = {};
    for (const player of players) {
      attempts[player.id] = 0;
      scores[player.id] = 0;
      bestTimes[player.id] = null;
      totalTimes[player.id] = 0;
      falseStarts[player.id] = 0;
    }
    return { maxAttempts: 5, attempts, scores, bestTimes, totalTimes, falseStarts };
  },
  getLegalActions(state, playerId) {
    if (!(playerId in state.attempts) || state.attempts[playerId]! >= state.maxAttempts) return [];
    return [{ type: "record-reaction", milliseconds: 0, falseStart: false }];
  },
  isActionLegal(state, playerId, action) {
    return action.type === "record-reaction" &&
      playerId in state.attempts &&
      state.attempts[playerId]! < state.maxAttempts &&
      Number.isFinite(action.milliseconds) &&
      action.milliseconds >= 0 && action.milliseconds <= 60_000 &&
      typeof action.falseStart === "boolean" &&
      (action.falseStart ? action.milliseconds === 0 : action.milliseconds > 0);
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Reaction Duel action.");
    const earned = action.falseStart ? 0 : scoreReaction(action.milliseconds);
    const previousBest = state.bestTimes[playerId] ?? Number.POSITIVE_INFINITY;
    return {
      ...state,
      attempts: { ...state.attempts, [playerId]: state.attempts[playerId]! + 1 },
      scores: { ...state.scores, [playerId]: state.scores[playerId]! + earned },
      bestTimes: {
        ...state.bestTimes,
        [playerId]: action.falseStart ? state.bestTimes[playerId]! : Math.min(previousBest, action.milliseconds),
      },
      totalTimes: { ...state.totalTimes, [playerId]: state.totalTimes[playerId]! + (action.falseStart ? 0 : action.milliseconds) },
      falseStarts: { ...state.falseStarts, [playerId]: state.falseStarts[playerId]! + (action.falseStart ? 1 : 0) },
    };
  },
  getResult(state) {
    const playerIds = Object.keys(state.attempts);
    if (!playerIds.every((id) => state.attempts[id]! >= state.maxAttempts)) return null;
    const [first, second] = playerIds as [string, string];
    const firstScore = state.scores[first]!;
    const secondScore = state.scores[second]!;
    if (firstScore === secondScore) return { type: "draw", reason: "equal-score" };
    return { type: "win", winnerId: firstScore > secondScore ? first : second, reason: "higher-reaction-score" };
  },
  validateState,
};

export const reactionDuelModule: GameModule<ReactionDuelState, ReactionDuelAction> = {
  definition: {
    id: "reaction-duel", pack: "reflex", nameKey: "reactionDuel",
    descriptionKey: "reactionDuelSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 2, tags: ["reaction", "speed", "local-multiplayer"],
  },
  engine: reactionDuelEngine,
};
