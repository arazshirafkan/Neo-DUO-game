import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";

export interface MemoryFlashState {
  readonly maxRounds: number;
  readonly rounds: Readonly<Record<string, number>>;
  readonly scores: Readonly<Record<string, number>>;
  readonly bestLevel: Readonly<Record<string, number>>;
}
export interface MemoryFlashAction {
  readonly type: "complete-sequence";
  readonly length: number;
  readonly correct: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function validateState(value: unknown): value is MemoryFlashState {
  if (!isRecord(value) || value["maxRounds"] !== 3) return false;
  const rounds = value["rounds"];
  const scores = value["scores"];
  const best = value["bestLevel"];
  if (!isRecord(rounds) || !isRecord(scores) || !isRecord(best)) return false;
  const ids = Object.keys(rounds);
  if (ids.length !== 2 || [scores, best].some((map) => Object.keys(map).length !== 2)) return false;
  return ids.every((id) => {
    const round = rounds[id];
    const score = scores[id];
    const level = best[id];
    return Number.isSafeInteger(round) && (round as number) >= 0 && (round as number) <= 3 &&
      Number.isSafeInteger(score) && (score as number) >= 0 && (score as number) <= 12 &&
      Number.isSafeInteger(level) && (level as number) >= 0 && (level as number) <= 5 &&
      (score as number) <= ((round as number) * 3) + (((round as number) * ((round as number) - 1)) / 2);
  });
}

export const memoryFlashEngine: GameEngine<MemoryFlashState, MemoryFlashAction> = {
  createInitialState(players: readonly Player[]) {
    if (players.length !== 2) throw new RangeError("Memory Flash requires exactly two players.");
    return {
      maxRounds: 3,
      rounds: Object.fromEntries(players.map((player) => [player.id, 0])),
      scores: Object.fromEntries(players.map((player) => [player.id, 0])),
      bestLevel: Object.fromEntries(players.map((player) => [player.id, 0])),
    };
  },
  getLegalActions(state, playerId) {
    if (!(playerId in state.rounds) || state.rounds[playerId]! >= state.maxRounds) return [];
    return [{ type: "complete-sequence", length: 3 + state.rounds[playerId]!, correct: false }];
  },
  isActionLegal(state, playerId, action) {
    return action.type === "complete-sequence" &&
      typeof action.correct === "boolean" &&
      playerId in state.rounds &&
      state.rounds[playerId]! < state.maxRounds &&
      Number.isSafeInteger(action.length) &&
      action.length === 3 + state.rounds[playerId]!;
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Memory Flash action.");
    return {
      ...state,
      rounds: { ...state.rounds, [playerId]: state.rounds[playerId]! + 1 },
      scores: { ...state.scores, [playerId]: state.scores[playerId]! + (action.correct ? action.length : 0) },
      bestLevel: { ...state.bestLevel, [playerId]: action.correct ? Math.max(state.bestLevel[playerId]!, action.length) : state.bestLevel[playerId]! },
    };
  },
  getResult(state) {
    const ids = Object.keys(state.rounds);
    if (!ids.every((id) => state.rounds[id]! >= state.maxRounds)) return null;
    const [first, second] = ids as [string, string];
    const a = state.scores[first]!;
    const b = state.scores[second]!;
    if (a === b) return { type: "draw", reason: "equal-memory-score" };
    return { type: "win", winnerId: a > b ? first : second, reason: "highest-memory-score" };
  },
  validateState,
};

export const memoryFlashModule: GameModule<MemoryFlashState, MemoryFlashAction> = {
  definition: {
    id: "memory-flash", pack: "reflex", nameKey: "memoryFlash",
    descriptionKey: "memoryFlashSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 3, tags: ["memory", "pattern", "focus"],
  },
  engine: memoryFlashEngine,
};
