import { describe, expect, it } from "vitest";
import { formatLudoEvent, ludoCopy } from "./copy";

describe("Ludo localization", () => {
  it("provides complete rules and three-six feedback in English and Persian", () => {
    for (const locale of ["en", "fa"] as const) {
      expect(ludoCopy[locale].rulesText.length).toBeGreaterThan(80);
      expect(ludoCopy[locale].threeSixes.length).toBeGreaterThan(20);
      expect(formatLudoEvent("three-sixes", ludoCopy[locale])).toBe(ludoCopy[locale].eventThreeSixes);
    }
  });

  it("formats every engine event without exposing internal event keys", () => {
    for (const locale of ["en", "fa"] as const) {
      const copy = ludoCopy[locale];
      for (const event of ["roll", "no-move", "move", "capture", "home", "win", "three-sixes"] as const) {
        expect(formatLudoEvent(event, copy)).not.toBe(event);
      }
      expect(formatLudoEvent(null, copy)).toBe("");
    }
  });
});
