import { describe, expect, it, vi } from "vitest";
import { selectNextCard, SOCIAL_GAME_IDS, validateSocialContentPack, type SocialContentCard } from "./content";
import { GAME_CATALOG } from "../../../catalog/game-catalog";

const card = (id: string): SocialContentCard => ({
  id,
  gameId: "would-you-rather",
  prompt: { fa: "گزینه اول یا دوم؟", en: "Option one or two?" },
  type: "choice",
  category: "daily-life",
  intensity: "light",
  choices: [
    { id: "one", label: { fa: "اول", en: "First" } },
    { id: "two", label: { fa: "دوم", en: "Second" } },
  ],
  safetyTags: ["skip-allowed"],
  contentVersion: 1,
  reviewStatus: "reviewed",
});

describe("social content validation", () => {
  it("keeps every Party and Couples game ID aligned with the product catalogue", () => {
    const socialCatalogIds = GAME_CATALOG.filter((game) => game.pack === "party" || game.pack === "couples").map((game) => game.id).sort();
    expect([...SOCIAL_GAME_IDS].sort()).toEqual(socialCatalogIds);
  });
  it("accepts reviewed bilingual cards with valid choice references", () => {
    expect(validateSocialContentPack([card("a")], "would-you-rather")).toEqual({ valid: true, cards: [card("a")] });
  });

  it("rejects duplicate IDs, missing translations and cross-game content", () => {
    const invalid = { ...card("a"), gameId: "truth-or-dare", prompt: { fa: "", en: "Prompt" } };
    const result = validateSocialContentPack([card("a"), invalid], "would-you-rather");
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.issues.some((issue) => issue.message.includes("Duplicate"))).toBe(true);
      expect(result.issues.some((issue) => issue.path.endsWith(".prompt"))).toBe(true);
      expect(result.issues.some((issue) => issue.message.includes("different game"))).toBe(true);
    }
  });

  it("rejects an answer ID that is not present in the choices", () => {
    const result = validateSocialContentPack([{ ...card("a"), answerId: "missing" }]);
    expect(result.valid).toBe(false);
  });

  it("requires at least two unique options for choice prompts", () => {
    const result = validateSocialContentPack([{ ...card("a"), choices: [card("a").choices![0]!] }]);
    expect(result.valid).toBe(false);
  });
});

describe("social card selection", () => {
  it("does not repeat until the deck is exhausted", () => {
    const random = vi.fn().mockReturnValue(0);
    const first = selectNextCard([card("a"), card("b")], [], random);
    const second = selectNextCard([card("a"), card("b")], first?.usedIds ?? [], random);
    expect(first?.card.id).toBe("a");
    expect(second?.card.id).toBe("b");
    expect(second?.deckReset).toBe(false);
  });

  it("resets the used deck only after every card has appeared", () => {
    const result = selectNextCard([card("a"), card("b")], ["a", "b"], () => 0.9);
    expect(result?.deckReset).toBe(true);
    expect(result?.card.id).toBe("b");
    expect(result?.usedIds).toEqual(["b"]);
  });

  it("never serves draft content and handles invalid random values deterministically", () => {
    expect(selectNextCard([], [])).toBeNull();
    expect(selectNextCard([{ ...card("draft"), reviewStatus: "draft" }], [])).toBeNull();
    expect(selectNextCard([card("a")], [], () => Number.NaN)?.card.id).toBe("a");
  });
});
