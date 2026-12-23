import type { GameModule, Player } from "../../../platform/games/game-types";

export const BACKGAMMON_POINT_COUNT = 24;
export const BACKGAMMON_CHECKERS_PER_PLAYER = 15;
export const BACKGAMMON_MAX_CUBE = 64;

export interface BackgammonPoint { readonly ownerId: string | null; readonly count: number }
export type BackgammonSource = number | "bar";
export type BackgammonDestination = number | "off";
export interface BackgammonMoveAction {
  readonly type: "move";
  readonly from: BackgammonSource;
  readonly to: BackgammonDestination;
  readonly die: number;
}
export const BACKGAMMON_MATCH_TARGETS = [1, 3, 5, 7, 9, 11, 15, 21] as const;
export type BackgammonMatchTarget = typeof BACKGAMMON_MATCH_TARGETS[number];

export interface BackgammonMatchGameResult {
  readonly gameNumber: number;
  readonly winnerId: string;
  readonly points: number;
  readonly reason: string;
  readonly crawfordGame: boolean;
  readonly scoreAfter: Readonly<Record<string, number>>;
}
export interface BackgammonMatchState {
  readonly target: BackgammonMatchTarget;
  readonly scores: Readonly<Record<string, number>>;
  readonly gameNumber: number;
  readonly crawfordPlayed: boolean;
  readonly crawfordActive: boolean;
  readonly legacyCompatibility: boolean;
  readonly history: readonly BackgammonMatchGameResult[];
}

export type BackgammonAction =
  | { readonly type: "opening-roll" }
  | { readonly type: "roll" }
  | { readonly type: "set-match-target"; readonly target: BackgammonMatchTarget }
  | { readonly type: "start-next-game" }
  | BackgammonMoveAction
  | { readonly type: "offer-double" }
  | { readonly type: "accept-double" }
  | { readonly type: "reject-double" };
export type BackgammonPhase = "opening-roll" | "awaiting-roll" | "moving" | "double-response" | "game-finished" | "finished";

export interface BackgammonState {
  readonly playerIds: readonly [string, string];
  readonly points: readonly BackgammonPoint[];
  readonly bar: Readonly<Record<string, number>>;
  readonly borneOff: Readonly<Record<string, number>>;
  readonly phase: BackgammonPhase;
  readonly lastRoll: readonly [number, number] | null;
  readonly remainingDice: readonly number[];
  readonly turnEnded: boolean;
  readonly openingPlayerId: string | null;
  readonly cubeValue: number;
  readonly cubeOwnerId: string | null;
  readonly doubleOfferById: string | null;
  readonly resignationWinnerId: string | null;
  /** Optional for backward compatibility with saved single-game sessions created before match play. */
  readonly match?: BackgammonMatchState;
}

