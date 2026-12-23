import type { StorageReadResult } from "../storage/versioned-json-store";
import { VersionedJsonStore } from "../storage/versioned-json-store";

export interface BoardSurfaceTheme {
  readonly id: string;
  readonly name: { readonly en: string; readonly fa: string };
  readonly surface: string;
  readonly trim: string;
  readonly edge: string;
}
export interface BoardFieldTheme {
  readonly id: string;
  readonly name: { readonly en: string; readonly fa: string };
  readonly surface: string;
  readonly lightPoint: string;
  readonly darkPoint: string;
}
export interface BoardPieceTheme {
  readonly id: string;
  readonly name: { readonly en: string; readonly fa: string };
  readonly light: string;
  readonly dark: string;
  readonly lightEdge: string;
  readonly darkEdge: string;
}
export interface BoardEnvironmentTheme {
  readonly id: string;
  readonly name: { readonly en: string; readonly fa: string };
  readonly background: string;
  readonly table: string;
}
export interface BoardGameThemeSelection {
  readonly boardId: string;
  readonly fieldId: string;
  readonly piecesId: string;
  readonly environmentId: string;
  readonly customColors: {
    readonly board: string | null;
    readonly field: string | null;
    readonly lightPiece: string | null;
    readonly darkPiece: string | null;
  };
}
export interface ResolvedBoardGameTheme {
  readonly board: BoardSurfaceTheme;
  readonly field: BoardFieldTheme;
  readonly pieces: BoardPieceTheme;
  readonly environment: BoardEnvironmentTheme;
  readonly colors: {
    readonly board: string;
    readonly field: string;
    readonly lightPiece: string;
    readonly darkPiece: string;
  };
}

export const BOARD_SURFACE_THEMES: readonly BoardSurfaceTheme[] = [
  { id: "walnut", name: { en: "Walnut", fa: "چوب گردو" }, surface: "#593522", trim: "#c18a52", edge: "#2c1b15" },
  { id: "royal-gold", name: { en: "Royal Gold", fa: "طلایی سلطنتی" }, surface: "#30231c", trim: "#d6ad63", edge: "#17120f" },
  { id: "white-marble", name: { en: "White Marble", fa: "مرمر سفید" }, surface: "#d9d6cf", trim: "#f7f2e7", edge: "#817f7a" },
  { id: "carbon", name: { en: "Carbon", fa: "کربن" }, surface: "#20252d", trim: "#687584", edge: "#0d1015" },
];
export const BOARD_FIELD_THEMES: readonly BoardFieldTheme[] = [
  { id: "emerald", name: { en: "Emerald Felt", fa: "نمد زمردی" }, surface: "#17624f", lightPoint: "#e7d2ae", darkPoint: "#202b32" },
  { id: "burgundy", name: { en: "Burgundy", fa: "زرشکی" }, surface: "#6a2638", lightPoint: "#f1d9bd", darkPoint: "#321b27" },
  { id: "midnight", name: { en: "Midnight", fa: "نیمه‌شب" }, surface: "#202e46", lightPoint: "#9db9d7", darkPoint: "#455b7c" },
  { id: "sand", name: { en: "Desert Sand", fa: "شن بیابان" }, surface: "#b28a5b", lightPoint: "#f6e7c8", darkPoint: "#6b4d32" },
];
export const BOARD_PIECE_THEMES: readonly BoardPieceTheme[] = [
  { id: "ivory-onyx", name: { en: "Ivory & Onyx", fa: "عاج و اونیکس" }, light: "#f4ead7", dark: "#20232b", lightEdge: "#c8b99f", darkEdge: "#080a0e" },
  { id: "jade-coral", name: { en: "Jade & Coral", fa: "یشمی و مرجانی" }, light: "#69d4ad", dark: "#ed7c79", lightEdge: "#247e63", darkEdge: "#9c454d" },
  { id: "silver-gold", name: { en: "Silver & Gold", fa: "نقره‌ای و طلایی" }, light: "#d7e0e9", dark: "#d6ad63", lightEdge: "#8f9ca9", darkEdge: "#8d682e" },
  { id: "neon-duo", name: { en: "Neon Duo", fa: "نئون دونفره" }, light: "#c6ff4d", dark: "#ff6eb5", lightEdge: "#6f9e16", darkEdge: "#a42e6c" },
];
export const BOARD_ENVIRONMENT_THEMES: readonly BoardEnvironmentTheme[] = [
  { id: "atelier", name: { en: "Atelier", fa: "آتلیه" }, background: "#10151c", table: "#1a222c" },
  { id: "royal-room", name: { en: "Royal Room", fa: "اتاق سلطنتی" }, background: "#171019", table: "#2c1c2b" },
  { id: "arcade", name: { en: "Arcade", fa: "آرکید" }, background: "#090f19", table: "#111d2d" },
  { id: "minimal", name: { en: "Minimal", fa: "مینیمال" }, background: "#e8e9e5", table: "#d0d4cf" },
];

