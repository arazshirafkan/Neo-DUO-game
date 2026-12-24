import { describe, expect, it } from "vitest";
import {
  createMemoryGame,
  flipMemoryCard,
  hideMemoryMismatch,
  isMemoryCardVisible,
  isMemoryMismatch,
} from "./memory-partners";

describe("Memory Partners cooperative rules", () => {
  it("creates a deterministic shuffled board without mutating its symbol source", () => {
    const symbols = ["🌙", "🌻", "🎈", "🐢"];
    const first = createMemoryGame(symbols, 42);
    const second = createMemoryGame(symbols, 42);
    expect(first.cards).toEqual(second.cards);
    expect(first.cards).toHaveLength(8);
    expect(symbols).toEqual(["🌙", "🌻", "🎈", "🐢"]);
  });

  it("requires a valid set of unique symbols", () => {
    expect(() => createMemoryGame(["🌙"], 1)).toThrow(RangeError);
    expect(() => createMemoryGame(["🌙", "🌙"], 1)).toThrow(RangeError);
    expect(() => createMemoryGame(Array.from({ length: 13 }, (_, index) => String(index)), 1)).toThrow(RangeError);
  });

  it("keeps a matching pair visible and increments moves once", () => {
    const game = createMemoryGame(["🌙", "🌻"], 42);
    const first = game.cards[0]!;
    const partner = game.cards.find((card) => card.pairId === first.pairId && card.id !== first.id)!;
    const one = flipMemoryCard(game, first.id);
    expect(isMemoryCardVisible(one, first)).toBe(true);
    const two = flipMemoryCard(one, partner.id);
    expect(two.matchedPairIds).toEqual([first.pairId]);
    expect(two.moves).toBe(1);
    expect(isMemoryCardVisible(two, first)).toBe(true);
    expect(isMemoryCardVisible(two, partner)).toBe(true);
  });

  it("holds a mismatch until the team explicitly hides both cards", () => {
    const game = createMemoryGame(["🌙", "🌻", "🎈"], 42);
    const first = game.cards[0]!;
    const other = game.cards.find((card) => card.pairId !== first.pairId)!;
    const one = flipMemoryCard(game, first.id);
    const two = flipMemoryCard(one, other.id);
    expect(isMemoryMismatch(two)).toBe(true);
    expect(two.moves).toBe(1);
    expect(hideMemoryMismatch(two).openCardIds).toEqual([]);
  });

  it("ignores duplicate, unknown and third-card flips while two cards are open", () => {
    const game = createMemoryGame(["🌙", "🌻", "🎈"], 42);
    const first = game.cards[0]!;
    const other = game.cards.find((card) => card.pairId !== first.pairId)!;
    const one = flipMemoryCard(game, first.id);
    expect(flipMemoryCard(one, first.id)).toBe(one);
    expect(flipMemoryCard(one, "missing")).toBe(one);
    const two = flipMemoryCard(one, other.id);
    expect(flipMemoryCard(two, game.cards[2]!.id)).toBe(two);
  });

  it("alternates the active player after each pair attempt in relay mode", () => {
    const game = createMemoryGame(["🌙", "🌻", "🎈"], 42, "relay");
    const first = game.cards[0]!;
    const other = game.cards.find((card) => card.pairId !== first.pairId)!;
    const one = flipMemoryCard(game, first.id);
    expect(one.activePlayer).toBe("player-1");
    const two = flipMemoryCard(one, other.id);
    expect(two.activePlayer).toBe("player-2");
    expect(hideMemoryMismatch(two).activePlayer).toBe("player-2");
  });

  it("keeps the active player in shared mode", () => {
    const game = createMemoryGame(["🌙", "🌻"], 42, "shared");
    const first = game.cards[0]!;
    const partner = game.cards.find((card) => card.pairId === first.pairId && card.id !== first.id)!;
    const one = flipMemoryCard(game, first.id);
    const two = flipMemoryCard(one, partner.id);
    expect(two.activePlayer).toBe("player-1");
  });

  it("wins only after every pair has been found", () => {
    let game = createMemoryGame(["🌙", "🌻", "🎈"], 42);
    for (const pairId of [...new Set(game.cards.map((card) => card.pairId))]) {
      const pair = game.cards.filter((card) => card.pairId === pairId);
      game = flipMemoryCard(game, pair[0]!.id);
      game = flipMemoryCard(game, pair[1]!.id);
    }
    expect(game.phase).toBe("won");
    expect(game.matchedPairIds).toHaveLength(3);
    expect(game.moves).toBe(3);
    expect(flipMemoryCard(game, game.cards[0]!.id)).toBe(game);
  });
});
