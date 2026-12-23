import { describe, expect, it } from "vitest";
import { VersionedJsonStore } from "../storage/versioned-json-store";
import type { KeyValueStorage } from "../storage/storage-adapter";
import {
  BOARD_FIELD_THEMES,
  BOARD_PIECE_THEMES,
  BOARD_SURFACE_THEMES,
  BoardGameThemeRepository,
  DEFAULT_BOARD_GAME_THEME,
  isBoardGameThemeSelection,
  resolveBoardGameTheme,
} from "./board-game-theme";

class MemoryStorage implements KeyValueStorage {
  private readonly values = new Map<string, string>();
  async getItem(key: string) { return this.values.get(key) ?? null; }
  async setItem(key: string, value: string) { this.values.set(key, value); }
  async removeItem(key: string) { this.values.delete(key); }
  async clear(prefix: string) {
    for (const key of this.values.keys()) if (key.startsWith(prefix)) this.values.delete(key);
  }
}

describe("Board-game theme system", () => {
  it("resolves independent board, field, pieces and environment layers", () => {
    const selection = {
      ...DEFAULT_BOARD_GAME_THEME,
      boardId: "white-marble",
      fieldId: "burgundy",
      piecesId: "neon-duo",
      environmentId: "arcade",
    };
    const resolved = resolveBoardGameTheme(selection);
    expect(resolved.board.id).toBe("white-marble");
    expect(resolved.field.id).toBe("burgundy");
    expect(resolved.pieces.id).toBe("neon-duo");
    expect(resolved.environment.id).toBe("arcade");
  });

  it("allows per-layer custom colors without changing preset identities", () => {
    const selection = {
      ...DEFAULT_BOARD_GAME_THEME,
      customColors: { board: "#123456", field: "#654321", lightPiece: "#abcdef", darkPiece: "#fedcba" },
    };
    const resolved = resolveBoardGameTheme(selection);
    expect(resolved.colors).toEqual({
      board: "#123456", field: "#654321", lightPiece: "#abcdef", darkPiece: "#fedcba",
    });
    expect(resolved.board.id).toBe(DEFAULT_BOARD_GAME_THEME.boardId);
  });

  it("validates preset ids and six-digit custom colors", () => {
    expect(isBoardGameThemeSelection(DEFAULT_BOARD_GAME_THEME)).toBe(true);
    expect(isBoardGameThemeSelection({ ...DEFAULT_BOARD_GAME_THEME, boardId: "missing" })).toBe(false);
    expect(isBoardGameThemeSelection({
      ...DEFAULT_BOARD_GAME_THEME,
      customColors: { ...DEFAULT_BOARD_GAME_THEME.customColors, field: "green" },
    })).toBe(false);
  });

  it("persists, loads and resets selections per board game", async () => {
    const repository = new BoardGameThemeRepository(new VersionedJsonStore(new MemoryStorage()));
    const selection = {
      ...DEFAULT_BOARD_GAME_THEME,
      boardId: BOARD_SURFACE_THEMES[1]!.id,
      fieldId: BOARD_FIELD_THEMES[1]!.id,
      piecesId: BOARD_PIECE_THEMES[3]!.id,
    };
    expect((await repository.load("backgammon")).status).toBe("missing");
    await repository.save("backgammon", selection);
    const loaded = await repository.load("backgammon");
    expect(loaded.status).toBe("found");
    if (loaded.status === "found") expect(loaded.value).toEqual(selection);
    expect((await repository.load("chess")).status).toBe("missing");
    await repository.reset("backgammon");
    expect((await repository.load("backgammon")).status).toBe("missing");
  });
});