export type DiceRoller = () => readonly [number, number];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function otherPlayerId(playerIds: readonly [string, string], playerId: string): string {
  return playerIds[0] === playerId ? playerIds[1] : playerIds[0];
}
function isHomePoint(playerIndex: number, pointIndex: number): boolean {
  return playerIndex === 0 ? pointIndex <= 5 : pointIndex >= 18;
}
function isBlocked(point: BackgammonPoint, playerId: string): boolean {
  return point.ownerId !== null && point.ownerId !== playerId && point.count >= 2;
}
function canBearOff(state: BackgammonState, playerId: string): boolean {
  const playerIndex = state.playerIds.indexOf(playerId as typeof state.playerIds[number]);
  if (playerIndex < 0 || state.bar[playerId] !== 0) return false;
  return state.points.every((point, index) => point.ownerId !== playerId || isHomePoint(playerIndex, index));
}
function canBearOffFrom(state: BackgammonState, playerId: string, pointIndex: number, die: number): boolean {
  const playerIndex = state.playerIds.indexOf(playerId as typeof state.playerIds[number]);
  if (!canBearOff(state, playerId) || !isHomePoint(playerIndex, pointIndex)) return false;
  const exactDie = playerIndex === 0 ? pointIndex + 1 : BACKGAMMON_POINT_COUNT - pointIndex;
  if (die === exactDie) return true;
  if (die < exactDie) return false;
  if (playerIndex === 0) {
    return !state.points.some((point, index) => index > pointIndex && index <= 5 && point.ownerId === playerId);
  }
  return !state.points.some((point, index) => index >= 18 && index < pointIndex && point.ownerId === playerId);
}
function rawMovesForDie(state: BackgammonState, playerId: string, die: number): BackgammonMoveAction[] {
  const playerIndex = state.playerIds.indexOf(playerId as typeof state.playerIds[number]);
  if (playerIndex < 0 || !Number.isInteger(die) || die < 1 || die > 6) return [];
  const moves: BackgammonMoveAction[] = [];
  const direction = playerIndex === 0 ? -1 : 1;
  if ((state.bar[playerId] ?? 0) > 0) {
    const destination = playerIndex === 0 ? BACKGAMMON_POINT_COUNT - die : die - 1;
    if (!isBlocked(state.points[destination]!, playerId)) moves.push({ type: "move", from: "bar", to: destination, die });
    return moves;
  }
  for (let from = 0; from < BACKGAMMON_POINT_COUNT; from += 1) {
    const source = state.points[from]!;
    if (source.ownerId !== playerId || source.count < 1) continue;
    const destination = from + direction * die;
    if (destination >= 0 && destination < BACKGAMMON_POINT_COUNT) {
      if (!isBlocked(state.points[destination]!, playerId)) moves.push({ type: "move", from, to: destination, die });
    } else if (canBearOffFrom(state, playerId, from, die)) {
      moves.push({ type: "move", from, to: "off", die });
    }
  }
  return moves;
}
function removeOneDie(dice: readonly number[], die: number): number[] {
  const index = dice.indexOf(die);
  return index < 0 ? [...dice] : [...dice.slice(0, index), ...dice.slice(index + 1)];
}
function applyMoveToState(state: BackgammonState, playerId: string, action: BackgammonMoveAction): BackgammonState {
  const points = state.points.map((point) => ({ ...point }));
  const bar = { ...state.bar };
  const borneOff = { ...state.borneOff };
  const opponentId = otherPlayerId(state.playerIds, playerId);
  if (action.from === "bar") {
    bar[playerId] = (bar[playerId] ?? 0) - 1;
  } else {
    const source = points[action.from]!;
    source.count -= 1;
    if (source.count === 0) source.ownerId = null;
  }
  if (action.to === "off") {
    borneOff[playerId] = (borneOff[playerId] ?? 0) + 1;
  } else {
    const destination = points[action.to]!;
    if (destination.ownerId === opponentId && destination.count === 1) {
      bar[opponentId] = (bar[opponentId] ?? 0) + 1;
      destination.ownerId = playerId;
      destination.count = 1;
    } else if (destination.ownerId === playerId) {
      destination.count += 1;
    } else {
      destination.ownerId = playerId;
      destination.count = 1;
    }
  }
  return { ...state, points, bar, borneOff };
}
function stateSignature(state: BackgammonState, dice: readonly number[]): string {
  return JSON.stringify([state.points, state.bar, state.borneOff, dice]);
}
function maxMovesFrom(state: BackgammonState, playerId: string, dice: readonly number[], memo: Map<string, number>): number {
  if (dice.length === 0) return 0;
  const key = stateSignature(state, dice);
  const cached = memo.get(key);
  if (cached !== undefined) return cached;
  let best = 0;
  for (const die of [...new Set(dice)]) {
    for (const move of rawMovesForDie(state, playerId, die)) {
      best = Math.max(best, 1 + maxMovesFrom(applyMoveToState(state, playerId, move), playerId, removeOneDie(dice, die), memo));
    }
  }
  memo.set(key, best);
  return best;
}
function getBestMoves(state: BackgammonState, playerId: string): BackgammonMoveAction[] {
  const dice = state.remainingDice;
  if (dice.length === 0) return [];
  const memo = new Map<string, number>();
  const maximumMoves = maxMovesFrom(state, playerId, dice, memo);
  if (maximumMoves === 0) return [];
  const moves: BackgammonMoveAction[] = [];
  for (const die of [...new Set(dice)]) {
    for (const move of rawMovesForDie(state, playerId, die)) {
      const next = applyMoveToState(state, playerId, move);
      if (1 + maxMovesFrom(next, playerId, removeOneDie(dice, die), memo) === maximumMoves) moves.push(move);
    }
  }
  if (dice.length === 2 && dice[0] !== dice[1] && maximumMoves === 1) {
    const higherDie = Math.max(dice[0]!, dice[1]!);
    const higherMoves = moves.filter((move) => move.die === higherDie);
    if (higherMoves.length > 0) return higherMoves;
  }
  const unique = new Map<string, BackgammonMoveAction>();
  for (const move of moves) unique.set(`${move.from}:${move.to}:${move.die}`, move);
  return [...unique.values()];
}
function secureRandomDie(): number {
  const cryptoProvider = globalThis.crypto;
  if (!cryptoProvider?.getRandomValues) throw new Error("Secure browser randomness is required to roll backgammon dice.");
  const value = new Uint32Array(1);
  const limit = Math.floor(0x1_0000_0000 / 6) * 6;
  do { cryptoProvider.getRandomValues(value); } while (value[0]! >= limit);
  return (value[0]! % 6) + 1;
}
export const secureBackgammonDiceRoller: DiceRoller = () => [secureRandomDie(), secureRandomDie()];
function isValidDicePair(value: unknown): value is readonly [number, number] {
  return Array.isArray(value) && value.length === 2 && value.every((die) => Number.isSafeInteger(die) && die >= 1 && die <= 6);
}
function getWinMultiplier(state: BackgammonState, winnerId: string): number {
  const loserId = otherPlayerId(state.playerIds, winnerId);
  if (state.borneOff[loserId]! > 0) return 1;
  const winnerIndex = state.playerIds.indexOf(winnerId as typeof state.playerIds[number]);
  const loserOnBar = state.bar[loserId]! > 0;
  const loserInWinnerHome = state.points.some((point, index) => point.ownerId === loserId && isHomePoint(winnerIndex, index));
  return loserOnBar || loserInWinnerHome ? 3 : 2;
}


