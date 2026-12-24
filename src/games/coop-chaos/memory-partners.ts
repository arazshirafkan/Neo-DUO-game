import { createSeededRandom, seededShuffle } from "./shared/seeded-random";

export type MemoryGameMode = "shared" | "relay";
export type MemoryPlayer = "player-1" | "player-2";

export interface MemoryCard {
  readonly id: string;
  readonly pairId: string;
  readonly symbol: string;
}

export interface MemoryGameState {
  readonly phase: "playing" | "won";
  readonly cards: readonly MemoryCard[];
  readonly openCardIds: readonly string[];
  readonly matchedPairIds: readonly string[];
  readonly moves: number;
  readonly mode: MemoryGameMode;
  readonly activePlayer: MemoryPlayer;
}

export function createMemoryGame(
  symbols: readonly string[],
  seed: number,
  mode: MemoryGameMode = "shared",
): MemoryGameState {
  if (symbols.length < 2 || symbols.length > 12 || new Set(symbols).size !== symbols.length) {
    throw new RangeError("Memory Partners requires 2–12 unique symbols.");
  }
  const cards = symbols.flatMap((symbol, index) => [
    { id: "pair-" + index + "-a", pairId: "pair-" + index, symbol },
    { id: "pair-" + index + "-b", pairId: "pair-" + index, symbol },
  ]);
  return {
    phase: "playing",
    cards: seededShuffle(cards, createSeededRandom(seed)),
    openCardIds: [],
    matchedPairIds: [],
    moves: 0,
    mode,
    activePlayer: "player-1",
  };
}

export function isMemoryCardVisible(state: MemoryGameState, card: MemoryCard): boolean {
  return state.matchedPairIds.includes(card.pairId) || state.openCardIds.includes(card.id);
}

export function isMemoryMismatch(state: MemoryGameState): boolean {
  if (state.openCardIds.length !== 2) return false;
  const first = state.cards.find((card) => card.id === state.openCardIds[0]);
  const second = state.cards.find((card) => card.id === state.openCardIds[1]);
  return Boolean(first && second && first.pairId !== second.pairId);
}

function nextPlayer(player: MemoryPlayer): MemoryPlayer {
  return player === "player-1" ? "player-2" : "player-1";
}

export function flipMemoryCard(state: MemoryGameState, cardId: string): MemoryGameState {
  if (state.phase !== "playing" || state.openCardIds.length >= 2) return state;
  const card = state.cards.find((entry) => entry.id === cardId);
  if (!card || isMemoryCardVisible(state, card)) return state;
  const openCardIds = [...state.openCardIds, cardId];
  if (openCardIds.length === 1) return { ...state, openCardIds };
  const first = state.cards.find((entry) => entry.id === openCardIds[0]);
  const activePlayer = state.mode === "relay" ? nextPlayer(state.activePlayer) : state.activePlayer;
  if (first?.pairId === card.pairId) {
    const matchedPairIds = [...state.matchedPairIds, card.pairId];
    return {
      ...state,
      phase: matchedPairIds.length === state.cards.length / 2 ? "won" : "playing",
      openCardIds: [],
      matchedPairIds,
      moves: state.moves + 1,
      activePlayer,
    };
  }
  return { ...state, openCardIds, moves: state.moves + 1, activePlayer };
}

export function hideMemoryMismatch(state: MemoryGameState): MemoryGameState {
  return isMemoryMismatch(state) ? { ...state, openCardIds: [] } : state;
}
