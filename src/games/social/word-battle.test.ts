import { describe, expect, it } from "vitest";
import { getWordBank, getWordBattleWinner, normalizeWord, validateWordEntry } from "./word-battle";

describe("Word Battle rules", () => {
  it("normalizes Persian Arabic variants, spacing and Latin case", () => {
    expect(normalizeWord("  كِتاب  ", "fa")).toBe("کتاب");
    expect(normalizeWord("  LONDON ", "en")).toBe("london");
  });

  it("validates words against the offline locale/category bank", () => {
    expect(validateWordEntry("گربه", "fa", "animals", [])).toEqual({ valid: true, normalized: "گربه" });
    expect(validateWordEntry("cat", "en", "animals", []).valid).toBe(true);
    expect(validateWordEntry("London", "en", "animals", [])).toEqual({ valid: false, reason: "unknown" });
  });

  it("rejects empty, oversized and repeated entries after normalization", () => {
    expect(validateWordEntry("  ", "en", "animals", [])).toEqual({ valid: false, reason: "empty" });
    expect(validateWordEntry("x".repeat(33), "en", "animals", [])).toEqual({ valid: false, reason: "too-long" });
    expect(validateWordEntry("كليد", "fa", "objects", ["کلید"])).toEqual({ valid: false, reason: "duplicate" });
    expect(validateWordEntry("CAT", "en", "animals", ["cat"])).toEqual({ valid: false, reason: "duplicate" });
  });

  it("ships non-empty offline word banks for every supported category and locale", () => {
    for (const locale of ["fa", "en"] as const) {
      for (const category of ["animals", "cities", "food", "objects"] as const) {
        expect(getWordBank(locale, category).length).toBeGreaterThanOrEqual(10);
      }
    }
  });


  it("supports an optional harder word bank without network lookup", () => {
    expect(getWordBank("en", "animals", "hard").length).toBeLessThan(getWordBank("en", "animals", "easy").length);
    expect(validateWordEntry("cat", "en", "animals", [], "hard")).toEqual({ valid: false, reason: "unknown" });
    expect(validateWordEntry("horse", "en", "animals", [], "hard").valid).toBe(true);
  });

  it("awards a failed turn to the other player", () => {
    expect(getWordBattleWinner("player-1")).toBe("player-2");
    expect(getWordBattleWinner("player-2")).toBe("player-1");
  });
});
