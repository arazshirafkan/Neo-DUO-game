import { describe, expect, it } from "vitest";
import {
  createPrivateRevealRound,
  getVisiblePrivateAnswers,
  revealPrivateAnswers,
  submitPrivateAnswer,
} from "./private-reveal";

describe("private reveal round", () => {
  it("keeps the other player's answer hidden until both players reveal", () => {
    const first = submitPrivateAnswer(createPrivateRevealRound("r1"), "player-1", "Tea");
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(getVisiblePrivateAnswers(first.round, "player-2")).toEqual({});
    expect(getVisiblePrivateAnswers(first.round, "player-1")).toEqual({ "player-1": "Tea" });

    const second = submitPrivateAnswer(first.round, "player-2", "Coffee");
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    const revealed = revealPrivateAnswers(second.round);
    expect(revealed.ok).toBe(true);
    if (!revealed.ok) return;
    expect(getVisiblePrivateAnswers(revealed.round, "player-1")).toEqual({
      "player-1": "Tea",
      "player-2": "Coffee",
    });
  });

  it("rejects empty, oversized and duplicate submissions", () => {
    const empty = submitPrivateAnswer(createPrivateRevealRound("r1"), "player-1", "  ");
    expect(empty).toEqual({ ok: false, error: "answer-empty" });
    const long = submitPrivateAnswer(createPrivateRevealRound("r1"), "player-1", "x".repeat(501));
    expect(long).toEqual({ ok: false, error: "answer-too-long" });
    const first = submitPrivateAnswer(createPrivateRevealRound("r1"), "player-1", "A");
    if (!first.ok) return;
    expect(submitPrivateAnswer(first.round, "player-1", "B")).toEqual({ ok: false, error: "already-submitted" });
  });

  it("does not allow reveal before both answers exist", () => {
    expect(revealPrivateAnswers(createPrivateRevealRound("r1"))).toEqual({
      ok: false,
      error: "both-answers-required",
    });
  });
});