const DEFAULT_BACKGAMMON_MATCH_TARGET: BackgammonMatchTarget = 5;

function createInitialBoardState(playerIds: readonly [string, string]): Omit<BackgammonState, "match"> {
  const [firstId, secondId] = playerIds;
  const points: BackgammonPoint[] = Array.from({ length: BACKGAMMON_POINT_COUNT }, () => ({ ownerId: null, count: 0 }));
  points[23] = { ownerId: firstId, count: 2 };
  points[12] = { ownerId: firstId, count: 5 };
  points[7] = { ownerId: firstId, count: 3 };
  points[5] = { ownerId: firstId, count: 5 };
  points[0] = { ownerId: secondId, count: 2 };
  points[11] = { ownerId: secondId, count: 5 };
  points[16] = { ownerId: secondId, count: 3 };
  points[18] = { ownerId: secondId, count: 5 };
  return {
    playerIds,
    points,
    bar: { [firstId]: 0, [secondId]: 0 },
    borneOff: { [firstId]: 0, [secondId]: 0 },
    phase: "opening-roll",
    lastRoll: null,
    remainingDice: [],
    turnEnded: false,
    openingPlayerId: null,
    cubeValue: 1,
    cubeOwnerId: null,
    doubleOfferById: null,
    resignationWinnerId: null,
  };
}

function createInitialMatchState(playerIds: readonly [string, string]): BackgammonMatchState {
  return {
    target: DEFAULT_BACKGAMMON_MATCH_TARGET,
    scores: { [playerIds[0]]: 0, [playerIds[1]]: 0 },
    gameNumber: 1,
    crawfordPlayed: false,
    crawfordActive: false,
    legacyCompatibility: false,
    history: [],
  };
}

function getMatchState(state: Readonly<BackgammonState>): BackgammonMatchState {
  if (state.match) return state.match;
  return {
    target: 1,
    scores: { [state.playerIds[0]]: 0, [state.playerIds[1]]: 0 },
    gameNumber: 1,
    crawfordPlayed: false,
    crawfordActive: false,
    legacyCompatibility: true,
    history: [],
  };
}

