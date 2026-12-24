import { createSeededRandom, seededShuffle } from "./shared/seeded-random";

export interface DrawingPrompt {
  readonly id: string;
  readonly text: Readonly<Record<"en" | "fa", string>>;
  readonly answers: readonly string[];
  readonly hint: Readonly<Record<"en" | "fa", string>>;
}

export type DrawingPhase = "ready" | "drawing" | "handoff" | "guessing" | "revealed" | "complete";
export type DrawingOutcome = "correct" | "revealed" | "time-up" | "skipped" | null;

export type DrawingPlayer = "player-1" | "player-2";

export interface DrawingRoles {
  readonly artist: DrawingPlayer;
  readonly guesser: DrawingPlayer;
}

export function getDrawingRoles(state: DrawingDuelState): DrawingRoles {
  const artist: DrawingPlayer = state.round % 2 === 1 ? "player-1" : "player-2";
  return { artist, guesser: artist === "player-1" ? "player-2" : "player-1" };
}

export interface DrawingDuelState {
  readonly seed: number;
  readonly rounds: number;
  readonly prompts: readonly DrawingPrompt[];
  readonly round: number;
  readonly phase: DrawingPhase;
  readonly score: number;
  readonly skipped: number;
  readonly outcome: DrawingOutcome;
}

export const DRAWING_PROMPTS: readonly DrawingPrompt[] = [
  { id: "lighthouse", text: { en: "Lighthouse", fa: "فانوس دریایی" }, answers: ["lighthouse", "light house", "فانوس دریایی", "برج نور"], hint: { en: "A tall building that guides ships.", fa: "ساختمانی بلند که مسیر کشتی‌ها را نشان می‌دهد." } },
  { id: "cactus", text: { en: "Cactus", fa: "کاکتوس" }, answers: ["cactus", "کاکتوس"], hint: { en: "A desert plant with spines.", fa: "گیاهی بیابانی با تیغ‌های فراوان." } },
  { id: "bicycle", text: { en: "Bicycle", fa: "دوچرخه" }, answers: ["bicycle", "bike", "دوچرخه"], hint: { en: "A two-wheeled ride powered by pedals.", fa: "وسیله‌ای دوچرخ که با رکاب حرکت می‌کند." } },
  { id: "teapot", text: { en: "Teapot", fa: "قوری" }, answers: ["teapot", "tea pot", "قوری"], hint: { en: "A vessel used to brew and pour tea.", fa: "ظرفی برای دم کردن و ریختن چای." } },
  { id: "rainbow", text: { en: "Rainbow", fa: "رنگین‌کمان" }, answers: ["rainbow", "رنگین کمان", "رنگین‌کمان"], hint: { en: "A colorful arc after rain.", fa: "کمانی رنگارنگ که گاهی پس از باران دیده می‌شود." } },
  { id: "turtle", text: { en: "Turtle", fa: "لاک‌پشت" }, answers: ["turtle", "tortoise", "لاک پشت", "لاک‌پشت"], hint: { en: "A slow animal with a protective shell.", fa: "جانوری آرام با لاک محافظ." } },
  { id: "hot-air-balloon", text: { en: "Hot-air balloon", fa: "بالن هوای گرم" }, answers: ["hot air balloon", "balloon", "بالن", "بالن هوای گرم"], hint: { en: "A basket carried by a huge floating envelope.", fa: "سبدی که با یک پوشش بزرگ در آسمان شناور می‌شود." } },
  { id: "hourglass", text: { en: "Hourglass", fa: "ساعت شنی" }, answers: ["hourglass", "hour glass", "ساعت شنی"], hint: { en: "A timer that measures time with falling sand.", fa: "وسیله‌ای که زمان را با شنِ در حال ریزش اندازه می‌گیرد." } },
  { id: "snowman", text: { en: "Snowman", fa: "آدم‌برفی" }, answers: ["snowman", "snow man", "آدم برفی", "آدم‌برفی"], hint: { en: "A person-shaped figure made from snow.", fa: "شکلی شبیه انسان که از برف ساخته می‌شود." } },
  { id: "crown", text: { en: "Crown", fa: "تاج" }, answers: ["crown", "تاج"], hint: { en: "A decorated headpiece worn by a monarch.", fa: "پوشش تزئینی سر که پادشاهان می‌پوشند." } },
  { id: "windmill", text: { en: "Windmill", fa: "آسیاب بادی" }, answers: ["windmill", "wind mill", "آسیاب بادی"], hint: { en: "A structure with blades turned by the wind.", fa: "سازه‌ای با پره‌هایی که با باد می‌چرخند." } },
  { id: "telescope", text: { en: "Telescope", fa: "تلسکوپ" }, answers: ["telescope", "تلسکوپ"], hint: { en: "A tool for observing distant objects in space.", fa: "وسیله‌ای برای دیدن اجرام دوردست آسمان." } },
];

function normalizeAnswer(value: string): string {
  return value.toLocaleLowerCase().normalize("NFKC").replace(/[\u064A]/g, "ی").replace(/[\u0643]/g, "ک").replace(/[\u200c\s\p{P}\p{S}]/gu, "");
}

export function isDrawingGuessCorrect(prompt: DrawingPrompt, guess: string): boolean {
  const normalized = normalizeAnswer(guess.trim());
  return normalized.length > 0 && prompt.answers.some((answer) => normalizeAnswer(answer) === normalized);
}

export function createDrawingDuel(seed: number, rounds = 5): DrawingDuelState {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError("Seed must be an unsigned 32-bit integer.");
  if (!Number.isInteger(rounds) || rounds < 1 || rounds > DRAWING_PROMPTS.length) throw new RangeError("Rounds must be from 1 to the prompt deck size.");
  return { seed, rounds, prompts: seededShuffle(DRAWING_PROMPTS, createSeededRandom(seed)).slice(0, rounds), round: 0, phase: "ready", score: 0, skipped: 0, outcome: null };
}

export function startDrawingDuel(state: DrawingDuelState): DrawingDuelState {
  return state.phase === "ready" ? { ...state, phase: "drawing", round: 1 } : state;
}

export function getDrawingPrompt(state: DrawingDuelState): DrawingPrompt | null {
  return state.prompts[state.round - 1] ?? null;
}

export function passDrawingToGuesser(state: DrawingDuelState): DrawingDuelState {
  return state.phase === "drawing" ? { ...state, phase: "handoff" } : state;
}

export function startDrawingGuess(state: DrawingDuelState): DrawingDuelState {
  return state.phase === "handoff" ? { ...state, phase: "guessing" } : state;
}

export function resolveDrawingGuess(state: DrawingDuelState, prompt: DrawingPrompt, guess: string): DrawingDuelState {
  if (state.phase !== "guessing" || !isDrawingGuessCorrect(prompt, guess)) return state;
  return { ...state, phase: "revealed", score: state.score + 1, outcome: "correct" };
}

export function revealDrawingAnswer(state: DrawingDuelState, outcome: "revealed" | "time-up" = "revealed"): DrawingDuelState {
  return state.phase === "guessing" ? { ...state, phase: "revealed", outcome } : state;
}

export function skipDrawingRound(state: DrawingDuelState): DrawingDuelState {
  return state.phase === "drawing" || state.phase === "guessing"
    ? { ...state, phase: "revealed", skipped: state.skipped + 1, outcome: "skipped" }
    : state;
}

export function nextDrawingRound(state: DrawingDuelState): DrawingDuelState {
  if (state.phase !== "revealed") return state;
  if (state.round >= state.rounds) return { ...state, phase: "complete" };
  return { ...state, phase: "drawing", round: state.round + 1, outcome: null };
}
