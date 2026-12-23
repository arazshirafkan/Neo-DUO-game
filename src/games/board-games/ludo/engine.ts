import type { GameModule, Player } from "../../../platform/games/game-types";

export const LUDO_TRACK_LENGTH = 52;
export const LUDO_TOKENS_PER_PLAYER = 4;
export const LUDO_MAIN_TRACK_LAST_PROGRESS = 50;
export const LUDO_HOME_LANE_START = 51;
export const LUDO_HOME_LANE_LENGTH = 6;
export const LUDO_FINISH_PROGRESS = 57;
export const LUDO_START_INDICES = [0, 26] as const;
export const LUDO_SAFE_TRACK_INDICES = [0, 8, 13, 21, 26, 34, 39, 47] as const;

export type LudoPhase = "awaiting-roll" | "moving" | "finished";
export type LudoEvent = "roll" | "no-move" | "move" | "capture" | "home" | "win" | null;
export type LudoAction =
  | { readonly type: "roll" }
  | { readonly type: "move"; readonly tokenIndex: number };

export interface LudoState {
  readonly playerIds: readonly [string, string];
  /** -1 means the token is in its base; 0..50 are shared-track progress; 51..56 are home-lane cells; 57 is home. */
  readonly tokens: Readonly<Record<string, readonly number[]>>;
  readonly phase: LudoPhase;
  /** Present only while a player is choosing a token after rolling. */
  readonly diceValue: number | null;
  readonly lastDice: number | null;
  /** GameSession uses this to keep or change the active player after an action. */
  readonly turnEnded: boolean;
  readonly lastEvent: LudoEvent;
}

export type LudoDiceRoller = () => number;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function otherPlayerId(playerIds: readonly [string, string], playerId: string): string {
  return playerIds[0] === playerId ? playerIds[1] : playerIds[0];
}

function playerStartIndex(state: LudoState, playerId: string): number {
  return state.playerIds[0] === playerId ? LUDO_START_INDICES[0] : LUDO_START_INDICES[1];
}

function absoluteTrackIndex(state: LudoState, playerId: string, progress: number): number {
  return (playerStartIndex(state, playerId) + progress) % LUDO_TRACK_LENGTH;
}

function isSafeTrackIndex(index: number): boolean {
  return (LUDO_SAFE_TRACK_INDICES as readonly number[]).includes(index);
}

function getNextProgress(progress: number, die: number): number | null {
  if (progress === LUDO_FINISH_PROGRESS) return null;
  if (progress === -1) return die === 6 ? 0 : null;
  const next = progress + die;
  return next <= LUDO_FINISH_PROGRESS ? next : null;
}

function isBlockedByOpponent(state: LudoState, playerId: string, destinationProgress: number): boolean {
  if (destinationProgress > LUDO_MAIN_TRACK_LAST_PROGRESS) return false;
  const opponentId = otherPlayerId(state.playerIds, playerId);
  const destinationIndex = absoluteTrackIndex(state, playerId, destinationProgress);
  const opponentsAtDestination = state.tokens[opponentId]!.filter((progress) =>
    progress >= 0 && progress <= LUDO_MAIN_TRACK_LAST_PROGRESS &&
    absoluteTrackIndex(state, opponentId, progress) === destinationIndex,
  );
  return opponentsAtDestination.length >= 2;
}

function getLegalMovesForDie(state: LudoState, playerId: string, die: number): LudoAction[] {
  const moves: LudoAction[] = [];
  const playerTokens = state.tokens[playerId];
  if (!playerTokens) return moves;
  playerTokens.forEach((progress, tokenIndex) => {
    const next = getNextProgress(progress, die);
    if (next === null || isBlockedByOpponent(state, playerId, next)) return;
    moves.push({ type: "move", tokenIndex });
  });
  return moves;
}