function withMatchState(state: Readonly<BackgammonState>): BackgammonState {
  return state.match ? state as BackgammonState : { ...state, match: createInitialMatchState(state.playerIds) };
}

function canChangeMatchTarget(state: Readonly<BackgammonState>): boolean {
  const match = getMatchState(state);
  return state.phase === "opening-roll" && state.lastRoll === null &&
    match.gameNumber === 1 && match.history.length === 0 &&
    state.playerIds.every((playerId) => match.scores[playerId] === 0) &&
    !match.crawfordPlayed;
}

function canOfferDouble(state: Readonly<BackgammonState>, playerId: string): boolean {
  const match = getMatchState(state);
  if (match.legacyCompatibility) {
    return state.cubeValue < BACKGAMMON_MAX_CUBE &&
      (state.cubeOwnerId === null || state.cubeOwnerId === playerId);
  }
  const pointsAway = match.target - match.scores[playerId]!;
  return !match.crawfordActive &&
    state.cubeValue < BACKGAMMON_MAX_CUBE &&
    state.cubeValue * 2 <= pointsAway &&
    (state.cubeOwnerId === null || state.cubeOwnerId === playerId);
}

function completeBackgammonGame(
  state: Readonly<BackgammonState>,
  winnerId: string,
  points: number,
  reason: string,
): BackgammonState {
  const match = getMatchState(state);
  const scores = {
    ...match.scores,
    [winnerId]: match.scores[winnerId]! + points,
  };
  const record: BackgammonMatchGameResult = {
    gameNumber: match.gameNumber,
    winnerId,
    points,
    reason,
    crawfordGame: match.crawfordActive,
    scoreAfter: scores,
  };
  const history = [...match.history, record];
  const matchWon = scores[winnerId]! >= match.target;
  return {
    ...state,
    match: { ...match, scores, history, legacyCompatibility: false },
    phase: matchWon ? "finished" : "game-finished",
    turnEnded: true,
    remainingDice: [],
    doubleOfferById: null,
    resignationWinnerId: null,
    openingPlayerId: null,
  };
}

function getLegacyBackgammonResult(state: Readonly<BackgammonState>) {
  if (state.resignationWinnerId) {
    return { type: "win" as const, winnerId: state.resignationWinnerId, reason: "double-drop:" + state.cubeValue };
  }
  const winnerId = state.playerIds.find((playerId) => state.borneOff[playerId] === BACKGAMMON_CHECKERS_PER_PLAYER);
  if (!winnerId) return null;
  const multiplier = getWinMultiplier(state, winnerId);
  return { type: "win" as const, winnerId, reason: "bear-off:" + (state.cubeValue * multiplier) + ":" + multiplier + "x" };
}

