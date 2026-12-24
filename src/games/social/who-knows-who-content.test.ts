import { describe, expect, it } from "vitest";
import { validateSocialContentPack } from "./shared/content";
import { WHO_KNOWS_WHO_CARDS } from "./who-knows-who-content";

describe("Who Knows Who content pack", () => {
  it("contains reviewed, complete Persian and English prompts with unique IDs", () => {
    expect(WHO_KNOWS_WHO_CARDS).toHaveLength(10);
    expect(validateSocialContentPack(WHO_KNOWS_WHO_CARDS, "who-knows-who")).toEqual({
      valid: true,
      cards: WHO_KNOWS_WHO_CARDS,
    });
  });
});