function secureDie(): number {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.getRandomValues) {
    const limit = Math.floor(0x1_0000_0000 / 6) * 6;
    const values = new Uint32Array(1);
    do {
      cryptoApi.getRandomValues(values);
    } while (values[0]! >= limit);
    return (values[0]! % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

export function createLudoModule(diceRoller: LudoDiceRoller = secureDie): GameModule<LudoState, LudoAction> {
  const engine = {
    createInitialState(players: readonly Player[]): LudoState {
      if (players.length !== 2 || !players[0]?.id.trim() || !players[1]?.id.trim() || players[0].id === players[1].id) {
        throw new RangeError("Ludo requires exactly two players with unique, non-empty ids.");
      }
      return {
        playerIds: [players[0].id, players[1].id],
        tokens: {
          [players[0].id]: Array.from({ length: LUDO_TOKENS_PER_PLAYER }, () => -1),
          [players[1].id]: Array.from({ length: LUDO_TOKENS_PER_PLAYER }, () => -1),
        },
        phase: "awaiting-roll",
        diceValue: null,
        lastDice: null,
        turnEnded: false,
        lastEvent: null,
      };
    },

    getLegalActions(state: Readonly<LudoState>, playerId: string): readonly LudoAction[] {
      if (!this.validateState(state) || !state.playerIds.includes(playerId) || state.phase === "finished") return [];
      if (state.phase === "awaiting-roll") return [{ type: "roll" }];
      return getLegalMovesForDie(state, playerId, state.diceValue!);
    },

    isActionLegal(state: Readonly<LudoState>, playerId: string, action: LudoAction): boolean {
      return this.getLegalActions(state, playerId).some((candidate) =>
        candidate.type === action.type &&
        (candidate.type !== "move" || (action.type === "move" && candidate.tokenIndex === action.tokenIndex)),
      );
    },

    applyAction(state: Readonly<LudoState>, playerId: string, action: LudoAction): LudoState {
      if (!this.isActionLegal(state, playerId, action)) throw new Error("Illegal Ludo action.");

      if (action.type === "roll") {
        const die = diceRoller();
        if (!Number.isSafeInteger(die) || die < 1 || die > 6) {
          throw new TypeError("Ludo dice roller must return an integer from 1 to 6.");
        }
        const legalMoves = getLegalMovesForDie(state, playerId, die);
        if (legalMoves.length === 0) {
          return {
            ...state,
            phase: "awaiting-roll",
            diceValue: null,
            lastDice: die,
            turnEnded: die !== 6,
            lastEvent: "no-move",
          };
        }
        return {
          ...state,
          phase: "moving",
          diceValue: die,
          lastDice: die,
          turnEnded: false,
          lastEvent: "roll",
        };
      }

      const die = state.diceValue!;
      const currentProgress = state.tokens[playerId]![action.tokenIndex]!;
      const nextProgress = getNextProgress(currentProgress, die);
      if (nextProgress === null) throw new Error("Ludo move exceeds the home position.");

      const tokens: Record<string, number[]> = {
        [state.playerIds[0]]: [...state.tokens[state.playerIds[0]]!],
        [state.playerIds[1]]: [...state.tokens[state.playerIds[1]]!],
      };
      tokens[playerId]![action.tokenIndex] = nextProgress;

      let captured = false;
      if (nextProgress <= LUDO_MAIN_TRACK_LAST_PROGRESS) {
        const destinationIndex = absoluteTrackIndex(state, playerId, nextProgress);
        if (!isSafeTrackIndex(destinationIndex)) {
          const opponentId = otherPlayerId(state.playerIds, playerId);
          const opponentTokens = tokens[opponentId]!;
          const opponentAtDestination = opponentTokens
            .map((progress, tokenIndex) => ({ progress, tokenIndex }))
            .filter(({ progress }) => progress >= 0 && progress <= LUDO_MAIN_TRACK_LAST_PROGRESS &&
              absoluteTrackIndex(state, opponentId, progress) === destinationIndex);
          if (opponentAtDestination.length === 1) {
            opponentTokens[opponentAtDestination[0]!.tokenIndex] = -1;
            captured = true;
          }
        }
      }

      const playerWon = tokens[playerId]!.every((progress) => progress === LUDO_FINISH_PROGRESS);
      const reachedHome = nextProgress === LUDO_FINISH_PROGRESS;
      const bonusRoll = die === 6 || captured || reachedHome;

      return {
        ...state,
        tokens,
        phase: playerWon ? "finished" : "awaiting-roll",
        diceValue: null,
        lastDice: die,
        turnEnded: playerWon || !bonusRoll,
        lastEvent: playerWon ? "win" : captured ? "capture" : reachedHome ? "home" : "move",
      };
    },

    getResult(state: Readonly<LudoState>) {
      const winnerId = state.playerIds.find((playerId) =>
        state.tokens[playerId]?.every((progress) => progress === LUDO_FINISH_PROGRESS),
      );
      return winnerId ? { type: "win" as const, winnerId, reason: "all-tokens-home" } : null;
    },

    getNextPlayerId(state: Readonly<LudoState>, currentPlayerId: string): string {
      return state.turnEnded ? otherPlayerId(state.playerIds, currentPlayerId) : currentPlayerId;
    },

    validateState(value: unknown): value is LudoState {
      if (!isRecord(value)) return false;
      const playerIds = value["playerIds"];
      const tokens = value["tokens"];
      const phase = value["phase"];
      const diceValue = value["diceValue"];
      const lastDice = value["lastDice"];
      const lastEvent = value["lastEvent"];

      if (!Array.isArray(playerIds) || playerIds.length !== 2 ||
          typeof playerIds[0] !== "string" || !playerIds[0].trim() ||
          typeof playerIds[1] !== "string" || !playerIds[1].trim() ||
          playerIds[0] === playerIds[1] || !isRecord(tokens)) return false;

      const ids = playerIds as string[];
      if (Object.keys(tokens).length !== 2 || !ids.every((id) => Object.hasOwn(tokens, id))) return false;
      for (const id of ids) {
        const positions = tokens[id];
        if (!Array.isArray(positions) || positions.length !== LUDO_TOKENS_PER_PLAYER ||
            !positions.every((progress) => Number.isSafeInteger(progress) &&
              (progress as number) >= -1 && (progress as number) <= LUDO_FINISH_PROGRESS)) return false;
      }

      if (!["awaiting-roll", "moving", "finished"].includes(String(phase))) return false;
      if (diceValue !== null && (!Number.isSafeInteger(diceValue) || (diceValue as number) < 1 || (diceValue as number) > 6)) return false;
      if (lastDice !== null && (!Number.isSafeInteger(lastDice) || (lastDice as number) < 1 || (lastDice as number) > 6)) return false;
      if (typeof value["turnEnded"] !== "boolean") return false;
      if (![null, "roll", "no-move", "move", "capture", "home", "win"].includes(lastEvent as string | null)) return false;

      const winners = ids.filter((id) => (tokens[id] as number[]).every((progress) => progress === LUDO_FINISH_PROGRESS));
      if ((phase === "finished") !== (winners.length === 1)) return false;
      if (winners.length > 1) return false;

      if (phase === "moving" && (diceValue === null || value["turnEnded"] === true || lastDice !== diceValue)) return false;
      if (phase !== "moving" && diceValue !== null) return false;
      if (phase === "finished" && (value["turnEnded"] !== true || lastEvent !== "win")) return false;
      if (phase === "awaiting-roll" && lastEvent === "win") return false;

      return true;
    },
  };

  return {
    definition: {
      id: "ludo",
      pack: "board-games",
      nameKey: "games.ludo.name",
      descriptionKey: "games.ludo.description",
      minPlayers: 2,
      maxPlayers: 2,
      estimatedMinutes: 20,
      tags: ["classic", "board", "dice", "family"],
    },
    engine,
  };
}

export const ludoModule = createLudoModule();
export const ludoEngine = ludoModule.engine;
