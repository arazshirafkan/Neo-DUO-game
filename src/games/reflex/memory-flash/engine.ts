import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";

export const MEMORY_SYMBOL_IDS = ["circle", "square", "triangle", "diamond"] as const;
export type MemorySymbolId = (typeof MEMORY_SYMBOL_IDS)[number];

export interface MemoryFlashState {
  readonly maxRounds: 3;
  readonly challengeIndex: number;
  readonly sequence: readonly MemorySymbolId[];
  readonly rounds: Readonly<Record<string, number>>;
  readonly scores: Readonly<Record<string, number>>;
  readonly bestLevel: Readonly<Record<string, number>>;
}

export interface MemoryFlashAction {
  readonly type: "complete-sequence";
  readonly sequence: readonly MemorySymbolId[];
}

export type RandomSource = () => number;

const legalSequenceCache = new Map<number, readonly MemoryFlashAction[]>();

function getLegalSequenceActions(length: number): readonly MemoryFlashAction[] {
  const cached = legalSequenceCache.get(length);
  if (cached) return cached;
  let sequences: MemorySymbolId[][] = [[]];
  for (let index = 0; index < length; index += 1) {
    sequences = sequences.flatMap((prefix) =>
      MEMORY_SYMBOL_IDS.map((symbol) => [...prefix, symbol]),
    );
  }
  const actions = sequences.map((sequence) => ({
    type: "complete-sequence" as const,
    sequence,
  }));
  legalSequenceCache.set(length, actions);
  return actions;
}

function randomIndex(length: number, random: RandomSource): number {
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError("Random source must return a finite number in [0, 1).");
  }
  return Math.floor(value * length);
}

export function createMemorySequence(length: number, random: RandomSource = Math.random): MemorySymbolId[] {
  return Array.from({ length }, () => MEMORY_SYMBOL_IDS[randomIndex(MEMORY_SYMBOL_IDS.length, random)]!);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasTwoPlayerMaps(state: Record<string, unknown>): boolean {
  const roundsValue = state["rounds"];
  const scoresValue = state["scores"];
  const bestLevelValue = state["bestLevel"];
  if (!isRecord(roundsValue) || !isRecord(scoresValue) || !isRecord(bestLevelValue)) return false;
  const rounds = roundsValue;
  const scores = scoresValue;
  const bestLevel = bestLevelValue;
  const ids = Object.keys(rounds);
  if (ids.length !== 2 || [scores, bestLevel].some((map) => Object.keys(map).length !== 2)) return false;
  return ids.every((id) => Object.hasOwn(scores, id) && Object.hasOwn(bestLevel, id) &&
    Number.isSafeInteger(rounds[id]) && (rounds[id] as number) >= 0 && (rounds[id] as number) <= 3 &&
    Number.isSafeInteger(scores[id]) && (scores[id] as number) >= 0 && (scores[id] as number) <= 12 &&
    Number.isSafeInteger(bestLevel[id]) && (bestLevel[id] as number) >= 0 && (bestLevel[id] as number) <= 5 &&
    (scores[id] as number) <= ((rounds[id] as number) * 3) + (((rounds[id] as number) * ((rounds[id] as number) - 1)) / 2),
  ) && Math.max(...ids.map((id) => rounds[id] as number)) - Math.min(...ids.map((id) => rounds[id] as number)) <= 1;
}

export function createMemoryFlashEngine(random: RandomSource = Math.random): GameEngine<MemoryFlashState, MemoryFlashAction> {
  return {
    createInitialState(players: readonly Player[]) {
      if (players.length !== 2) throw new RangeError("Memory Flash requires exactly two players.");
      return {
        maxRounds: 3,
        challengeIndex: 0,
        sequence: createMemorySequence(3, random),
        rounds: Object.fromEntries(players.map((player) => [player.id, 0])),
        scores: Object.fromEntries(players.map((player) => [player.id, 0])),
        bestLevel: Object.fromEntries(players.map((player) => [player.id, 0])),
      };
    },
    getLegalActions(state, playerId) {
      if (!(playerId in state.rounds) || state.rounds[playerId]! >= state.maxRounds) return [];
      return getLegalSequenceActions(state.sequence.length);
    },
    isActionLegal(state, playerId, action) {
      return action.type === "complete-sequence" &&
        playerId in state.rounds &&
        state.rounds[playerId]! < state.maxRounds &&
        Array.isArray(action.sequence) &&
        action.sequence.length === state.sequence.length &&
        action.sequence.every((symbol) => MEMORY_SYMBOL_IDS.includes(symbol));
    },
    applyAction(state, playerId, action) {
      if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Memory Flash action.");
      const correct = action.sequence.length === state.sequence.length &&
        action.sequence.every((symbol, index) => symbol === state.sequence[index]);
      const rounds = { ...state.rounds, [playerId]: state.rounds[playerId]! + 1 };
      const scores = { ...state.scores, [playerId]: state.scores[playerId]! + (correct ? state.sequence.length : 0) };
      const bestLevel = {
        ...state.bestLevel,
        [playerId]: correct ? Math.max(state.bestLevel[playerId]!, state.sequence.length) : state.bestLevel[playerId]!,
      };
      const pairedRoundComplete = Object.keys(rounds).every((id) => rounds[id]! > state.challengeIndex);
      const challengeIndex = pairedRoundComplete ? state.challengeIndex + 1 : state.challengeIndex;
      return {
        ...state,
        challengeIndex,
        sequence: pairedRoundComplete && challengeIndex < state.maxRounds
          ? createMemorySequence(3 + challengeIndex, random)
          : state.sequence,
        rounds,
        scores,
        bestLevel,
      };
    },
    getResult(state) {
      const ids = Object.keys(state.rounds);
      if (ids.length !== 2 || !ids.every((id) => state.rounds[id] === state.maxRounds)) return null;
      const [first, second] = ids as [string, string];
      const firstScore = state.scores[first]!;
      const secondScore = state.scores[second]!;
      if (firstScore === secondScore) return { type: "draw", reason: "equal-memory-score" };
      return { type: "win", winnerId: firstScore > secondScore ? first : second, reason: "highest-memory-score" };
    },
    validateState(value): value is MemoryFlashState {
      if (!isRecord(value)) return false;
      const challengeIndex = value["challengeIndex"];
      const sequence = value["sequence"];
      if (value["maxRounds"] !== 3 || !Number.isSafeInteger(challengeIndex) ||
          (challengeIndex as number) < 0 || (challengeIndex as number) > 3 ||
          !Array.isArray(sequence) ||
          !sequence.every((symbol) => typeof symbol === "string" && MEMORY_SYMBOL_IDS.includes(symbol as MemorySymbolId)) ||
          sequence.length !== Math.min(3 + (challengeIndex as number), 5) || !hasTwoPlayerMaps(value)) return false;
      const rounds = value["rounds"] as Record<string, number>;
      return challengeIndex === Math.min(...Object.values(rounds));
    },
  };
}

export const memoryFlashEngine = createMemoryFlashEngine();

export const memoryFlashModule: GameModule<MemoryFlashState, MemoryFlashAction> = {
  definition: {
    id: "memory-flash", pack: "reflex", nameKey: "memoryFlash",
    descriptionKey: "memoryFlashSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 3, tags: ["memory", "pattern", "focus"],
  },
  engine: memoryFlashEngine,
};
