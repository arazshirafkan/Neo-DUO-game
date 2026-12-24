import { describe, expect, it } from "vitest";
import { isCorrectPictureGuess, normalizePictureGuess, PICTURE_RIDDLES, selectPictureRiddle } from "./guess-the-picture";

describe("Guess the Picture rules", () => {
  it("normalizes Persian variants and Latin case", () => {
    expect(normalizePictureGuess(" كِتاب‌خوان ", "fa")).toBe("کتابخوان");
    expect(normalizePictureGuess("  TOOTH BRUSH ", "en")).toBe("tooth brush");
  });

  it("accepts localized aliases and rejects unrelated guesses", () => {
    const sunflower = PICTURE_RIDDLES.find((card) => card.id === "sunflower")!;
    expect(isCorrectPictureGuess(sunflower, "گل آفتابگردان", "fa")).toBe(true);
    expect(isCorrectPictureGuess(sunflower, "SUNFLOWER", "en")).toBe(true);
    expect(isCorrectPictureGuess(sunflower, "tulip", "en")).toBe(false);
  });

  it("reveals every card once before resetting the deck", () => {
    let used: string[] = [];
    for (let index = 0; index < PICTURE_RIDDLES.length; index += 1) {
      const selection = selectPictureRiddle(used, () => 0);
      expect(selection.deckReset).toBe(false);
      used = selection.usedIds;
    }
    const next = selectPictureRiddle(used, () => 0);
    expect(next.deckReset).toBe(true);
    expect(next.usedIds).toHaveLength(1);
  });

  it("provides bilingual accessible descriptions and staged hints", () => {
    for (const card of PICTURE_RIDDLES) {
      expect(card.alt.fa.trim()).not.toBe("");
      expect(card.alt.en.trim()).not.toBe("");
      expect(card.hints.fa.length).toBeGreaterThanOrEqual(2);
      expect(card.hints.en.length).toBeGreaterThanOrEqual(2);
    }
  });
});
