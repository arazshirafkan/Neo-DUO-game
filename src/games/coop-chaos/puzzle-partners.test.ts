import { describe, expect, it } from "vitest";
import {
  beginPuzzleSolve,
  createPuzzleSession,
  getCurrentPuzzleRound,
  getPuzzleRoles,
  getPuzzleScore,
  nextPuzzleRound,
  passPuzzleClue,
  selectPuzzleSymbol,
  setPuzzleTextAnswer,
  startPuzzleSession,
  submitPuzzleAnswer,
  togglePuzzleCell,
  usePuzzleHint,
} from "./puzzle-partners";

function startSolver(difficulty: "quick" | "full" = "quick") {
  return beginPuzzleSolve(passPuzzleClue(startPuzzleSession(createPuzzleSession(difficulty))));
}

describe("Puzzle Partners asymmetric co-op rounds", () => {
  it("hides the clue behind an explicit handoff phase and alternates roles", () => {
    const first = startPuzzleSession(createPuzzleSession("quick"));
    expect(getPuzzleRoles(first)).toEqual({ clueHolder: "player-1", solver: "player-2" });
    expect(passPuzzleClue(first).phase).toBe("handoff");
    const second = nextPuzzleRound(submitPuzzleAnswer({
      ...startSolver(),
      selectedSymbols: ["🌙", "⭐", "🍃", "🎈"],
    }));
    expect(second.roundIndex).toBe(1);
    expect(getPuzzleRoles(second)).toEqual({ clueHolder: "player-2", solver: "player-1" });
  });

  it("checks sequence order, not just symbol membership", () => {
    const solver = startSolver();
    const wrong = ["⭐", "🌙", "🍃", "🎈"].reduce((state, symbol) => selectPuzzleSymbol(state, symbol), solver);
    expect(submitPuzzleAnswer(wrong).lastAttemptCorrect).toBe(false);
    const correct = ["🌙", "⭐", "🍃", "🎈"].reduce((state, symbol) => selectPuzzleSymbol(state, symbol), solver);
    expect(submitPuzzleAnswer(correct).phase).toBe("solved");
  });

  it("requires the exact grid cells and supports toggling a selection off", () => {
    let solver = nextPuzzleRound(submitPuzzleAnswer({
      ...startSolver(),
      selectedSymbols: ["🌙", "⭐", "🍃", "🎈"],
    }));
    solver = startSolver("quick");
    solver = nextPuzzleRound(submitPuzzleAnswer({
      ...solver,
      selectedSymbols: ["🌙", "⭐", "🍃", "🎈"],
    }));
    const gridSolver = beginPuzzleSolve(passPuzzleClue(solver));
    const selected = [0, 4, 7].reduce((state, cell) => togglePuzzleCell(state, cell), gridSolver);
    expect(submitPuzzleAnswer(selected).lastAttemptCorrect).toBe(false);
    const corrected = togglePuzzleCell(selected, 7);
    const final = togglePuzzleCell(corrected, 8);
    expect(submitPuzzleAnswer(final).phase).toBe("solved");
  });

  it("uses a one-time hint and applies the score penalty", () => {
    const solver = startSolver();
    const hinted = usePuzzleHint(solver);
    expect(hinted.hintUsed).toBe(true);
    expect(hinted.hintsUsed).toBe(1);
    expect(usePuzzleHint(hinted)).toBe(hinted);
    const solved = submitPuzzleAnswer({
      ...hinted,
      selectedSymbols: ["🌙", "⭐", "🍃", "🎈"],
    });
    expect(getPuzzleScore(solved)).toBe(80);
  });

  it("supports the logic round and completes the quick mission", () => {
    let state = startSolver();
    state = submitPuzzleAnswer({ ...state, selectedSymbols: ["🌙", "⭐", "🍃", "🎈"] });
    state = nextPuzzleRound(state);
    state = beginPuzzleSolve(passPuzzleClue(state));
    state = submitPuzzleAnswer({ ...state, selectedCells: [0, 4, 8] });
    state = nextPuzzleRound(state);
    state = beginPuzzleSolve(passPuzzleClue(state));
    expect(getCurrentPuzzleRound(state)?.kind).toBe("logic");
    state = submitPuzzleAnswer(setPuzzleTextAnswer(state, "44"));
    state = nextPuzzleRound(state);
    expect(state.phase).toBe("complete");
    expect(getPuzzleScore(state)).toBe(300);
  });
});
