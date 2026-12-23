import { describe, expect, it } from "vitest";
import { prepareLieRound, scoreLieGuess, validateLieStatements } from "./two-truths-one-lie";

describe("Two Truths and a Lie rules", () => {
  it("requires three unique non-empty statements and one valid lie index", () => {
    expect(validateLieStatements(["A", "B", "C"], 1)).toBe(true);
    expect(validateLieStatements(["A", "A", "C"], 1)).toBe(false);
    expect(validateLieStatements(["A", "", "C"], 1)).toBe(false);
    expect(validateLieStatements(["A", "B", "C"], 3)).toBe(false);
    expect(validateLieStatements(["A".repeat(161), "B", "C"], 0)).toBe(false);
  });

  it("shuffles statements without losing the lie mapping", () => {
    const round = prepareLieRound(["First", "Second", "Third"], 1, () => 0);
    expect(round).not.toBeNull();
    expect(round!.statements.map((item) => item.text)).toHaveLength(3);
    expect(round!.statements.map((item) => item.position)).toEqual([0, 1, 2]);
    expect(round!.statements[round!.liePosition]?.text).toBe("Second");
  });

  it("rejects malformed author input and scores only the correct position", () => {
    expect(prepareLieRound(["one", "two"], 0)).toBeNull();
    expect(scoreLieGuess(2, 2)).toBe(true);
    expect(scoreLieGuess(1, 2)).toBe(false);
    expect(scoreLieGuess(-1, 2)).toBe(false);
  });
});
