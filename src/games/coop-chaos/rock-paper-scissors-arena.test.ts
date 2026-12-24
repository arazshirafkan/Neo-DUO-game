import { describe, expect, it } from "vitest";
import {
  createRpsRound,
  getSeriesTarget,
  getSeriesWinner,
  getVisibleRpsChoices,
  resolveRpsRound,
  startRpsPlayerTwo,
  submitRpsChoice,
} from "./rock-paper-scissors-arena";

describe("Rock Paper Scissors Arena rules", () => {
  it("resolves all nine combinations", () => {
    expect(resolveRpsRound("rock", "rock")).toBe("draw");
    expect(resolveRpsRound("rock", "paper")).toBe("player-2");
    expect(resolveRpsRound("rock", "scissors")).toBe("player-1");
    expect(resolveRpsRound("paper", "rock")).toBe("player-1");
    expect(resolveRpsRound("paper", "paper")).toBe("draw");
    expect(resolveRpsRound("paper", "scissors")).toBe("player-2");
    expect(resolveRpsRound("scissors", "rock")).toBe("player-2");
    expect(resolveRpsRound("scissors", "paper")).toBe("player-1");
    expect(resolveRpsRound("scissors", "scissors")).toBe("draw");
  });

  it("keeps the first choice private through the handoff", () => {
    const first = submitRpsChoice(createRpsRound(), "player-1", "rock");
    expect(first.phase).toBe("handoff");
    expect(getVisibleRpsChoices(first)).toEqual({});
    expect(submitRpsChoice(first, "player-1", "paper")).toBe(first);
  });

  it("reveals both choices only after the second player submits", () => {
    const first = submitRpsChoice(createRpsRound(), "player-1", "rock");
    const secondTurn = startRpsPlayerTwo(first);
    const revealed = submitRpsChoice(secondTurn, "player-2", "scissors");
    expect(revealed.phase).toBe("revealed");
    expect(revealed.outcome).toBe("player-1");
    expect(getVisibleRpsChoices(revealed)).toEqual({ "player-1": "rock", "player-2": "scissors" });
  });

  it("rejects out-of-turn and duplicate selections", () => {
    const ready = createRpsRound();
    expect(submitRpsChoice(ready, "player-2", "paper")).toBe(ready);
    const first = submitRpsChoice(ready, "player-1", "rock");
    const secondTurn = startRpsPlayerTwo(first);
    expect(submitRpsChoice(secondTurn, "player-1", "paper")).toBe(secondTurn);
  });

  it("uses a best-of target and ends only when a player reaches it", () => {
    expect(getSeriesTarget(3)).toBe(2);
    expect(getSeriesTarget(5)).toBe(3);
    expect(getSeriesTarget(7)).toBe(4);
    expect(getSeriesWinner({ "player-1": 1, "player-2": 1 }, 3)).toBeNull();
    expect(getSeriesWinner({ "player-1": 2, "player-2": 1 }, 3)).toBe("player-1");
  });
});
