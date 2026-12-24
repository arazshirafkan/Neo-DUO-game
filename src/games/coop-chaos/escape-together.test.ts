import { describe, expect, it } from "vitest";
import {
  createEscapeSession,
  getCurrentEscapeRoom,
  getEscapeScore,
  nextEscapeRoom,
  openEscapeLock,
  passEscapeClue,
  restoreEscapeSession,
  serializeEscapeSession,
  setEscapeCode,
  startEscapeSession,
  submitEscapeCode,
  useEscapeHint,
} from "./escape-together";

function reachLock(difficulty: "quick" | "full" = "quick") {
  return openEscapeLock(passEscapeClue(startEscapeSession(createEscapeSession(difficulty))));
}

describe("Escape Together cooperative room flow", () => {
  it("keeps the two clues in separate sequential phases", () => {
    const first = startEscapeSession(createEscapeSession("quick"));
    expect(first.phase).toBe("player-1-clue");
    expect(passEscapeClue(first).phase).toBe("player-2-clue");
    expect(openEscapeLock(passEscapeClue(first)).phase).toBe("solving");
  });

  it("allows wrong attempts without trapping the team", () => {
    const lock = reachLock();
    const wrong = submitEscapeCode(setEscapeCode(lock, "00"));
    expect(wrong.phase).toBe("solving");
    expect(wrong.attempts).toBe(1);
    expect(wrong.lastAttemptCorrect).toBe(false);
    expect(submitEscapeCode(setEscapeCode(wrong, "34")).phase).toBe("solved");
  });

  it("charges a hint once and applies the score trade-off", () => {
    const lock = reachLock();
    const hinted = useEscapeHint(lock);
    expect(hinted.hintUsed).toBe(true);
    expect(hinted.hintsUsed).toBe(1);
    expect(useEscapeHint(hinted)).toBe(hinted);
    const solved = submitEscapeCode(setEscapeCode(hinted, "34"));
    expect(getEscapeScore(solved)).toBe(75);
  });

  it("progresses through three quick rooms and completes the session", () => {
    let state = reachLock();
    state = submitEscapeCode(setEscapeCode(state, "34"));
    state = nextEscapeRoom(state);
    expect(state.roomIndex).toBe(1);
    expect(getCurrentEscapeRoom(state)?.id).toBe("greenhouse");
    state = openEscapeLock(passEscapeClue(state));
    state = submitEscapeCode(setEscapeCode(state, "32"));
    state = nextEscapeRoom(state);
    state = openEscapeLock(passEscapeClue(state));
    state = submitEscapeCode(setEscapeCode(state, "22"));
    state = nextEscapeRoom(state);
    expect(state.phase).toBe("complete");
    expect(getEscapeScore(state)).toBe(300);
  });

  it("serializes and restores valid progress while rejecting corrupt data", () => {
    const state = submitEscapeCode(setEscapeCode(reachLock("full"), "34"));
    const restored = restoreEscapeSession(serializeEscapeSession(state));
    expect(restored).toEqual(state);
    expect(restoreEscapeSession("{broken")).toBeNull();
    expect(restoreEscapeSession(JSON.stringify({ version: 2, state }))).toBeNull();
    expect(restoreEscapeSession(JSON.stringify({ version: 1, state: { ...state, roomIndex: 99 } }))).toBeNull();
  });

  it("does not allow invalid phase actions to skip a room", () => {
    const ready = createEscapeSession("quick");
    expect(passEscapeClue(ready)).toBe(ready);
    expect(openEscapeLock(ready)).toBe(ready);
    expect(nextEscapeRoom(ready)).toBe(ready);
  });
});
