export interface LudoGridPoint {
  readonly row: number;
  readonly col: number;
}

export type LudoBoardColor = "red" | "blue" | "yellow" | "green";

export const LUDO_TRACK_COORDINATES: readonly LudoGridPoint[] = [
  { row: 6, col: 0 }, { row: 6, col: 1 }, { row: 6, col: 2 }, { row: 6, col: 3 },
  { row: 6, col: 4 }, { row: 6, col: 5 }, { row: 5, col: 6 }, { row: 4, col: 6 },
  { row: 3, col: 6 }, { row: 2, col: 6 }, { row: 1, col: 6 }, { row: 0, col: 6 },
  { row: 0, col: 7 }, { row: 0, col: 8 }, { row: 1, col: 8 }, { row: 2, col: 8 },
  { row: 3, col: 8 }, { row: 4, col: 8 }, { row: 5, col: 8 }, { row: 6, col: 9 },
  { row: 6, col: 10 }, { row: 6, col: 11 }, { row: 6, col: 12 }, { row: 6, col: 13 },
  { row: 6, col: 14 }, { row: 7, col: 14 }, { row: 8, col: 14 }, { row: 8, col: 13 },
  { row: 8, col: 12 }, { row: 8, col: 11 }, { row: 8, col: 10 }, { row: 8, col: 9 },
  { row: 9, col: 8 }, { row: 10, col: 8 }, { row: 11, col: 8 }, { row: 12, col: 8 },
  { row: 13, col: 8 }, { row: 14, col: 8 }, { row: 14, col: 7 }, { row: 14, col: 6 },
  { row: 13, col: 6 }, { row: 12, col: 6 }, { row: 11, col: 6 }, { row: 10, col: 6 },
  { row: 9, col: 6 }, { row: 8, col: 5 }, { row: 8, col: 4 }, { row: 8, col: 3 },
  { row: 8, col: 2 }, { row: 8, col: 1 }, { row: 8, col: 0 }, { row: 7, col: 0 },
] as const;

export const LUDO_HOME_LANES: Readonly<Record<LudoBoardColor, readonly LudoGridPoint[]>> = {
  red: [
    { row: 7, col: 1 }, { row: 7, col: 2 }, { row: 7, col: 3 },
    { row: 7, col: 4 }, { row: 7, col: 5 }, { row: 7, col: 6 },
  ],
  blue: [
    { row: 1, col: 7 }, { row: 2, col: 7 }, { row: 3, col: 7 },
    { row: 4, col: 7 }, { row: 5, col: 7 }, { row: 6, col: 7 },
  ],
  yellow: [
    { row: 7, col: 13 }, { row: 7, col: 12 }, { row: 7, col: 11 },
    { row: 7, col: 10 }, { row: 7, col: 9 }, { row: 7, col: 8 },
  ],
  green: [
    { row: 13, col: 7 }, { row: 12, col: 7 }, { row: 11, col: 7 },
    { row: 10, col: 7 }, { row: 9, col: 7 }, { row: 8, col: 7 },
  ],
};

export const LUDO_BASE_POSITIONS: Readonly<Record<LudoBoardColor, readonly LudoGridPoint[]>> = {
  red: [
    { row: 2, col: 2 }, { row: 2, col: 4 }, { row: 4, col: 2 }, { row: 4, col: 4 },
  ],
  blue: [
    { row: 2, col: 10 }, { row: 2, col: 12 }, { row: 4, col: 10 }, { row: 4, col: 12 },
  ],
  yellow: [
    { row: 10, col: 10 }, { row: 10, col: 12 }, { row: 12, col: 10 }, { row: 12, col: 12 },
  ],
  green: [
    { row: 10, col: 2 }, { row: 10, col: 4 }, { row: 12, col: 2 }, { row: 12, col: 4 },
  ],
};

export const LUDO_BASE_REGIONS: Readonly<Record<LudoBoardColor, { readonly row: number; readonly col: number }>> = {
  red: { row: 0, col: 0 },
  blue: { row: 0, col: 9 },
  yellow: { row: 9, col: 9 },
  green: { row: 9, col: 0 },
};

export function ludoProgressToGridPoint(
  color: LudoBoardColor,
  progress: number,
  startIndex: number,
): LudoGridPoint | null {
  if (progress === 57) return { row: 7, col: 7 };
  if (progress >= 51 && progress <= 56) return LUDO_HOME_LANES[color][progress - 51] ?? null;
  if (progress >= 0 && progress <= 50) {
    return LUDO_TRACK_COORDINATES[(startIndex + progress) % LUDO_TRACK_COORDINATES.length] ?? null;
  }
  return null;
}
