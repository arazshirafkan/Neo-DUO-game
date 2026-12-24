import { createSeededRandom, pickWeighted } from "./shared/seeded-random";

export type LuckyPlayer = "player-1" | "player-2";
export type LuckyAction = "brace" | "adapt" | "boost";
export type LuckyPhase = "ready" | "player-1-selecting" | "handoff" | "player-2-selecting" | "revealed" | "complete";

export interface LuckyEvent {
  readonly id: string;
  readonly title: Readonly<Record<"en" | "fa", string>>;
  readonly description: Readonly<Record<"en" | "fa", string>>;
  readonly weight: number;
  readonly points: Readonly<Record<LuckyAction, number>>;
}

export interface LuckyRoundResult {
  readonly round: number;
  readonly eventId: string;
  readonly choices: Readonly<Record<LuckyPlayer, LuckyAction>>;
  readonly points: Readonly<Record<LuckyPlayer, number>>;
  readonly energy: Readonly<Record<LuckyPlayer, number>>;
  readonly roundWinner: LuckyPlayer | "draw";
}

export interface LuckyBattleState {
  readonly phase: LuckyPhase;
  readonly seed: number;
  readonly rounds: number;
  readonly round: number;
  readonly eventId: string | null;
  readonly choices: Readonly<Partial<Record<LuckyPlayer, LuckyAction>>>;
  readonly scores: Readonly<Record<LuckyPlayer, number>>;
  readonly energy: Readonly<Record<LuckyPlayer, number>>;
  readonly history: readonly LuckyRoundResult[];
}

export const LUCKY_EVENTS: readonly LuckyEvent[] = [
  { id: "tailwind", title: { en: "Tailwind", fa: "باد موافق" }, description: { en: "A strong tailwind rewards bold momentum.", fa: "باد موافق، حرکت‌های جسورانه را تقویت می‌کند." }, weight: 3, points: { brace: 1, adapt: 2, boost: 4 } },
  { id: "crosswind", title: { en: "Crosswind", fa: "باد جانبی" }, description: { en: "A crosswind makes steady footing valuable.", fa: "باد جانبی، حفظ تعادل و احتیاط را ارزشمند می‌کند." }, weight: 2, points: { brace: 4, adapt: 2, boost: 1 } },
  { id: "dense-fog", title: { en: "Dense Fog", fa: "مه غلیظ" }, description: { en: "Visibility drops. Flexible plans have the edge.", fa: "دید کم شده است؛ برنامه منعطف شانس بیشتری دارد." }, weight: 2, points: { brace: 2, adapt: 4, boost: 1 } },
  { id: "rainfall", title: { en: "Sudden Rain", fa: "باران ناگهانی" }, description: { en: "The ground is slippery. Protect your footing.", fa: "زمین لغزنده است؛ مراقب تعادل خود باشید." }, weight: 2, points: { brace: 4, adapt: 2, boost: 1 } },
  { id: "clear-skies", title: { en: "Clear Skies", fa: "آسمان صاف" }, description: { en: "Perfect conditions reward a well-timed push.", fa: "شرایط عالی است؛ یک حرکت به‌موقع نتیجه خوبی دارد." }, weight: 3, points: { brace: 1, adapt: 2, boost: 4 } },
  { id: "rocky-path", title: { en: "Rocky Path", fa: "مسیر سنگلاخی" }, description: { en: "The route is rough. Careful movement beats haste.", fa: "مسیر ناهموار است؛ حرکت حساب‌شده بهتر از عجله است." }, weight: 1, points: { brace: 4, adapt: 3, boost: 0 } },
];

const MAX_ENERGY = 5;
const ACTION_COST: Readonly<Record<LuckyAction, number>> = { brace: 0, adapt: 1, boost: 2 };

function drawEvent(seed: number, round: number): LuckyEvent {
  const roundSeed = (seed + round * 2654435761) >>> 0;
  const random = createSeededRandom(roundSeed);
  return pickWeighted(LUCKY_EVENTS.map((event) => ({ value: event, weight: event.weight })), random);
}

