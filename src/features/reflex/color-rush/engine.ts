import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";

export const COLOR_IDS = ["red", "blue", "green", "yellow", "purple", "orange"] as const;
export type ColorId = (typeof COLOR_IDS)[number];

export interface ColorRushChallenge {
  readonly target: ColorId;
  readonly options: readonly ColorId[];
}

export interface ColorRushState {
  readonly maxRounds: 5;
  readonly challengeIndex: number;
  readonly challenge: ColorRushChallenge;
  readonly rounds: Readonly<Record<string, number>>;
  readonly scores: Readonly<Record<string, number>>;
  readonly correctAnswers: Readonly<Record<string, number>>;
  readonly bestTimes: Readonly<Record<string, number | null>>;
  readonly totalTimes: Readonly<Record<string, number>>;
}

export interface ColorRushAction {
  readonly type: "answer";
  readonly colorId: ColorId | null;
  readonly responseMs: number;
}

export type RandomSource = () => number;

function randomIndex(length: number, random: RandomSource): number {
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError("Random source must return a finite number in [0, 1).");
  }
  return Math.floor(value * length);
}

function shuffle<Value>(values: readonly Value[], random: RandomSource): Value[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1, random);
    [result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!];
  }
  return result;
}

export function createColorRushChallenge(random: RandomSource = Math.random): ColorRushChallenge {
  const target = COLOR_IDS[randomIndex(COLOR_IDS.length, random)]!;
  const distractors = shuffle(COLOR_IDS.filter((color) => color !== target), random).slice(0, 3);
  return { target, options: shuffle([target, ...distractors], random) };
}

export function scoreColorAnswer(correct: boolean, responseMs: number): number {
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

function isColorRushChallenge(value: unknown): value is ColorRushChallenge {
  if (!isRecord(value)) return false;
  const target = value["target"];
  const options = value["options"];
  if (typeof target !== "string" || !COLOR_IDS.includes(target as ColorId) ||
      !Array.isArray(options) || options.length !== 4) return false;
  return options.every((id): id is ColorId => typeof id === "string" && COLOR_IDS.includes(id as ColorId)) &&
    new Set(options).size === 4 && options.includes(target);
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

function validateState(value: unknown): value is ColorRushState {
  if (!isRecord(value)) return false;
  const challengeIndex = value["challengeIndex"];
  if (value["maxRounds"] !== 5 || !Number.isSafeInteger(challengeIndex) ||
      (challengeIndex as number) < 0 || (challengeIndex as number) > 5 ||
      !isColorRushChallenge(value["challenge"]) || !hasTwoPlayerMaps(value)) return false;
  const rounds = value["rounds"] as Record<string, number>;
  return challengeIndex === Math.min(...Object.values(rounds));
}

export function createColorRushEngine(
  challengeFactory: () => ColorRushChallenge = createColorRushChallenge,
): GameEngine<ColorRushState, ColorRushAction> {
  return {
  createInitialState(players: readonly Player[]) {
    if (players.length !== 2) throw new RangeError("Color Rush requires exactly two players.");
    return {
      maxRounds: 5,
      challengeIndex: 0,
      challenge: challengeFactory(),
      rounds: Object.fromEntries(players.map((player) => [player.id, 0])),
      scores: Object.fromEntries(players.map((player) => [player.id, 0])),
      correctAnswers: Object.fromEntries(players.map((player) => [player.id, 0])),
      bestTimes: Object.fromEntries(players.map((player) => [player.id, null])),
      totalTimes: Object.fromEntries(players.map((player) => [player.id, 0])),
    };
  },
  getLegalActions(state, playerId) {
    if (!(playerId in state.rounds) || state.rounds[playerId]! >= state.maxRounds) return [];
    return [
      ...state.challenge.options.map((colorId) => ({ type: "answer" as const, colorId, responseMs: 1 })),
      { type: "answer", colorId: null, responseMs: 5_000 },
    ];
  },
  isActionLegal(state, playerId, action) {
    return action.type === "answer" &&
      playerId in state.rounds &&
      state.rounds[playerId]! < state.maxRounds &&
      (action.colorId === null || state.challenge.options.includes(action.colorId)) &&
      Number.isSafeInteger(action.responseMs) && action.responseMs >= 1 && action.responseMs <= 5_000;
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Color Rush action.");
    const correct = action.colorId !== null && action.colorId === state.challenge.target;
    const points = scoreColorAnswer(correct, action.responseMs);
    const rounds = { ...state.rounds, [playerId]: state.rounds[playerId]! + 1 };
    const scores = { ...state.scores, [playerId]: state.scores[playerId]! + points };
    const correctAnswers = { ...state.correctAnswers, [playerId]: state.correctAnswers[playerId]! + (correct ? 1 : 0) };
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
    const ids = Object.keys(state.rounds);
    if (ids.length !== 2 || !ids.every((id) => state.rounds[id] === state.maxRounds)) return null;
    const [first, second] = ids as [string, string];
    const firstScore = state.scores[first]!;
    const secondScore = state.scores[second]!;
    if (firstScore === secondScore) return { type: "draw", reason: "equal-color-rush-score" };
    return { type: "win", winnerId: firstScore > secondScore ? first : second, reason: "highest-color-rush-score" };
  },
  validateState(value) {
    if (!isRecord(value) || value.maxRounds !== 5 || !Number.isSafeInteger(value.challengeIndex) ||
        (value.challengeIndex as number) < 0 || (value.challengeIndex as number) > 5 ||
        !isColorRushChallenge(value.challenge) || !hasTwoPlayerMaps(value)) return false;
    const rounds = value.rounds as Record<string, number>;
    return value.challengeIndex === Math.min(...Object.values(rounds));
  },
  };
}

export const colorRushEngine = createColorRushEngine();

export const colorRushModule: GameModule<ColorRushState, ColorRushAction> = {
  definition: {
    id: "color-rush", pack: "reflex", nameKey: "colorRush",
    descriptionKey: "colorRushSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 2, tags: ["color", "reaction", "speed"],
  },
  engine: colorRushEngine,
};
