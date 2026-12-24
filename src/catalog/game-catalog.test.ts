import { describe, expect, it } from "vitest";
import { GAME_CATALOG, GAME_PACK_CATALOG } from "./game-catalog";

describe("game catalogue", () => {
  it("contains the six packs and three classic board games", () => {
    expect(GAME_PACK_CATALOG).toHaveLength(7);
    expect(GAME_CATALOG).toHaveLength(37);
    expect(GAME_CATALOG.filter((game) => game.pack === "board-games").map((game) => game.id))
      .toEqual(["backgammon", "ludo", "chess"]);
    expect(GAME_CATALOG.filter((game) => game.status === "playable").map((game) => game.id))
      .toEqual(["reaction-duel", "speed-click", "color-rush", "memory-flash", "quick-math-duel", "pattern-race", "tic-tac-toe-pro", "connect-four", "dots-and-boxes", "reversi", "battleship", "nim", "who-knows-who", "truth-or-dare", "word-battle", "guess-the-picture", "two-truths-one-lie", "would-you-rather", "escape-together", "puzzle-partners", "twin-control", "shared-mission", "memory-partners", "drawing-duel", "rock-paper-scissors-arena", "lucky-battle", "crazy-choices", "random-challenge", "how-well-do-you-know-me", "our-memories", "couple-quiz", "this-or-that", "deep-questions", "relationship-challenges", "backgammon", "ludo", "chess"]);
  });

  it("uses unique stable IDs and complete bilingual two-player metadata", () => {
    const ids = GAME_CATALOG.map((game) => game.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const game of GAME_CATALOG) {
      expect(GAME_PACK_CATALOG.some((pack) => pack.id === game.pack)).toBe(true);
      expect(game.minPlayers).toBe(2);
      expect(game.maxPlayers).toBe(2);
      expect(game.estimatedMinutes).toBeGreaterThan(0);
      expect(game.title.en.trim()).not.toBe("");
      expect(game.title.fa.trim()).not.toBe("");
      expect(game.description.en.trim()).not.toBe("");
      expect(game.description.fa.trim()).not.toBe("");
      expect(["planned", "playable"]).toContain(game.status);
    }
  });
});
