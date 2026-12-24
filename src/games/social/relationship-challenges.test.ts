import { describe, expect, it } from "vitest";
import { RELATIONSHIP_CHALLENGES, selectRelationshipChallenge } from "./relationship-challenges";

describe("Relationship Challenges deck", () => {
  it("provides bilingual, measurable completion criteria and a time limit", () => {
    for (const challenge of RELATIONSHIP_CHALLENGES) {
      expect(challenge.prompt.fa.trim()).not.toBe("");
      expect(challenge.prompt.en.trim()).not.toBe("");
      expect(challenge.completionCriteria.fa.trim()).not.toBe("");
      expect(challenge.completionCriteria.en.trim()).not.toBe("");
      expect(challenge.durationSeconds).toBeGreaterThan(0);
    }
  });

  it("does not repeat a challenge before the deck is exhausted", () => {
    let used: string[] = [];
    for (let index = 0; index < RELATIONSHIP_CHALLENGES.length; index += 1) {
      const result = selectRelationshipChallenge(used, () => 0);
      expect(result.deckReset).toBe(false);
      used = result.usedIds;
    }
    const next = selectRelationshipChallenge(used, () => 0);
    expect(next.deckReset).toBe(true);
    expect(next.usedIds).toHaveLength(1);
  });
});