export const DEFAULT_BOARD_GAME_THEME: BoardGameThemeSelection = {
  boardId: "walnut",
  fieldId: "emerald",
  piecesId: "ivory-onyx",
  environmentId: "atelier",
  customColors: { board: null, field: null, lightPiece: null, darkPiece: null },
};

function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}
export function isBoardGameThemeSelection(value: unknown): value is BoardGameThemeSelection {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const selection = value as Record<string, unknown>;
  const colors = selection["customColors"];
  if (typeof colors !== "object" || colors === null || Array.isArray(colors)) return false;
  const custom = colors as Record<string, unknown>;
  return BOARD_SURFACE_THEMES.some((theme) => theme.id === selection["boardId"]) &&
    BOARD_FIELD_THEMES.some((theme) => theme.id === selection["fieldId"]) &&
    BOARD_PIECE_THEMES.some((theme) => theme.id === selection["piecesId"]) &&
    BOARD_ENVIRONMENT_THEMES.some((theme) => theme.id === selection["environmentId"]) &&
    (custom["board"] === null || isHexColor(custom["board"])) &&
    (custom["field"] === null || isHexColor(custom["field"])) &&
    (custom["lightPiece"] === null || isHexColor(custom["lightPiece"])) &&
    (custom["darkPiece"] === null || isHexColor(custom["darkPiece"]));
}

export function resolveBoardGameTheme(selection: BoardGameThemeSelection): ResolvedBoardGameTheme {
  const board = BOARD_SURFACE_THEMES.find((theme) => theme.id === selection.boardId) ?? BOARD_SURFACE_THEMES[0]!;
  const field = BOARD_FIELD_THEMES.find((theme) => theme.id === selection.fieldId) ?? BOARD_FIELD_THEMES[0]!;
  const pieces = BOARD_PIECE_THEMES.find((theme) => theme.id === selection.piecesId) ?? BOARD_PIECE_THEMES[0]!;
  const environment = BOARD_ENVIRONMENT_THEMES.find((theme) => theme.id === selection.environmentId) ?? BOARD_ENVIRONMENT_THEMES[0]!;
  return {
    board, field, pieces, environment,
    colors: {
      board: selection.customColors.board ?? board.surface,
      field: selection.customColors.field ?? field.surface,
      lightPiece: selection.customColors.lightPiece ?? pieces.light,
      darkPiece: selection.customColors.darkPiece ?? pieces.dark,
    },
  };
}

export class BoardGameThemeRepository {
  constructor(private readonly store: VersionedJsonStore, private readonly keyPrefix = "araz-duo:board-theme:") {
    if (!keyPrefix.trim()) throw new TypeError("Board theme storage prefix must not be empty.");
  }
  async load(gameId: string): Promise<StorageReadResult<BoardGameThemeSelection>> {
    return this.store.read(this.keyFor(gameId), 1, isBoardGameThemeSelection);
  }
  async save(gameId: string, selection: BoardGameThemeSelection): Promise<void> {
    if (!isBoardGameThemeSelection(selection)) throw new TypeError("Invalid board game theme selection.");
    await this.store.write(this.keyFor(gameId), 1, selection);
  }
  async reset(gameId: string): Promise<void> {
    await this.store.remove(this.keyFor(gameId));
  }
  private keyFor(gameId: string): string {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId)) throw new TypeError("Board game id must be lowercase kebab-case.");
    return `${this.keyPrefix}${gameId}`;
  }
}
