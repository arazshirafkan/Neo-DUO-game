export type PuzzleDifficulty = "quick" | "full";
export type PuzzlePlayer = "player-1" | "player-2";
export type PuzzlePhase = "ready" | "clue" | "handoff" | "solve" | "solved" | "complete";

interface PuzzleBase {
  readonly id: string;
  readonly title: Readonly<Record<"en" | "fa", string>>;
  readonly clue: Readonly<Record<"en" | "fa", string>>;
  readonly hint: Readonly<Record<"en" | "fa", string>>;
}

export interface SequencePuzzle extends PuzzleBase {
  readonly kind: "sequence";
  readonly sequence: readonly string[];
  readonly choices: readonly string[];
}

export interface GridPuzzle extends PuzzleBase {
  readonly kind: "grid";
  readonly gridCells: readonly number[];
}

export interface LogicPuzzle extends PuzzleBase {
  readonly kind: "logic";
  readonly logicAnswer: string;
}

export type PuzzleRound = SequencePuzzle | GridPuzzle | LogicPuzzle;

export interface PuzzleSessionState {
  readonly phase: PuzzlePhase;
  readonly difficulty: PuzzleDifficulty;
  readonly roundIndex: number;
  readonly selectedSymbols: readonly string[];
  readonly selectedCells: readonly number[];
  readonly textAnswer: string;
  readonly hintUsed: boolean;
  readonly hintsUsed: number;
  readonly wrongAttempts: number;
  readonly lastAttemptCorrect: boolean | null;
}

const ROUNDS: readonly PuzzleRound[] = [
  {
    id: "star-map",
    kind: "sequence",
    title: { en: "Star Map", fa: "نقشه ستاره‌ها" },
    clue: { en: "Memorize the four symbols in order. Your partner must recreate the sequence.", fa: "چهار نماد را به ترتیب به خاطر بسپارید تا هم‌تیمی‌تان همان توالی را بازسازی کند." },
    hint: { en: "Start with the moon, then follow the exact order shown.", fa: "از ماه شروع کنید و دقیقاً همان ترتیب را به خاطر بسپارید." },
    sequence: ["🌙", "⭐", "🍃", "🎈"],
    choices: ["🌙", "⭐", "🍃", "🎈", "☀️", "💧"],
  },
  {
    id: "signal-grid",
    kind: "grid",
    title: { en: "Signal Grid", fa: "شبکه پیام" },
    clue: { en: "Remember the three lit cells. Your partner must mark the same positions on the blank grid.", fa: "سه خانه روشن را به خاطر بسپارید تا هم‌تیمی‌تان همان موقعیت‌ها را روی شبکه خالی انتخاب کند." },
    hint: { en: "The three cells form a diagonal from top-left to bottom-right.", fa: "سه خانه یک قطر از بالا-چپ تا پایین-راست می‌سازند." },
    gridCells: [0, 4, 8],
  },
  {
    id: "number-lock",
    kind: "logic",
    title: { en: "Number Lock", fa: "قفل عددی" },
    clue: { en: "The code is a two-digit number. Its tens digit is four; its ones digit is half of eight.", fa: "رمز یک عدد دو رقمی است. رقم دهگان چهار و رقم یکان نصف هشت است." },
    hint: { en: "Half of eight is four, so both digits are the same.", fa: "نصف هشت چهار می‌شود؛ پس هر دو رقم یکسان‌اند." },
    logicAnswer: "44",
  },
  {
    id: "echo-sequence",
    kind: "sequence",
    title: { en: "Echo Sequence", fa: "توالی پژواک" },
    clue: { en: "Memorize all five symbols from left to right, then pass the device to your partner.", fa: "هر پنج نماد را از چپ به راست به خاطر بسپارید و دستگاه را به هم‌تیمی‌تان بدهید." },
    hint: { en: "The headphones come first and the castle comes last.", fa: "هدفون اول و قلعه آخر قرار دارد." },
    sequence: ["🎧", "🚀", "🌊", "🌻", "🏰"],
    choices: ["🎧", "🚀", "🌊", "🌻", "🏰", "🍋", "🐢"],
  },
  {
    id: "cross-signal",
    kind: "grid",
    title: { en: "Cross Signal", fa: "علامت ضربدری" },
    clue: { en: "Remember the four lit cells. Your partner must reproduce the cross pattern.", fa: "چهار خانه روشن را به خاطر بسپارید تا هم‌تیمی‌تان الگوی ضربدری را بازسازی کند." },
    hint: { en: "The selected cells are the four middle edge cells.", fa: "خانه‌های انتخاب‌شده چهار خانه میانیِ لبه‌ها هستند." },
    gridCells: [1, 3, 5, 7],
  },
];

const PHASES: readonly PuzzlePhase[] = ["ready", "clue", "handoff", "solve", "solved", "complete"];

export function getPuzzleRounds(difficulty: PuzzleDifficulty): readonly PuzzleRound[] {
  return difficulty === "quick" ? ROUNDS.slice(0, 3) : ROUNDS;
}

