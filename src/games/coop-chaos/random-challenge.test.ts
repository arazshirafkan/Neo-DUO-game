import { describe, expect, it } from "vitest";
import {
  RANDOM_CHALLENGES,
  completeRandomChallenge,
  createRandomChallengeSession,
  getChallengeHistoryCount,
  pauseRandomChallenge,
  resumeRandomChallenge,
  skipRandomChallenge,
  startRandomChallenge,
  stopRandomChallenge,
} from "./random-challenge";

describe("Random Challenge session engine", () => {
  it("validates seeds and filters with no available cards", () => {
    expect(() => createRandomChallengeSession(-1)).toThrow(RangeError);
    expect(() => createRandomChallengeSession(0x1_0000_0000)).toThrow(RangeError);
    expect(() => createRandomChallengeSession(1, "unknown" as "all")).toThrow(RangeError);
  });

  it("ships unique, bilingual, accessible challenges across six categories", () => {
    expect(RANDOM_CHALLENGES).toHaveLength(12);
    expect(new Set(RANDOM_CHALLENGES.map((card) => card.id)).size).toBe(12);
    expect(new Set(RANDOM_CHALLENGES.map((card) => card.category)).size).toBe(6);
    for (const card of RANDOM_CHALLENGES) {
      expect(card.title.en.trim()).not.toBe("");
      expect(card.title.fa.trim()).not.toBe("");
      expect(card.instruction.en.trim()).not.toBe("");
      expect(card.instruction.fa.trim()).not.toBe("");
      expect(card.accessibleAlternative.en.trim()).not.toBe("");
      expect(card.accessibleAlternative.fa.trim()).not.toBe("");
      expect([30, 45, 60]).toContain(card.suggestedSeconds);
    }
  });

  it("shuffles repeatably and respects category filters", () => {
    const first = createRandomChallengeSession(42, "creative");
    const second = createRandomChallengeSession(42, "creative");
    expect(first.deck.map((card) => card.id)).toEqual(second.deck.map((card) => card.id));
    expect(first.deck.every((card) => card.category === "creative")).toBe(true);
    expect(first.deck).toHaveLength(2);
  });

  it("records completed and skipped cards without repeats", () => {
    let state = startRandomChallenge(createRandomChallengeSession(9));
    const firstId = state.currentCard?.id;
    state = completeRandomChallenge(state);
    expect(state.phase).toBe("active");
    expect(state.history).toEqual([{ cardId: firstId, outcome: "completed" }]);
    const secondId = state.currentCard?.id;
    state = skipRandomChallenge(state);
    expect(state.currentCard?.id).not.toBe(firstId);
    expect(state.currentCard?.id).not.toBe(secondId);
    expect(getChallengeHistoryCount(state, "completed")).toBe(1);
    expect(getChallengeHistoryCount(state, "skipped")).toBe(1);
  });

  it("supports pause and resume without changing the active card", () => {
    const active = startRandomChallenge(createRandomChallengeSession(7));
    const paused = pauseRandomChallenge(active);
    expect(paused.phase).toBe("paused");
    expect(paused.currentCard).toBe(active.currentCard);
    expect(pauseRandomChallenge(paused)).toBe(paused);
    const resumed = resumeRandomChallenge(paused);
    expect(resumed.phase).toBe("active");
    expect(resumed.currentCard).toBe(active.currentCard);
  });

  it("finishes after the final card and can stop early", () => {
    let state = startRandomChallenge(createRandomChallengeSession(13, "movement"));
    expect(state.deck).toHaveLength(1);
    state = completeRandomChallenge(state);
    expect(state.phase).toBe("active");
    state = completeRandomChallenge(state);
    expect(state.phase).toBe("complete");
    expect(state.currentCard).toBeNull();
    expect(stopRandomChallenge(state)).toBe(state);

    const early = stopRandomChallenge(startRandomChallenge(createRandomChallengeSession(14)));
    expect(early.phase).toBe("complete");
    expect(early.currentCard).toBeNull();
    expect(early.deck).toHaveLength(0);
  });
});
