import { describe, expect, it } from "vitest";
import { LUDO_SAFE_TRACK_INDICES } from "./engine";
import {
  LUDO_BASE_POSITIONS,
  LUDO_HOME_LANES,
  LUDO_TRACK_COORDINATES,
  ludoProgressToGridPoint,
} from "./board-geometry";

describe("Ludo board geometry", () => {
  it("defines 52 unique cells on the shared track", () => {
    expect(LUDO_TRACK_COORDINATES).toHaveLength(52);
    const keys = LUDO_TRACK_COORDINATES.map(({ row, col }) => `${row}:${col}`);
    expect(new Set(keys).size).toBe(52);
  });

  it("provides six home-lane cells and four base positions for every color", () => {
    for (const color of ["red", "blue", "yellow", "green"] as const) {
      expect(LUDO_HOME_LANES[color]).toHaveLength(6);
      expect(LUDO_BASE_POSITIONS[color]).toHaveLength(4);
    }
  });

  it("keeps safe-square indexes aligned with the shared track", () => {
    expect(LUDO_SAFE_TRACK_INDICES).toEqual([0, 8, 13, 21, 26, 34, 39, 47]);
    expect(LUDO_SAFE_TRACK_INDICES.every((index) => LUDO_TRACK_COORDINATES[index] !== undefined)).toBe(true);
  });

  it("maps each active player's progress into the shared track, home lane and center", () => {
    expect(ludoProgressToGridPoint("red", 0, 0)).toEqual({ row: 6, col: 1 });
    expect(ludoProgressToGridPoint("red", 0, 0)).toEqual(LUDO_TRACK_COORDINATES[0]);
    expect(ludoProgressToGridPoint("yellow", 0, 26)).toEqual({ row: 8, col: 13 });
    expect(ludoProgressToGridPoint("yellow", 0, 26)).toEqual(LUDO_TRACK_COORDINATES[26]);
    expect(ludoProgressToGridPoint("red", 51, 0)).toEqual(LUDO_HOME_LANES.red[0]);
    expect(ludoProgressToGridPoint("yellow", 56, 26)).toEqual(LUDO_HOME_LANES.yellow[5]);
    expect(ludoProgressToGridPoint("red", 57, 0)).toEqual({ row: 7, col: 7 });
    expect(ludoProgressToGridPoint("red", -1, 0)).toBeNull();
  });
});
