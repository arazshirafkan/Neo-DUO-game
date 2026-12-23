import type { GameEngine, GameModule } from "../../../platform/games/game-types";
import { createMathChallenge, createPatternChallenge, type TimedChallenge } from "./challenge-generators";

export interface TimedChallengeState {
  readonly maxRounds: 5;
  readonly challengeIndex: number;
  readonly challenge: TimedChallenge;
  readonly rounds: Readonly<Record<string, number>>;
  readonly scores: Readonly<Record<string, number>>;
  readonly correctAnswers: Readonly<Record<string, number>>;
  readonly bestTimes: Readonly<Record<string, number | null>>;
  readonly totalTimes: Readonly<Record<string, number>>;
}

export interface TimedChallengeAction {
  readonly type: "answer";
  readonly optionId: string | null;
  readonly responseMs: number;
}

export function scoreTimedAnswer(correct: boolean, responseMs: number): number {
  if (!correct || !Number.isSafeInteger(responseMs) || responseMs <= 0 || responseMs > 5_000) return 0;
  if (responseMs <= 500) return 5;
  if (responseMs <= 1_000) return 4;
  if (responseMs <= 1_500) return 3;
  if (responseMs <= 2_500) return 2;
  return 1;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTimedChallenge(value: unknown): value is TimedChallenge {
  if (!isRecord(value)) return false;
  const prompt = value["prompt"];
  const answerId = value["answerId"];
  const options = value["options"];
  if (typeof prompt !== "string" || prompt.length === 0 ||
      typeof answerId !== "string" || !Array.isArray(options) || options.length !== 4) return false;
  const ids = options.map((option) => isRecord(option) ? option["id"] : undefined);
  if (!ids.every((id): id is string => typeof id === "string" && id.length > 0) || new Set(ids).size !== 4) return false;
  if (!ids.includes(answerId)) return false;
  return options.every((option) =>
    isRecord(option) && typeof option["id"] === "string" && typeof option["label"] === "string" &&
    (option["color"] === undefined || typeof option["color"] === "string"),
  );
}

function hasTwoPlayerMaps(state: Record<string, unknown>): boolean {
  const roundsValue = state["rounds"];
  const scoresValue = state["scores"];
  const correctValue = state["correctAnswers"];
  const bestValue = state["bestTimes"];
  const totalValue = state["totalTimes"];
  if (!isRecord(roundsValue) || !isRecord(scoresValue) || !isRecord(correctValue) ||
      !isRecord(bestValue) || !isRecord(totalValue)) return false;
  const rounds = roundsValue;
  const scores = scoresValue;
  const correct = correctValue;
  const best = bestValue;
  const total = totalValue;
  const maps = [rounds, scores, correct, best, total];
  const ids = Object.keys(rounds);
  if (ids.length !== 2 || maps.some((map) => Object.keys(map).length !== 2)) return false;
  if (!ids.every((id) => maps.every((map) => Object.hasOwn(map, id)))) return false;
  if (!ids.every((id) => {
    const round = rounds[id];
    const score = scores[id];
    const correctCount = correct[id];
    const bestTime = best[id];
    const totalTime = total[id];
    return Number.isSafeInteger(round) && (round as number) >= 0 && (round as number) <= 5 &&
      Number.isSafeInteger(score) && (score as number) >= 0 && (score as number) <= 25 &&
      Number.isSafeInteger(correctCount) && (correctCount as number) >= 0 && (correctCount as number) <= (round as number) &&
      (bestTime === null || (Number.isSafeInteger(bestTime) && (bestTime as number) > 0 && (bestTime as number) <= 5_000)) &&
      Number.isSafeInteger(totalTime) && (totalTime as number) >= 0 && (totalTime as number) <= (round as number) * 5_000 &&
      (score as number) <= (correctCount as number) * 5 &&
      (bestTime === null ? (correctCount as number) === 0 : (correctCount as number) > 0);
  })) return false;
  return Math.max(...ids.map((id) => rounds[id] as number)) - Math.min(...ids.map((id) => rounds[id] as number)) <= 1;
}

function validateState(value: unknown): value is TimedChallengeState {
  if (!isRecord(value)) return false;
  const challengeIndex = value["challengeIndex"];
  if (value["maxRounds"] !== 5 || !Number.isSafeInteger(challengeIndex) ||
      (challengeIndex as number) < 0 || (challengeIndex as number) > 5 ||
      !isTimedChallenge(value["challenge"]) || !hasTwoPlayerMaps(value)) return false;
  const rounds = value["rounds"] as Record<string, number>;
  return challengeIndex === Math.min(...Object.values(rounds));
}

export function createTimedChallengeModule(
  id: "quick-math-duel" | "pattern-race",
  nameKey: "quickMathDuel" | "patternRace",
  descriptionKey: "quickMathDuelSubtitle" | "patternRaceSubtitle",
  tags: readonly string[],
  challengeFactory: () => TimedChallenge,
): GameModule<TimedChallengeState, TimedChallengeAction> {
  const engine: GameEngine<TimedChallengeState, TimedChallengeAction> = {
    createInitialState(players) {
      if (players.length !== 2) throw new RangeError("Timed challenge requires exactly two players.");
      const rounds = Object.fromEntries(players.map((player) => [player.id, 0]));
      const scores = Object.fromEntries(players.map((player) => [player.id, 0]));
      const correctAnswers = Object.fromEntries(players.map((player) => [player.id, 0]));
      const bestTimes = Object.fromEntries(players.map((player) => [player.id, null]));
      const totalTimes = Object.fromEntries(players.map((player) => [player.id, 0]));
      return {
        maxRounds: 5,
        challengeIndex: 0,
        challenge: challengeFactory(),
        rounds,
        scores,
        correctAnswers,
        bestTimes,
        totalTimes,
      };
    },
    getLegalActions(state, playerId) {
      if (!(playerId in state.rounds) || state.rounds[playerId]! >= state.maxRounds) return [];
      return [
        ...state.challenge.options.map((option) => ({ type: "answer" as const, optionId: option.id, responseMs: 1 })),
        { type: "answer", optionId: null, responseMs: 5_000 },
      ];
    },
    isActionLegal(state, playerId, action) {
      return action.type === "answer" &&
        playerId in state.rounds &&
        state.rounds[playerId]! < state.maxRounds &&
        (action.optionId === null || state.challenge.options.some((option) => option.id === action.optionId)) &&
        Number.isSafeInteger(action.responseMs) && action.responseMs >= 1 && action.responseMs <= 5_000;
    },
    applyAction(state, playerId, action) {
      if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal timed challenge action.");
      const correct = action.optionId !== null && action.optionId === state.challenge.answerId;
      const points = scoreTimedAnswer(correct, action.responseMs);
      const rounds = { ...state.rounds, [playerId]: state.rounds[playerId]! + 1 };
      const scores = { ...state.scores, [playerId]: state.scores[playerId]! + points };
      const correctAnswers = {
        ...state.correctAnswers,
        [playerId]: state.correctAnswers[playerId]! + (correct ? 1 : 0),
      };
      const bestTimes = {
        ...state.bestTimes,
        [playerId]: correct
          ? Math.min(state.bestTimes[playerId] ?? action.responseMs, action.responseMs)
          : state.bestTimes[playerId]!,
      };
      const totalTimes = { ...state.totalTimes, [playerId]: state.totalTimes[playerId]! + action.responseMs };
      const pairedRoundComplete = Object.keys(rounds).every((id) => rounds[id]! > state.challengeIndex);
      const challengeIndex = pairedRoundComplete ? state.challengeIndex + 1 : state.challengeIndex;
      return {
        ...state,
        challengeIndex,
        challenge: pairedRoundComplete && challengeIndex < state.maxRounds ? challengeFactory() : state.challenge,
        rounds,
        scores,
        correctAnswers,
        bestTimes,
        totalTimes,
      };
    },
    getResult(state) {
      const [first, second] = Object.keys(state.rounds);
      if (!first || !second || state.rounds[first] !== state.maxRounds || state.rounds[second] !== state.maxRounds) return null;
      const firstScore = state.scores[first]!;
      const secondScore = state.scores[second]!;
      if (firstScore === secondScore) return { type: "draw", reason: "equal-timed-challenge-score" };
      return {
        type: "win",
        winnerId: firstScore > secondScore ? first : second,
        reason: "highest-timed-challenge-score",
      };
    },
    validateState(value) {
      if (!isRecord(value) || value.maxRounds !== 5 || !Number.isSafeInteger(value.challengeIndex) ||
          (value.challengeIndex as number) < 0 || (value.challengeIndex as number) > 5 ||
          !isTimedChallenge(value.challenge) || !hasTwoPlayerMaps(value)) return false;
      const rounds = value.rounds as Record<string, number>;
      return value.challengeIndex === Math.min(...Object.values(rounds));
    },
  };

  return {
    definition: {
      id,
      pack: "reflex",
      nameKey,
      descriptionKey,
      minPlayers: 2,
      maxPlayers: 2,
      estimatedMinutes: 2,
      tags,
    },
    engine,
  };
}

export const quickMathDuelModule = createTimedChallengeModule(
  "quick-math-duel",
  "quickMathDuel",
  "quickMathDuelSubtitle",
  ["math", "speed", "mental-arithmetic"],
  createMathChallenge,
);

export const patternRaceModule = createTimedChallengeModule(
  "pattern-race",
  "patternRace",
  "patternRaceSubtitle",
  ["pattern", "memory", "speed"],
  createPatternChallenge,
);
