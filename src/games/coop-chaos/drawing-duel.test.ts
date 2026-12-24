import { describe, expect, it } from "vitest";
import {
  DRAWING_PROMPTS,
  getDrawingRoles,
  createDrawingDuel,
  getDrawingPrompt,
  isDrawingGuessCorrect,
  nextDrawingRound,
  passDrawingToGuesser,
  resolveDrawingGuess,
  revealDrawingAnswer,
  skipDrawingRound,
  startDrawingDuel,
  startDrawingGuess,
} from "./drawing-duel";

describe("Drawing Duel engine", () => {
  it("validates round counts and creates a deterministic unique prompt deck", () => {
    expect(() => createDrawingDuel(-1)).toThrow(RangeError);
    expect(() => createDrawingDuel(1, 0)).toThrow(RangeError);
    expect(() => createDrawingDuel(1, 13)).toThrow(RangeError);
    const first = createDrawingDuel(42, 5);
    const second = createDrawingDuel(42, 5);
    expect(first.prompts.map((prompt) => prompt.id)).toEqual(second.prompts.map((prompt) => prompt.id));
    expect(new Set(first.prompts.map((prompt) => prompt.id)).size).toBe(5);
    expect(DRAWING_PROMPTS).toHaveLength(12);
    expect(first.phase).toBe("ready");
  });

  it("alternates artist and guesser roles after every completed round", () => {
    let state = startDrawingDuel(createDrawingDuel(314, 3));
    expect(getDrawingRoles(state)).toEqual({ artist: "player-1", guesser: "player-2" });
    state = nextDrawingRound(skipDrawingRound(state));
    expect(getDrawingRoles(state)).toEqual({ artist: "player-2", guesser: "player-1" });
    state = nextDrawingRound(skipDrawingRound(state));
    expect(getDrawingRoles(state)).toEqual({ artist: "player-1", guesser: "player-2" });
  });

  it("normalizes English and Persian answers without accepting empty guesses", () => {
    const rainbow = DRAWING_PROMPTS.find((prompt) => prompt.id === "rainbow")!;
    expect(isDrawingGuessCorrect(rainbow, "RAINBOW")).toBe(true);
    expect(isDrawingGuessCorrect(rainbow, "رنگین‌کمان")).toBe(true);
    expect(isDrawingGuessCorrect(rainbow, "   ")).toBe(false);
    expect(isDrawingGuessCorrect(rainbow, "mountain")).toBe(false);
  });

  it("keeps the answer in the artist phase and only scores a correct guess", () => {
    const ready = createDrawingDuel(123, 3);
    const drawing = startDrawingDuel(ready);
    const prompt = getDrawingPrompt(drawing)!;
    expect(drawing.phase).toBe("drawing");
    const handoff = passDrawingToGuesser(drawing);
    expect(handoff.phase).toBe("handoff");
    const guessing = startDrawingGuess(handoff);
    expect(guessing.phase).toBe("guessing");
    expect(resolveDrawingGuess(guessing, prompt, "not the answer")).toBe(guessing);
    const correct = resolveDrawingGuess(guessing, prompt, prompt.answers[0]!);
    expect(correct.phase).toBe("revealed");
    expect(correct.score).toBe(1);
    expect(correct.outcome).toBe("correct");
  });

  it("supports timeout, reveal and skip without awarding points", () => {
    const drawing = startDrawingDuel(createDrawingDuel(9, 2));
    const guessing = startDrawingGuess(passDrawingToGuesser(drawing));
    const timeout = revealDrawingAnswer(guessing, "time-up");
    expect(timeout.outcome).toBe("time-up");
    expect(timeout.score).toBe(0);
    const revealed = revealDrawingAnswer(guessing);
    expect(revealed.outcome).toBe("revealed");
    const skipped = skipDrawingRound(drawing);
    expect(skipped.outcome).toBe("skipped");
    expect(skipped.skipped).toBe(1);
    expect(skipped.score).toBe(0);
  });

  it("progresses through the configured rounds and completes", () => {
    let state = startDrawingDuel(createDrawingDuel(88, 2));
    state = skipDrawingRound(state);
    state = nextDrawingRound(state);
    expect(state.round).toBe(2);
    expect(state.phase).toBe("drawing");
    state = skipDrawingRound(state);
    state = nextDrawingRound(state);
    expect(state.phase).toBe("complete");
    expect(state.skipped).toBe(2);
    expect(nextDrawingRound(state)).toBe(state);
  });
});
