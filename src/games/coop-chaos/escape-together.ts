export type EscapeDifficulty = "quick" | "full";
export type EscapePhase = "ready" | "player-1-clue" | "player-2-clue" | "solving" | "solved" | "complete";

export interface EscapeRoom {
  readonly id: string;
  readonly title: Readonly<Record<"en" | "fa", string>>;
  readonly player1Clue: Readonly<Record<"en" | "fa", string>>;
  readonly player2Clue: Readonly<Record<"en" | "fa", string>>;
  readonly hint: Readonly<Record<"en" | "fa", string>>;
  readonly answer: string;
}

export interface EscapeSessionState {
  readonly version: 1;
  readonly difficulty: EscapeDifficulty;
  readonly phase: EscapePhase;
  readonly roomIndex: number;
  readonly attempts: number;
  readonly hintsUsed: number;
  readonly wrongAttempts: number;
  readonly hintUsed: boolean;
  readonly codeInput: string;
  readonly lastAttemptCorrect: boolean | null;
}

const ROOMS: readonly EscapeRoom[] = [
  {
    id: "observatory",
    title: { en: "The Observatory", fa: "رصدخانه" },
    player1Clue: { en: "The first digit is the number of sides on a triangle.", fa: "رقم اول، تعداد ضلع‌های یک مثلث است." },
    player2Clue: { en: "The second digit is the number of corners on a square.", fa: "رقم دوم، تعداد گوشه‌های یک مربع است." },
    hint: { en: "Use the clues in the order you received them: player one first, player two second.", fa: "سرنخ‌ها را به همان ترتیب وارد کنید: اول بازیکن اول، بعد بازیکن دوم." },
    answer: "34",
  },
  {
    id: "greenhouse",
    title: { en: "The Greenhouse", fa: "گلخانه" },
    player1Clue: { en: "The first digit is the number of letters in SUN.", fa: "رقم اول، تعداد حروف واژه SUN است." },
    player2Clue: { en: "The second digit is the number of wheels on a bicycle.", fa: "رقم دوم، تعداد چرخ‌های یک دوچرخه است." },
    hint: { en: "Count letters, not sounds. A bicycle has two wheels.", fa: "حروف را بشمارید، نه صداها را. دوچرخه دو چرخ دارد." },
    answer: "32",
  },
  {
    id: "archive",
    title: { en: "The Archive", fa: "بایگانی" },
    player1Clue: { en: "The first digit is the number of vowels in TEAM.", fa: "رقم اول، تعداد حروف صدادار واژه TEAM است." },
    player2Clue: { en: "The second digit is the number of days in a weekend.", fa: "رقم دوم، تعداد روزهای آخر هفته است." },
    hint: { en: "The vowels in TEAM are E and A. A weekend has two days.", fa: "حروف صدادار TEAM دو حرف E و A هستند. آخر هفته دو روز دارد." },
    answer: "22",
  },
  {
    id: "workshop",
    title: { en: "The Workshop", fa: "کارگاه" },
    player1Clue: { en: "The first digit is the number of sides on a hexagon.", fa: "رقم اول، تعداد ضلع‌های یک شش‌ضلعی است." },
    player2Clue: { en: "The second digit is the number of legs on a spider.", fa: "رقم دوم، تعداد پاهای یک عنکبوت است." },
    hint: { en: "A hexagon has six sides. A spider has eight legs.", fa: "شش‌ضلعی شش ضلع دارد و عنکبوت هشت پا." },
    answer: "68",
  },
  {
    id: "harbor",
    title: { en: "The Harbor", fa: "بندرگاه" },
    player1Clue: { en: "The first digit is the number of letters in MOON.", fa: "رقم اول، تعداد حروف واژه MOON است." },
    player2Clue: { en: "The second digit is the number of fingers on one hand.", fa: "رقم دوم، تعداد انگشت‌های یک دست است." },
    hint: { en: "MOON has four letters. One hand has five fingers.", fa: "MOON چهار حرف دارد و یک دست پنج انگشت." },
    answer: "45",
  },
];

const PHASES: readonly EscapePhase[] = ["ready", "player-1-clue", "player-2-clue", "solving", "solved", "complete"];

export function getEscapeRooms(difficulty: EscapeDifficulty): readonly EscapeRoom[] {
  return difficulty === "quick" ? ROOMS.slice(0, 3) : ROOMS;
}

