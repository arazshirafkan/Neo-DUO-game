import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";

export interface SpeedClickState {
  readonly maxRounds: number;
  readonly rounds: Readonly<Record<string, number>>;
  readonly totalClicks: Readonly<Record<string, number>>;
  readonly bestRound: Readonly<Record<string, number>>;
}
export interface SpeedClickAction {
  readonly type: "record-round";
  readonly clicks: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateState(value: unknown): value is SpeedClickState {
  if (!isRecord(value) || value["maxRounds"] !== 3) return false;
  const rounds = value["rounds"];
  const totalClicks = value["totalClicks"];
  const bestRound = value["bestRound"];
  if (!isRecord(rounds) || !isRecord(totalClicks) || !isRecord(bestRound)) return false;
  const ids = Object.keys(rounds);
  if (ids.length !== 2 || [totalClicks, bestRound].some((map) => Object.keys(map).length !== 2)) return false;
  return ids.every((id) => {
    const round = rounds[id];
    const total = totalClicks[id];
    const best = bestRound[id];
    return Number.isSafeInteger(round) && (round as number) >= 0 && (round as number) <= 3 &&
      Number.isSafeInteger(total) && (total as number) >= 0 && (total as number) <= 3000 &&
      Number.isSafeInteger(best) && (best as number) >= 0 && (best as number) <= 1000 &&
      (best as number) <= (total as number) && (total as number) <= (round as number) * 1000 &&
      ((round as number) > 0 || ((total as number) === 0 && (best as number) === 0));
  });
}

export const speedClickEngine: GameEngine<SpeedClickState, SpeedClickAction> = {
  createInitialState(players: readonly Player[]) {
    if (players.length !== 2) throw new RangeError("Speed Click requires exactly two players.");
    const rounds = Object.fromEntries(players.map((player) => [player.id, 0]));
    const totalClicks = Object.fromEntries(players.map((player) => [player.id, 0]));
    const bestRound = Object.fromEntries(players.map((player) => [player.id, 0]));
    return { maxRounds: 3, rounds, totalClicks, bestRound };
  },
  getLegalActions(state, playerId) {
    if (!(playerId in state.rounds) || state.rounds[playerId]! >= state.maxRounds) return [];
    return [{ type: "record-round", clicks: 0 }];
  },
  isActionLegal(state, playerId, action) {
    return action.type === "record-round" &&
      playerId in state.rounds &&
      state.rounds[playerId]! < state.maxRounds &&
      Number.isSafeInteger(action.clicks) &&
      action.clicks >= 0 &&
      action.clicks <= 1000;
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Speed Click action.");
    return {
      ...state,
      rounds: { ...state.rounds, [playerId]: state.rounds[playerId]! + 1 },
      totalClicks: { ...state.totalClicks, [playerId]: state.totalClicks[playerId]! + action.clicks },
      bestRound: { ...state.bestRound, [playerId]: Math.max(state.bestRound[playerId]!, action.clicks) },
    };
  },
  getResult(state) {
    const playerIds = Object.keys(state.rounds);
    if (!playerIds.every((id) => state.rounds[id]! >= state.maxRounds)) return null;
    const [first, second] = playerIds as [string, string];
    const firstScore = state.totalClicks[first]!;
    const secondScore = state.totalClicks[second]!;
    if (firstScore === secondScore) return { type: "draw", reason: "equal-click-count" };
    return { type: "win", winnerId: firstScore > secondScore ? first : second, reason: "most-clicks" };
  },
  validateState,
};

export const speedClickModule: GameModule<SpeedClickState, SpeedClickAction> = {
  definition: {
    id: "speed-click", pack: "reflex", nameKey: "speedClick",
    descriptionKey: "speedClickSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 2, tags: ["speed", "clicking", "local-multiplayer"],
  },
  engine: speedClickEngine,
};