function validateMatchState(value: unknown, playerIds: readonly [string, string], phase: string): value is BackgammonMatchState {
  if (!isRecord(value)) return false;
  const target = value["target"];
  const scores = value["scores"];
  const gameNumber = value["gameNumber"];
  const crawfordPlayed = value["crawfordPlayed"];
  const crawfordActive = value["crawfordActive"];
  const legacyCompatibility = value["legacyCompatibility"];
  const history = value["history"];
  if (typeof target !== "number" || !(BACKGAMMON_MATCH_TARGETS as readonly number[]).includes(target)) return false;
  if (!isRecord(scores) || Object.keys(scores).length !== 2 ||
      !playerIds.every((playerId) => Object.hasOwn(scores, playerId))) return false;
  if (!playerIds.every((playerId) => Number.isSafeInteger(scores[playerId]) && (scores[playerId] as number) >= 0)) return false;
  if (!Number.isSafeInteger(gameNumber) || (gameNumber as number) < 1 ||
      typeof crawfordPlayed !== "boolean" || typeof crawfordActive !== "boolean" ||
      typeof legacyCompatibility !== "boolean" || !Array.isArray(history)) return false;

  const calculatedScores: Record<string, number> = { [playerIds[0]]: 0, [playerIds[1]]: 0 };
  let crawfordRecorded = false;
  for (let index = 0; index < history.length; index += 1) {
    const record = history[index];
    if (!isRecord(record)) return false;
    const winnerId = record["winnerId"];
    const points = record["points"];
    const scoreAfter = record["scoreAfter"];
    const isCrawfordGame = record["crawfordGame"];
    if (record["gameNumber"] !== index + 1 || typeof winnerId !== "string" ||
        !playerIds.includes(winnerId) || !Number.isSafeInteger(points) || (points as number) < 1 ||
        typeof record["reason"] !== "string" || typeof isCrawfordGame !== "boolean" ||
        !isRecord(scoreAfter) || Object.keys(scoreAfter).length !== 2 ||
        !playerIds.every((playerId) => Object.hasOwn(scoreAfter, playerId))) return false;
    const shouldBeCrawford = target > 1 && !crawfordRecorded &&
      playerIds.some((playerId) => calculatedScores[playerId] === target - 1);
    if (isCrawfordGame !== shouldBeCrawford) return false;
    if (isCrawfordGame) crawfordRecorded = true;
    calculatedScores[winnerId] = calculatedScores[winnerId]! + (points as number);
    if (!playerIds.every((playerId) =>
      Number.isSafeInteger(scoreAfter[playerId]) &&
      scoreAfter[playerId] === calculatedScores[playerId])) return false;
    if (index < history.length - 1 && playerIds.some((playerId) => calculatedScores[playerId]! >= target)) return false;
  }
  if (!playerIds.every((playerId) => scores[playerId] === calculatedScores[playerId])) return false;
  if (legacyCompatibility && (target !== 1 || gameNumber !== 1 || history.length !== 0 ||
      crawfordPlayed || crawfordActive || playerIds.some((playerId) => scores[playerId] !== 0))) return false;
  const completedPhase = phase === "game-finished" || phase === "finished";
  if (history.length !== (completedPhase ? gameNumber : (gameNumber as number) - 1)) return false;
  if (crawfordActive && !crawfordPlayed) return false;
  if (crawfordPlayed !== (crawfordRecorded || crawfordActive)) return false;
  if (crawfordActive) {
    if (completedPhase) {
      if (history.length === 0 || !isRecord(history[history.length - 1]) ||
          history[history.length - 1]["crawfordGame"] !== true) return false;
    } else if (crawfordRecorded || !playerIds.some((playerId) => scores[playerId] === target - 1)) {
      return false;
    }
  }
  const matchWon = playerIds.some((playerId) => (scores[playerId] as number) >= target);
  if ((phase === "finished") !== matchWon) return false;
  if (phase === "game-finished" && (matchWon || history.length === 0)) return false;
  if (phase !== "game-finished" && phase !== "finished" && matchWon) return false;
  if (!legacyCompatibility && ["opening-roll", "awaiting-roll", "moving", "double-response"].includes(phase) &&
      target > 1 && !crawfordPlayed && playerIds.some((playerId) => scores[playerId] === target - 1)) return false;
  return true;
}

