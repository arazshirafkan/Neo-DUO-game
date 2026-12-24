import { describe, expect, it } from "vitest";
import {
  CRAZY_CHOICE_CARDS,
  continueCrazyHandoff,
  createCrazyChoices,
  finishCrazyChoices,
  getCrazyRoundOutcome,
  nextCrazyRound,
  skipCrazyRound,
  startCrazyChoices,
  submitCrazyChoice,
} from "./crazy-choices";

describe("Crazy Choices private two-player engine", () => {
  it("validates seeds and configurable round limits", () => {
    expect(() => createCrazyChoices(-1)).toThrow(RangeError);
    expect(() => createCrazyChoices(0x1_0000_0000)).toThrow(RangeError);
    expect(() => createCrazyChoices(1, 0)).toThrow(RangeError);
    expect(() => createCrazyChoices(1, 13)).toThrow(RangeError);
  });

  it("ships unique, bilingual, two-option scenarios with safe playful outcomes", () => {
    expect(CRAZY_CHOICE_CARDS.length).toBeGreaterThanOrEqual(10);
    expect(new Set(CRAZY_CHOICE_CARDS.map((card) => card.id)).size).toBe(CRAZY_CHOICE_CARDS.length);
    for (const card of CRAZY_CHOICE_CARDS) {
      expect(card.prompt.en.trim()).not.toBe("");
      expect(card.prompt.fa.trim()).not.toBe("");
      expect(card.options.a.en.trim()).not.toBe("");
      expect(card.options.a.fa.trim()).not.toBe("");
      expect(card.options.b.en.trim()).not.toBe("");
      expect(card.options.b.fa.trim()).not.toBe("");
      expect(card.matched.en.trim()).not.toBe("");
      expect(card.matched.fa.trim()).not.toBe("");
      expect(card.different.en.trim()).not.toBe("");
      expect(card.different.fa.trim()).not.toBe("");
    }
  });

  it("shuffles repeatably and never repeats a card in one deck", () => {
    const first = createCrazyChoices(1234, 8);
    const second = createCrazyChoices(1234, 8);
    expect(first.deck.map((card) => card.id)).toEqual(second.deck.map((card) => card.id));
    expect(new Set(first.deck.map((card) => card.id)).size).toBe(CRAZY_CHOICE_CARDS.length);
  });

  it("keeps the first choice private until the second player has selected", () => {
    const started = startCrazyChoices(createCrazyChoices(5));
    const first = submitCrazyChoice(started, "player-1", "a");
    expect(first.phase).toBe("handoff");
    expect(first.choices).toEqual({ "player-1": "a" });
    expect(submitCrazyChoice(first, "player-1", "b")).toBe(first);
    const secondTurn = continueCrazyHandoff(first);
    expect(secondTurn.phase).toBe("player-2-selecting");
    expect(submitCrazyChoice(secondTurn, "player-1", "b")).toBe(secondTurn);
    expect(submitCrazyChoice(secondTurn, "player-2", "invalid" as "a")).toBe(secondTurn);
  });

  it("scores matching choices and applies the matching consequence", () => {
    const started = startCrazyChoices(createCrazyChoices(9));
    const first = submitCrazyChoice(started, "player-1", "b");
    const secondTurn = continueCrazyHandoff(first);
    const revealed = submitCrazyChoice(secondTurn, "player-2", "b");
    const result = getCrazyRoundOutcome(revealed);
    expect(revealed.phase).toBe("revealed");
    expect(result?.matched).toBe(true);
    expect(result?.points).toBe(2);
    expect(result?.consequence).toEqual(revealed.currentCard?.matched);
    expect(revealed.scores).toEqual({ "player-1": 2, "player-2": 2 });
  });

  it("applies a different-choice consequence without awarding sync points", () => {
    const started = startCrazyChoices(createCrazyChoices(9));
    const first = submitCrazyChoice(started, "player-1", "a");
    const revealed = submitCrazyChoice(continueCrazyHandoff(first), "player-2", "b");
    const result = getCrazyRoundOutcome(revealed);
    expect(result?.matched).toBe(false);
    expect(result?.points).toBe(0);
    expect(result?.consequence).toEqual(revealed.currentCard?.different);
    expect(revealed.scores).toEqual({ "player-1": 0, "player-2": 0 });
  });

  it("supports no-score mode, skip, stop and final-round completion", () => {
    let state = startCrazyChoices(createCrazyChoices(8, 2, true));
    state = skipCrazyRound(state);
    expect(state.skipped).toBe(1);
    expect(state.round).toBe(2);
    state = submitCrazyChoice(state, "player-1", "a");
    state = continueCrazyHandoff(state);
    state = submitCrazyChoice(state, "player-2", "a");
    expect(state.scores).toEqual({ "player-1": 0, "player-2": 0 });
    state = nextCrazyRound(state);
    expect(state.phase).toBe("complete");
    expect(state.history).toHaveLength(1);
    expect(finishCrazyChoices(state)).toBe(state);
  });

  it("can skip a pending private choice and finishes when the final round is skipped", () => {
    let state = startCrazyChoices(createCrazyChoices(21, 2));
    state = submitCrazyChoice(state, "player-1", "a");
    expect(state.phase).toBe("handoff");
    state = skipCrazyRound(state);
    expect(state.phase).toBe("player-1-selecting");
    expect(state.round).toBe(2);
    expect(state.choices).toEqual({});
    expect(state.skipped).toBe(1);
    state = skipCrazyRound(state);
    expect(state.phase).toBe("complete");
    expect(state.currentCard).toBeNull();
    expect(state.skipped).toBe(2);
  });

  it("can stop an active game without leaking a pending choice", () => {
    const first = submitCrazyChoice(startCrazyChoices(createCrazyChoices(17)), "player-1", "a");
    const stopped = finishCrazyChoices(first);
    expect(stopped.phase).toBe("complete");
    expect(stopped.currentCard).toBeNull();
    expect(stopped.choices).toEqual({});
    expect(nextCrazyRound(stopped)).toBe(stopped);
  });
});
