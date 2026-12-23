import type { GameEngine, GameModule, Player } from "../../../platform/games/game-types";
import { assertTwoPlayers, isRecord, otherPlayerId } from "../shared";

export interface NimState {
  readonly piles: readonly number[];
  readonly playerIds: readonly [string, string];
  readonly objectsTaken: number;
  readonly lastPlayerId: string | null;
}

export interface NimAction {
  readonly type: "take";
  readonly pileIndex: number;
  readonly count: number;
}

function validateState(value: unknown): value is NimState {
  if (!isRecord(value) || !Array.isArray(value["piles"]) || value["piles"].length !== 3 ||
      !Array.isArray(value["playerIds"]) || value["playerIds"].length !== 2) return false;
  const ids = value["playerIds"];
  const piles = value["piles"];
  return typeof ids[0] === "string" && typeof ids[1] === "string" && ids[0] !== ids[1] &&
    piles.every((pile) => Number.isSafeInteger(pile) && (pile as number) >= 0 && (pile as number) <= 5) &&
    Number.isSafeInteger(value["objectsTaken"]) && value["objectsTaken"] === 12 - piles.reduce((sum, pile) => sum + (pile as number), 0) &&
    (value["lastPlayerId"] === null || value["lastPlayerId"] === ids[0] || value["lastPlayerId"] === ids[1]);
}

export const nimEngine: GameEngine<NimState, NimAction> = {
  createInitialState(players: readonly Player[]) {
    assertTwoPlayers(players, "Nim");
    return { piles: [3, 4, 5], playerIds: [players[0]!.id, players[1]!.id] as const, objectsTaken: 0, lastPlayerId: null };
  },
  getLegalActions(state, playerId) {
    if (!state.playerIds.includes(playerId)) return [];
    return state.piles.flatMap((pile, pileIndex) =>
      Array.from({ length: pile }, (_, index) => ({ type: "take" as const, pileIndex, count: index + 1 })),
    );
  },
  isActionLegal(state, playerId, action) {
    return action.type === "take" && state.playerIds.includes(playerId) &&
      Number.isSafeInteger(action.pileIndex) && action.pileIndex >= 0 && action.pileIndex < state.piles.length &&
      Number.isSafeInteger(action.count) && action.count >= 1 &&
      action.count <= (state.piles[action.pileIndex] ?? 0);
  },
  applyAction(state, playerId, action) {
    if (!this.isActionLegal(state, playerId, action)) throw new TypeError("Illegal Nim move.");
    const piles = [...state.piles];
    piles[action.pileIndex] = piles[action.pileIndex]! - action.count;
    return { ...state, piles, objectsTaken: state.objectsTaken + action.count, lastPlayerId: playerId };
  },
  getResult(state) {
    if (state.piles.some((pile) => pile > 0)) return null;
    return state.lastPlayerId
      ? { type: "win", winnerId: state.lastPlayerId, reason: "last-object-wins" }
      : { type: "draw", reason: "empty-starting-position" };
  },
  getNextPlayerId(_state, currentPlayerId, players) {
    return otherPlayerId(players, currentPlayerId);
  },
  validateState,
};

export const nimModule: GameModule<NimState, NimAction> = {
  definition: {
    id: "nim", pack: "strategy", nameKey: "nim",
    descriptionKey: "nimSubtitle", minPlayers: 2, maxPlayers: 2,
    estimatedMinutes: 5, tags: ["strategy", "math", "logic"],
  },
  engine: nimEngine,
};