export function createEscapeSession(difficulty: EscapeDifficulty): EscapeSessionState {
  return {
    version: 1,
    difficulty,
    phase: "ready",
    roomIndex: 0,
    attempts: 0,
    hintsUsed: 0,
    wrongAttempts: 0,
    hintUsed: false,
    codeInput: "",
    lastAttemptCorrect: null,
  };
}

export function startEscapeSession(state: EscapeSessionState): EscapeSessionState {
  return state.phase === "ready" ? { ...state, phase: "player-1-clue" } : state;
}

export function passEscapeClue(state: EscapeSessionState): EscapeSessionState {
  return state.phase === "player-1-clue" ? { ...state, phase: "player-2-clue" } : state;
}

export function openEscapeLock(state: EscapeSessionState): EscapeSessionState {
  return state.phase === "player-2-clue" ? { ...state, phase: "solving" } : state;
}

export function setEscapeCode(state: EscapeSessionState, value: string): EscapeSessionState {
  if (state.phase !== "solving") return state;
  return { ...state, codeInput: value.replace(/\D/g, "").slice(0, 2), lastAttemptCorrect: null };
}

export function submitEscapeCode(state: EscapeSessionState): EscapeSessionState {
  if (state.phase !== "solving" || state.codeInput.length !== 2) return state;
  const room = getEscapeRooms(state.difficulty)[state.roomIndex];
  if (!room) return state;
  if (state.codeInput === room.answer) return { ...state, phase: "solved", lastAttemptCorrect: true };
  return {
    ...state,
    attempts: state.attempts + 1,
    wrongAttempts: state.wrongAttempts + 1,
    lastAttemptCorrect: false,
  };
}

export function useEscapeHint(state: EscapeSessionState): EscapeSessionState {
  if (state.phase !== "solving" || state.hintUsed) return state;
  return { ...state, hintUsed: true, hintsUsed: state.hintsUsed + 1 };
}

export function nextEscapeRoom(state: EscapeSessionState): EscapeSessionState {
  if (state.phase !== "solved") return state;
  const rooms = getEscapeRooms(state.difficulty);
  if (state.roomIndex >= rooms.length - 1) return { ...state, phase: "complete" };
  return {
    ...state,
    phase: "player-1-clue",
    roomIndex: state.roomIndex + 1,
    attempts: 0,
    hintUsed: false,
    codeInput: "",
    lastAttemptCorrect: null,
  };
}

export function getCurrentEscapeRoom(state: EscapeSessionState): EscapeRoom | null {
  return getEscapeRooms(state.difficulty)[state.roomIndex] ?? null;
}

export function getEscapeScore(state: EscapeSessionState): number {
  const rooms = getEscapeRooms(state.difficulty);
  const solvedRooms = state.phase === "complete"
    ? rooms.length
    : state.phase === "solved" ? state.roomIndex + 1 : state.roomIndex;
  return Math.max(0, solvedRooms * 100 - state.hintsUsed * 25 - state.wrongAttempts * 5);
}

export function serializeEscapeSession(state: EscapeSessionState): string {
  return JSON.stringify({ version: 1, state });
}

export function restoreEscapeSession(serialized: string | null): EscapeSessionState | null {
  if (!serialized) return null;
  try {
    const parsed: unknown = JSON.parse(serialized);
    if (!parsed || typeof parsed !== "object") return null;
    const envelope = parsed as { version?: unknown; state?: unknown };
    if (envelope.version !== 1 || !envelope.state || typeof envelope.state !== "object") return null;
    const state = envelope.state as Partial<EscapeSessionState>;
    if (state.version !== 1 || (state.difficulty !== "quick" && state.difficulty !== "full")) return null;
    if (!state.phase || !PHASES.includes(state.phase)) return null;
    if (!Number.isInteger(state.roomIndex) || (state.roomIndex as number) < 0 || (state.roomIndex as number) >= getEscapeRooms(state.difficulty).length) return null;
    if (!Number.isInteger(state.attempts) || (state.attempts as number) < 0) return null;
    if (!Number.isInteger(state.hintsUsed) || (state.hintsUsed as number) < 0) return null;
    if (!Number.isInteger(state.wrongAttempts) || (state.wrongAttempts as number) < 0) return null;
    if (typeof state.hintUsed !== "boolean" || typeof state.codeInput !== "string" || !/^\d{0,2}$/.test(state.codeInput)) return null;
    if (state.lastAttemptCorrect !== null && typeof state.lastAttemptCorrect !== "boolean") return null;
    return state as EscapeSessionState;
  } catch {
    return null;
  }
}