export function createLuckyBattle(seed: number, rounds = 5): LuckyBattleState {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError("Seed must be an unsigned 32-bit integer.");
  if (!Number.isInteger(rounds) || rounds < 1 || rounds > 10) throw new RangeError("Rounds must be an integer from 1 to 10.");
  return {
    phase: "ready", seed, rounds, round: 0, eventId: null, choices: {},
    scores: { "player-1": 0, "player-2": 0 },
    energy: { "player-1": MAX_ENERGY, "player-2": MAX_ENERGY },
    history: [],
  };
}

export function startLuckyBattle(state: LuckyBattleState): LuckyBattleState {
  if (state.phase !== "ready") return state;
  return { ...state, phase: "player-1-selecting", round: 1, eventId: drawEvent(state.seed, 1).id };
}

export function getLuckyEvent(state: LuckyBattleState): LuckyEvent | null {
  return LUCKY_EVENTS.find((event) => event.id === state.eventId) ?? null;
}

export function getLuckyLegalActions(energy: number): readonly LuckyAction[] {
  return (["brace", "adapt", "boost"] as const).filter((action) => energy >= ACTION_COST[action]);
}

export function submitLuckyAction(state: LuckyBattleState, player: LuckyPlayer, action: LuckyAction): LuckyBattleState {
  if (state.phase === "player-1-selecting" && player === "player-1" && !state.choices["player-1"]) {
    if (!getLuckyLegalActions(state.energy[player]).includes(action)) return state;
    return { ...state, phase: "handoff", choices: { "player-1": action } };
  }
  if (state.phase !== "player-2-selecting" || player !== "player-2" || !state.choices["player-1"] || state.choices["player-2"]) return state;
  if (!getLuckyLegalActions(state.energy[player]).includes(action)) return state;
  const event = getLuckyEvent(state);
  if (!event) return state;
  const choices = { "player-1": state.choices["player-1"], "player-2": action } as const;
  const points = { "player-1": event.points[choices["player-1"]], "player-2": event.points[action] };
  const energy = {
    "player-1": Math.min(MAX_ENERGY, state.energy["player-1"] - ACTION_COST[choices["player-1"]] + (choices["player-1"] === "brace" ? 1 : 0)),
    "player-2": Math.min(MAX_ENERGY, state.energy["player-2"] - ACTION_COST[action] + (action === "brace" ? 1 : 0)),
  };
  const roundWinner = points["player-1"] === points["player-2"] ? "draw" : points["player-1"] > points["player-2"] ? "player-1" : "player-2";
  const result: LuckyRoundResult = { round: state.round, eventId: event.id, choices, points, energy, roundWinner };
  return {
    ...state, phase: "revealed", choices, energy,
    scores: { "player-1": state.scores["player-1"] + points["player-1"], "player-2": state.scores["player-2"] + points["player-2"] },
    history: [...state.history, result],
  };
}

export function continueLuckyHandoff(state: LuckyBattleState): LuckyBattleState {
  return state.phase === "handoff" ? { ...state, phase: "player-2-selecting" } : state;
}

export function nextLuckyRound(state: LuckyBattleState): LuckyBattleState {
  if (state.phase !== "revealed") return state;
  if (state.round >= state.rounds) return { ...state, phase: "complete", eventId: null, choices: {} };
  const round = state.round + 1;
  return { ...state, phase: "player-1-selecting", round, eventId: drawEvent(state.seed, round).id, choices: {} };
}

export function getLuckyWinner(state: LuckyBattleState): LuckyPlayer | "draw" | null {
  if (state.phase !== "complete") return null;
  if (state.scores["player-1"] === state.scores["player-2"]) return "draw";
  return state.scores["player-1"] > state.scores["player-2"] ? "player-1" : "player-2";
}