export function createBackgammonModule(rollDice: DiceRoller = secureBackgammonDiceRoller): GameModule<BackgammonState, BackgammonAction> {
  const engine = {
    createInitialState(players: readonly Player[]): BackgammonState {
      if (players.length !== 2 || !players[0]!.id.trim() || !players[1]!.id.trim() || players[0]!.id === players[1]!.id) {
        throw new TypeError("Backgammon requires exactly two players with non-empty unique ids.");
      }
      const playerIds: readonly [string, string] = [players[0]!.id, players[1]!.id];
      return { ...createInitialBoardState(playerIds), match: createInitialMatchState(playerIds) };
    },
    getLegalActions(state: Readonly<BackgammonState>, playerId: string): readonly BackgammonAction[] {
      if (!this.validateState(state) || !state.playerIds.includes(playerId) || state.phase === "finished") return [];
      if (state.phase === "game-finished") return [{ type: "start-next-game" }];
      if (state.phase === "opening-roll") {
        const actions: BackgammonAction[] = [{ type: "opening-roll" }];
        if (canChangeMatchTarget(state)) {
          for (const target of BACKGAMMON_MATCH_TARGETS) actions.push({ type: "set-match-target", target });
        }
        return actions;
      }
      if (state.phase === "double-response") {
        return state.doubleOfferById === playerId ? [] : [{ type: "accept-double" }, { type: "reject-double" }];
      }
      if (state.phase === "awaiting-roll") {
        const actions: BackgammonAction[] = [{ type: "roll" }];
        if (canOfferDouble(state, playerId)) actions.push({ type: "offer-double" });
        return actions;
      }
      return getBestMoves(state, playerId);
    },
    isActionLegal(state: Readonly<BackgammonState>, playerId: string, action: BackgammonAction): boolean {
      return this.getLegalActions(state, playerId).some((candidate) => {
        if (candidate.type !== action.type) return false;
        if (candidate.type === "move") {
          return action.type === "move" && candidate.from === action.from &&
            candidate.to === action.to && candidate.die === action.die;
        }
        if (candidate.type === "set-match-target") {
          return action.type === "set-match-target" && candidate.target === action.target;
        }
        return true;
      });
    },
    applyAction(state: Readonly<BackgammonState>, playerId: string, action: BackgammonAction): BackgammonState {
      if (!this.isActionLegal(state, playerId, action)) throw new Error("Illegal backgammon action.");
      const current = withMatchState(state);
      if (action.type === "set-match-target") {
        return { ...current, match: { ...current.match!, target: action.target } };
      }
      if (action.type === "start-next-game") {
        const match = current.match!;
        const startsCrawford = match.target > 1 && !match.crawfordPlayed &&
          current.playerIds.some((id) => match.scores[id] === match.target - 1);
        const nextMatch: BackgammonMatchState = {
          ...match,
          gameNumber: match.gameNumber + 1,
          crawfordPlayed: match.crawfordPlayed || startsCrawford,
          crawfordActive: startsCrawford,
        };
        return { ...createInitialBoardState(current.playerIds), match: nextMatch };
      }
      if (action.type === "opening-roll") {
        const dice = rollDice();
        if (!isValidDicePair(dice)) throw new TypeError("Dice roller must return two integers from 1 to 6.");
        if (dice[0] === dice[1]) return { ...current, lastRoll: [dice[0], dice[1]], openingPlayerId: null };
        const openingPlayerId = dice[0] > dice[1] ? current.playerIds[0] : current.playerIds[1];
        const openingDice = dice[0] > dice[1] ? [dice[0], dice[1]] : [dice[1], dice[0]];
        return {
          ...current,
          lastRoll: [dice[0], dice[1]],
          remainingDice: openingDice,
          phase: "moving",
          turnEnded: false,
          openingPlayerId,
        };
      }
      if (action.type === "roll") {
        const dice = rollDice();
        if (!isValidDicePair(dice)) throw new TypeError("Dice roller must return two integers from 1 to 6.");
        const remainingDice = dice[0] === dice[1] ? [dice[0], dice[0], dice[0], dice[0]] : [...dice];
        const rolled: BackgammonState = { ...current, lastRoll: [dice[0], dice[1]], remainingDice, phase: "moving", turnEnded: false };
        return getBestMoves(rolled, playerId).length === 0
          ? { ...rolled, phase: "awaiting-roll", remainingDice: [], turnEnded: true }
          : rolled;
      }
      if (action.type === "move") {
        const moved = { ...applyMoveToState(current, playerId, action), openingPlayerId: null };
        if (moved.borneOff[playerId] === BACKGAMMON_CHECKERS_PER_PLAYER) {
          const multiplier = getWinMultiplier(moved, playerId);
          const points = moved.cubeValue * multiplier;
          const reason = "bear-off:" + points + ":" + multiplier + "x";
          return completeBackgammonGame(moved, playerId, points, reason);
        }
        const remainingDice = removeOneDie(current.remainingDice, action.die);
        const canContinue = remainingDice.length > 0 &&
          getBestMoves({ ...moved, remainingDice, phase: "moving" }, playerId).length > 0;
        return canContinue
          ? { ...moved, remainingDice, phase: "moving", turnEnded: false }
          : { ...moved, remainingDice: [], phase: "awaiting-roll", turnEnded: true };
      }
      if (action.type === "offer-double") return { ...current, phase: "double-response", doubleOfferById: playerId, turnEnded: false };
      if (action.type === "accept-double") {
        return { ...current, cubeValue: current.cubeValue * 2, cubeOwnerId: playerId, doubleOfferById: null,
          lastRoll: null, remainingDice: [], phase: "awaiting-roll", turnEnded: true };
      }
      const winnerId = current.doubleOfferById!;
      return completeBackgammonGame(
        { ...current, doubleOfferById: null, resignationWinnerId: null },
        winnerId,
        current.cubeValue,
        "double-drop:" + current.cubeValue,
      );
    },
    getResult(state: Readonly<BackgammonState>) {
      if (!state.match) return getLegacyBackgammonResult(state);
      if (state.phase !== "finished") return null;
      const match = state.match;
      const winnerId = state.playerIds.find((playerId) => match.scores[playerId]! >= match.target);
      if (!winnerId) return null;
      if (match.target === 1 && match.history.length === 1) {
        return { type: "win" as const, winnerId, reason: match.history[0]!.reason };
      }
      return {
        type: "win" as const,
        winnerId,
        reason: "match-win:" + match.scores[winnerId] + ":" + match.target,
      };
    },
    getNextPlayerId(state: Readonly<BackgammonState>, currentPlayerId: string): string {
      if (state.phase === "opening-roll") return currentPlayerId;
      if (state.phase === "moving" && state.openingPlayerId) return state.openingPlayerId;
      if (state.phase === "double-response" || state.turnEnded) return otherPlayerId(state.playerIds, currentPlayerId);
      if (state.phase === "moving" && getBestMoves(state, currentPlayerId).length === 0) return otherPlayerId(state.playerIds, currentPlayerId);
      return currentPlayerId;
    },
    validateState(value: unknown): value is BackgammonState {
      if (!isRecord(value)) return false;
      const playerIds = value["playerIds"];
      const points = value["points"];
      const bar = value["bar"];
      const borneOff = value["borneOff"];
      const phase = value["phase"];
      const lastRoll = value["lastRoll"];
      const remainingDice = value["remainingDice"];
      const cubeValue = value["cubeValue"];
      const cubeOwnerId = value["cubeOwnerId"];
      const doubleOfferById = value["doubleOfferById"];
      const resignationWinnerId = value["resignationWinnerId"];
      const openingPlayerId = value["openingPlayerId"];
      if (!Array.isArray(playerIds) || playerIds.length !== 2 || typeof playerIds[0] !== "string" ||
          typeof playerIds[1] !== "string" || !playerIds[0].trim() || !playerIds[1].trim() ||
          playerIds[0] === playerIds[1]) return false;
      const playerKeys = playerIds as [string, string];
      if (!Array.isArray(points) || points.length !== BACKGAMMON_POINT_COUNT || !isRecord(bar) || !isRecord(borneOff)) return false;
      if (Object.keys(bar).length !== 2 || Object.keys(borneOff).length !== 2 ||
          !playerKeys.every((playerId) => Object.hasOwn(bar, playerId) && Object.hasOwn(borneOff, playerId))) return false;
      if (!points.every((point) => isRecord(point) && (point["ownerId"] === null || playerIds.includes(point["ownerId"])) &&
          Number.isSafeInteger(point["count"]) && (point["count"] as number) >= 0 &&
          ((point["ownerId"] === null && point["count"] === 0) ||
            (typeof point["ownerId"] === "string" && (point["count"] as number) > 0)))) return false;
      for (const playerId of playerKeys) {
        const barCount = bar[playerId];
        const offCount = borneOff[playerId];
        if (!Number.isSafeInteger(barCount) || (barCount as number) < 0 ||
            !Number.isSafeInteger(offCount) || (offCount as number) < 0) return false;
        const onBoard = (points as BackgammonPoint[]).reduce((total, point) => total + (point.ownerId === playerId ? point.count : 0), 0);
        if (onBoard + (barCount as number) + (offCount as number) !== BACKGAMMON_CHECKERS_PER_PLAYER) return false;
      }
      if (!["opening-roll", "awaiting-roll", "moving", "double-response", "game-finished", "finished"].includes(String(phase))) return false;
      if (typeof value["turnEnded"] !== "boolean") return false;
      if (lastRoll !== null && !isValidDicePair(lastRoll)) return false;
      if (!Array.isArray(remainingDice) || remainingDice.length > 4 ||
          !remainingDice.every((die) => Number.isSafeInteger(die) && die >= 1 && die <= 6)) return false;
      const availableDice = lastRoll === null ? [] :
        lastRoll[0] === lastRoll[1] ? [lastRoll[0], lastRoll[0], lastRoll[0], lastRoll[0]] : [...lastRoll];
      for (const die of remainingDice as number[]) {
        const dieIndex = availableDice.indexOf(die);
        if (dieIndex < 0) return false;
        availableDice.splice(dieIndex, 1);
      }
      if (!Number.isSafeInteger(cubeValue) || ![1, 2, 4, 8, 16, 32, 64].includes(cubeValue as number)) return false;
      if (cubeOwnerId !== null && !playerIds.includes(cubeOwnerId)) return false;
      if ((cubeValue === 1 && cubeOwnerId !== null) || ((cubeValue as number) > 1 && cubeOwnerId === null)) return false;
      if (doubleOfferById !== null && !playerIds.includes(doubleOfferById)) return false;
      if (openingPlayerId !== null && !playerIds.includes(openingPlayerId)) return false;
      if ((phase === "double-response") !== (doubleOfferById !== null)) return false;
      if (phase === "double-response" &&
          ((cubeValue as number) >= BACKGAMMON_MAX_CUBE ||
            (cubeOwnerId !== null && cubeOwnerId !== doubleOfferById))) return false;
      if (resignationWinnerId !== null && !playerIds.includes(resignationWinnerId)) return false;

      const hasMatch = Object.hasOwn(value, "match");
      if (hasMatch) {
        if (resignationWinnerId !== null ||
            !validateMatchState(value["match"], playerKeys, String(phase))) return false;
        const match = value["match"] as BackgammonMatchState;
        if (phase === "game-finished" &&
            (value["turnEnded"] !== true || remainingDice.length !== 0 ||
              doubleOfferById !== null || openingPlayerId !== null)) return false;
        if (phase === "finished" &&
            (value["turnEnded"] !== true || remainingDice.length !== 0 ||
              doubleOfferById !== null || openingPlayerId !== null)) return false;
        if (phase === "double-response" &&
            (match.crawfordActive || !canOfferDouble({ ...(value as unknown as BackgammonState), match }, doubleOfferById as string))) return false;
      } else {
        const hasLegacyWinner = resignationWinnerId !== null ||
          (borneOff as Record<string, number>)[playerKeys[0]] === BACKGAMMON_CHECKERS_PER_PLAYER ||
          (borneOff as Record<string, number>)[playerKeys[1]] === BACKGAMMON_CHECKERS_PER_PLAYER;
        if ((phase === "finished") !== hasLegacyWinner || phase === "game-finished") return false;
      }

      if (phase === "opening-roll" &&
          (remainingDice.length !== 0 || openingPlayerId !== null ||
            (lastRoll !== null && lastRoll[0] !== lastRoll[1]) || value["turnEnded"] === true)) return false;
      if (phase === "moving" &&
          (remainingDice.length === 0 || value["turnEnded"] === true || lastRoll === null ||
            doubleOfferById !== null || resignationWinnerId !== null)) return false;
      if (phase !== "moving" && openingPlayerId !== null) return false;
      if (phase === "awaiting-roll" &&
          (remainingDice.length !== 0 || doubleOfferById !== null || resignationWinnerId !== null)) return false;
      if (phase === "double-response" &&
          (value["turnEnded"] === true || remainingDice.length !== 0 || resignationWinnerId !== null)) return false;
      if (phase === "finished" &&
          (value["turnEnded"] !== true || remainingDice.length !== 0 || doubleOfferById !== null)) return false;
      return true;
    }
  };

  return {
    definition: {
      id: "backgammon", pack: "board-games", nameKey: "games.backgammon.name",
      descriptionKey: "games.backgammon.description", minPlayers: 2, maxPlayers: 2,
      estimatedMinutes: 20, tags: ["classic", "board", "dice", "strategy"],
    },
    engine,
  };
}

export const backgammonModule = createBackgammonModule();
export const backgammonEngine = backgammonModule.engine;
