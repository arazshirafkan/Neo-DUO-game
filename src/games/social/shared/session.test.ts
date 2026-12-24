import { describe, expect, it } from "vitest";
import { createSocialSession, getSocialSessionSnapshot, getVisibleSessionAnswers, isValidSocialSessionSnapshot, reduceSocialSession } from "./session";
import type { SocialContentCard } from "./content";

const cards: SocialContentCard[] = [
  { id: "q1", gameId: "who-knows-who", prompt: { fa: "چه چیزی را ترجیح می‌دهد؟", en: "What do they prefer?" }, type: "question", category: "preferences", intensity: "light", safetyTags: ["skip-allowed"], contentVersion: 1, reviewStatus: "reviewed" },
  { id: "q2", gameId: "who-knows-who", prompt: { fa: "روز ایده‌آل او چیست؟", en: "What is their ideal day?" }, type: "question", category: "daily-life", intensity: "light", safetyTags: ["skip-allowed"], contentVersion: 1, reviewStatus: "reviewed" },
];

describe("social session lifecycle", () => {
  it("draws only the requested game's reviewed cards", () => {
    const initial = createSocialSession("who-knows-who", 2);
    const started = reduceSocialSession(initial, { type: "start", cards, random: () => 0 });
    expect(started.phase).toBe("answering");
    expect(started.currentCard?.id).toBe("q1");
  });

  it("requires each player to submit in turn and hides answers until both submit", () => {
    const started = reduceSocialSession(createSocialSession("who-knows-who"), { type: "start", cards, random: () => 0 });
    const first = reduceSocialSession(started, { type: "submit", player: "player-1", answer: "Tea" });
    expect(first.activePlayer).toBe("player-2");
    expect(first.phase).toBe("answering");
    expect(first.answers["player-2"]).toBeUndefined();
    expect(getVisibleSessionAnswers(first, "player-2")).toEqual({});
    expect(getVisibleSessionAnswers(first, "player-1")).toEqual({ "player-1": "Tea" });
    const second = reduceSocialSession(first, { type: "submit", player: "player-2", answer: "Coffee" });
    expect(second.phase).toBe("revealed");
    expect(second.answers).toEqual({ "player-1": "Tea", "player-2": "Coffee" });
    expect(getVisibleSessionAnswers(second, "player-1")).toEqual({ "player-1": "Tea", "player-2": "Coffee" });
  });

  it("rejects out-of-turn, blank and oversized answers without mutating state", () => {
    const started = reduceSocialSession(createSocialSession("who-knows-who"), { type: "start", cards });
    expect(reduceSocialSession(started, { type: "submit", player: "player-2", answer: "x" })).toEqual(started);
    expect(reduceSocialSession(started, { type: "submit", player: "player-1", answer: " " })).toEqual(started);
    expect(reduceSocialSession(started, { type: "submit", player: "player-1", answer: "x".repeat(501) })).toEqual(started);
  });

  it("supports skip, no-repeat selection and round completion", () => {
    const started = reduceSocialSession(createSocialSession("who-knows-who", 2), { type: "start", cards, random: () => 0 });
    const skipped = reduceSocialSession(started, { type: "skip", cards, random: () => 0 });
    expect(skipped.skipped).toBe(1);
    expect(skipped.currentCard?.id).toBe("q2");
    const first = reduceSocialSession(skipped, { type: "submit", player: "player-2", answer: "A" });
    const second = reduceSocialSession(first, { type: "submit", player: "player-1", answer: "B" });
    const finished = reduceSocialSession(second, { type: "next", cards });
    expect(finished.phase).toBe("finished");
    expect(finished.currentCard).toBeNull();
    expect(finished.answers).toEqual({});
  });

  it("finishes when the final configured round is skipped", () => {
    const started = reduceSocialSession(createSocialSession("who-knows-who", 2), { type: "start", cards, random: () => 0 });
    const second = reduceSocialSession(started, { type: "skip", cards, random: () => 0 });
    expect(second.round).toBe(2);
    const finished = reduceSocialSession(second, { type: "skip", cards, random: () => 0 });
    expect(finished.phase).toBe("finished");
    expect(finished.currentCard).toBeNull();
    expect(finished.skipped).toBe(2);
  });

  it("alternates the first player on every round", () => {
    const started = reduceSocialSession(createSocialSession("who-knows-who", 2), { type: "start", cards, random: () => 0 });
    const first = reduceSocialSession(started, { type: "submit", player: "player-1", answer: "guess" });
    const second = reduceSocialSession(first, { type: "submit", player: "player-2", answer: "truth" });
    const next = reduceSocialSession(second, { type: "next", cards, random: () => 0 });
    expect(next.round).toBe(2);
    expect(next.activePlayer).toBe("player-2");
    const third = reduceSocialSession(next, { type: "submit", player: "player-2", answer: "truth" });
    expect(third.activePlayer).toBe("player-1");
    expect(reduceSocialSession(third, { type: "submit", player: "player-1", answer: "guess" }).phase).toBe("revealed");
  });

  it("resets a session without retaining private answers", () => {
    const started = reduceSocialSession(createSocialSession("who-knows-who"), { type: "start", cards });
    const answered = reduceSocialSession(started, { type: "submit", player: "player-1", answer: "private" });
    const reset = reduceSocialSession(answered, { type: "reset" });
    expect(reset.phase).toBe("ready");
    expect(reset.answers).toEqual({});
    expect(reset.round).toBe(0);
  });

  it("validates snapshots and rejects malformed persisted data", () => {
    const state = createSocialSession("who-knows-who");
    expect(createSocialSession("who-knows-who", Number.NaN).rounds).toBe(8);
    expect(createSocialSession("who-knows-who", 100).rounds).toBe(30);
    expect(isValidSocialSessionSnapshot(state)).toBe(true);
    expect(isValidSocialSessionSnapshot({ ...state, round: -1 })).toBe(false);
    expect(isValidSocialSessionSnapshot({ ...state, answers: { "player-3": "leak" } })).toBe(false);
  });


  it("redacts private free-text answers from persisted session snapshots", () => {
    const started = reduceSocialSession(createSocialSession("who-knows-who"), { type: "start", cards });
    const answered = reduceSocialSession(started, { type: "submit", player: "player-1", answer: "a private disclosure" });
    const snapshot = getSocialSessionSnapshot(answered);
    expect(snapshot.answers).toEqual({});
    expect(isValidSocialSessionSnapshot(snapshot)).toBe(true);
    expect(isValidSocialSessionSnapshot({ ...snapshot, answers: { "player-1": "private text" } })).toBe(false);
  });


  it("supports a game-specific round limit for filtered decks", () => {
    const started = reduceSocialSession(createSocialSession("who-knows-who", 5), { type: "start", cards, rounds: 1 });
    expect(started.rounds).toBe(1);
    const first = reduceSocialSession(started, { type: "submit", player: "player-1", answer: "A" });
    const second = reduceSocialSession(first, { type: "submit", player: "player-2", answer: "B" });
    expect(reduceSocialSession(second, { type: "next", cards }).phase).toBe("finished");
  });


  it("allows the first player to edit a private answer before the second player submits", () => {
    const started = reduceSocialSession(createSocialSession("who-knows-who"), { type: "start", cards });
    const first = reduceSocialSession(started, { type: "submit", player: "player-1", answer: "Old answer" });
    expect(first.activePlayer).toBe("player-2");
    const edited = reduceSocialSession(first, { type: "edit", player: "player-1" });
    expect(edited.activePlayer).toBe("player-1");
    expect(edited.answers).toEqual({});
    const replacement = reduceSocialSession(edited, { type: "submit", player: "player-1", answer: "New answer" });
    expect(replacement.answers["player-1"]).toBe("New answer");
    const second = reduceSocialSession(replacement, { type: "submit", player: "player-2", answer: "Prediction" });
    expect(reduceSocialSession(second, { type: "edit", player: "player-1" })).toEqual(second);
  });

  it("does not allow actions after the session is finished", () => {
    const state = { ...createSocialSession("who-knows-who"), phase: "finished" as const };
    expect(reduceSocialSession(state, { type: "start", cards })).toEqual(state);
  });
});
