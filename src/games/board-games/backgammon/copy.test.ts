import { describe, expect, it } from "vitest";
import { backgammonCopy, formatBackgammonResult } from "./copy";

describe("Backgammon result localization", () => {
  it("formats single, gammon and backgammon points in English", () => {
    expect(formatBackgammonResult("bear-off:1:1x", backgammonCopy.en)).toBe("1 point · Single game (1×)");
    expect(formatBackgammonResult("bear-off:4:2x", backgammonCopy.en)).toBe("4 points · Gammon (2×)");
    expect(formatBackgammonResult("bear-off:6:3x", backgammonCopy.en)).toBe("6 points · Backgammon (3×)");
  });

  it("formats game and cube-drop points in Persian", () => {
    expect(formatBackgammonResult("bear-off:1:1x", backgammonCopy.fa)).toBe("1 امتیاز · برد عادی (1×)");
    expect(formatBackgammonResult("double-drop:2", backgammonCopy.fa)).toBe("پیشنهاد دوبرابر رد شد. 2 امتیاز");
  });

  it("formats match wins in both languages", () => {
    expect(formatBackgammonResult("match-win:7:7", backgammonCopy.en)).toBe("Match winner: 7/7");
    expect(formatBackgammonResult("match-win:7:7", backgammonCopy.fa)).toBe("برنده مسابقه: 7/7");
  });

  it("returns an empty label for malformed result reasons", () => {
    expect(formatBackgammonResult("unknown:3", backgammonCopy.en)).toBe("");
    expect(formatBackgammonResult("bear-off:NaN:2x", backgammonCopy.en)).toBe("");
  });
});
