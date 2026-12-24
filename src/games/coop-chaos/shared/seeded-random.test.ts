import { describe, expect, it } from "vitest";
import { createSeededRandom, pickWeighted, seededShuffle } from "./seeded-random";

describe("seeded random utilities", () => {
  it("replays the same sequence for the same seed", () => {
    const first = createSeededRandom(42);
    const second = createSeededRandom(42);
    expect(Array.from({ length: 20 }, first)).toEqual(Array.from({ length: 20 }, second));
  });

  it("produces different sequences for different seeds", () => {
    const first = createSeededRandom(42);
    const second = createSeededRandom(43);
    expect(Array.from({ length: 8 }, first)).not.toEqual(Array.from({ length: 8 }, second));
  });

  it("rejects unsafe seeds", () => {
    expect(() => createSeededRandom(Number.NaN)).toThrow(TypeError);
    expect(() => createSeededRandom(1.5)).toThrow(TypeError);
  });

  it("selects weighted outcomes deterministically and respects zero weights", () => {
    const options = [
      { value: "common", weight: 8 },
      { value: "rare", weight: 2 },
      { value: "impossible", weight: 0 },
    ] as const;
    expect(pickWeighted(options, () => 0)).toBe("common");
    expect(pickWeighted(options, () => 0.81)).toBe("rare");
    expect(pickWeighted(options, () => 0.999)).toBe("rare");
  });

  it("validates weighted decks and random source bounds", () => {
    expect(() => pickWeighted([], () => 0)).toThrow(RangeError);
    expect(() => pickWeighted([{ value: "x", weight: 0 }], () => 0)).toThrow(RangeError);
    expect(() => pickWeighted([{ value: "x", weight: -1 }], () => 0)).toThrow(RangeError);
    expect(() => pickWeighted([{ value: "x", weight: 1 }], () => 1)).toThrow(RangeError);
  });

  it("shuffles without mutating the source and is replayable", () => {
    const source = [1, 2, 3, 4, 5, 6];
    const first = seededShuffle(source, createSeededRandom(2026));
    const second = seededShuffle(source, createSeededRandom(2026));
    expect(first).toEqual(second);
    expect([...first].sort()).toEqual(source);
    expect(source).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("handles empty and singleton shuffles", () => {
    expect(seededShuffle([], createSeededRandom(1))).toEqual([]);
    expect(seededShuffle(["only"], createSeededRandom(1))).toEqual(["only"]);
  });
});