export function createPuzzleSession(difficulty: PuzzleDifficulty): PuzzleSessionState {
  return {
    phase: "ready",
    difficulty,
    roundIndex: 0,
    selectedSymbols: [],
    selectedCells: [],
    textAnswer: "",
    hintUsed: false,
    hintsUsed: 0,
    wrongAttempts: 0,
    lastAttemptCorrect: null,
  };
}

export function startPuzzleSession(state: PuzzleSessionState): PuzzleSessionState {
  return state.phase === "ready" ? { ...state, phase: "clue" } : state;
}

export function getPuzzleRoles(state: PuzzleSessionState): Readonly<{ clueHolder: PuzzlePlayer; solver: PuzzlePlayer }> {
  return state.roundIndex % 2 === 0
    ? { clueHolder: "player-1", solver: "player-2" }
    : { clueHolder: "player-2", solver: "player-1" };
}

export function passPuzzleClue(state: PuzzleSessionState): PuzzleSessionState {
  return state.phase === "clue" ? { ...state, phase: "handoff" } : state;
}

export function beginPuzzleSolve(state: PuzzleSessionState): PuzzleSessionState {
  return state.phase === "handoff" ? { ...state, phase: "solve" } : state;
}

export function selectPuzzleSymbol(state: PuzzleSessionState, symbol: string): PuzzleSessionState {
  if (state.phase !== "solve") return state;
  const round = getPuzzleRounds(state.difficulty)[state.roundIndex];
  if (!round || round.kind !== "sequence" || state.selectedSymbols.length >= round.sequence.length || !round.choices.includes(symbol)) return state;
  return { ...state, selectedSymbols: [...state.selectedSymbols, symbol], lastAttemptCorrect: null };
}

export function removeLastPuzzleSymbol(state: PuzzleSessionState): PuzzleSessionState {
  return state.phase === "solve" && state.selectedSymbols.length > 0
    ? { ...state, selectedSymbols: state.selectedSymbols.slice(0, -1), lastAttemptCorrect: null }
    : state;
}

export function togglePuzzleCell(state: PuzzleSessionState, cell: number): PuzzleSessionState {
  if (state.phase !== "solve" || !Number.isInteger(cell) || cell < 0 || cell > 8) return state;
  const round = getPuzzleRounds(state.difficulty)[state.roundIndex];
  if (!round || round.kind !== "grid") return state;
  const selectedCells = state.selectedCells.includes(cell)
    ? state.selectedCells.filter((entry) => entry !== cell)
    : [...state.selectedCells, cell];
  return { ...state, selectedCells, lastAttemptCorrect: null };
}

export function setPuzzleTextAnswer(state: PuzzleSessionState, value: string): PuzzleSessionState {
  if (state.phase !== "solve") return state;
  return { ...state, textAnswer: value.slice(0, 12), lastAttemptCorrect: null };
}

export function submitPuzzleAnswer(state: PuzzleSessionState): PuzzleSessionState {
  if (state.phase !== "solve") return state;
  const round = getPuzzleRounds(state.difficulty)[state.roundIndex];
  if (!round) return state;
  let correct = false;
  if (round.kind === "sequence") {
    correct = state.selectedSymbols.length === round.sequence.length
      && round.sequence.every((symbol, index) => state.selectedSymbols[index] === symbol);
  } else if (round.kind === "grid") {
    const actual = [...state.selectedCells].sort((a, b) => a - b);
    const expected = [...round.gridCells].sort((a, b) => a - b);
    correct = actual.length === expected.length && actual.every((cell, index) => cell === expected[index]);
  } else {
    correct = state.textAnswer.trim().toLowerCase() === round.logicAnswer.toLowerCase();
  }
  return correct
    ? { ...state, phase: "solved", lastAttemptCorrect: true }
    : { ...state, wrongAttempts: state.wrongAttempts + 1, lastAttemptCorrect: false };
}

export function usePuzzleHint(state: PuzzleSessionState): PuzzleSessionState {
  if (state.phase !== "solve" || state.hintUsed) return state;
  return { ...state, hintUsed: true, hintsUsed: state.hintsUsed + 1 };
}

export function nextPuzzleRound(state: PuzzleSessionState): PuzzleSessionState {
  if (state.phase !== "solved") return state;
  const rounds = getPuzzleRounds(state.difficulty);
  if (state.roundIndex >= rounds.length - 1) return { ...state, phase: "complete" };
  return {
    ...state,
    phase: "clue",
    roundIndex: state.roundIndex + 1,
    selectedSymbols: [],
    selectedCells: [],
    textAnswer: "",
    hintUsed: false,
    lastAttemptCorrect: null,
  };
}

export function getCurrentPuzzleRound(state: PuzzleSessionState): PuzzleRound | null {
  return getPuzzleRounds(state.difficulty)[state.roundIndex] ?? null;
}

export function getPuzzleScore(state: PuzzleSessionState): number {
  const rounds = getPuzzleRounds(state.difficulty);
  const solved = state.phase === "complete"
    ? rounds.length
    : state.phase === "solved" ? state.roundIndex + 1 : state.roundIndex;
  return Math.max(0, solved * 100 - state.hintsUsed * 20 - state.wrongAttempts * 5);
}
