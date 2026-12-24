import { createSeededRandom, seededShuffle } from "./shared/seeded-random";

export type TwinLane = "left" | "center" | "right";
export type TwinSystem = "shield" | "scan" | "boost";
export type TwinPhase = "ready" | "navigator-selecting" | "handoff" | "engineer-selecting" | "resolved" | "complete" | "failed";

export interface TwinHazard {
  readonly id: string;
  readonly title: Readonly<Record<"en" | "fa", string>>;
  readonly description: Readonly<Record<"en" | "fa", string>>;
  readonly lane: TwinLane;
  readonly counter: TwinSystem;
}

export interface TwinSectorResult {
  readonly sector: number;
  readonly hazardId: string;
  readonly lane: TwinLane;
  readonly system: TwinSystem;
  readonly outcome: "avoided" | "overcome" | "hit";
  readonly points: number;
  readonly health: number;
}

export interface TwinControlState {
  readonly seed: number;
  readonly sectors: readonly TwinHazard[];
  readonly phase: TwinPhase;
  readonly sector: number;
  readonly laneChoice: TwinLane | null;
  readonly systemChoice: TwinSystem | null;
  readonly score: number;
  readonly health: number;
  readonly history: readonly TwinSectorResult[];
}

export const TWIN_HAZARDS: readonly TwinHazard[] = [
  { id: "falling-rocks", title: { en: "Falling rocks", fa: "ریزش سنگ" }, description: { en: "A rockslide blocks one lane. Shield systems can absorb the impact.", fa: "ریزش سنگ یک مسیر را بسته است؛ سپر می‌تواند ضربه را مهار کند." }, lane: "left", counter: "shield" },
  { id: "signal-jam", title: { en: "Signal interference", fa: "اختلال سیگنال" }, description: { en: "A confusing signal hides the safe route. Scan before committing.", fa: "سیگنال‌های گمراه‌کننده مسیر امن را پنهان کرده‌اند؛ اسکن کن." }, lane: "center", counter: "scan" },
  { id: "energy-gate", title: { en: "Energy gate", fa: "دروازه انرژی" }, description: { en: "A power gate rewards a timed boost through its opening.", fa: "دروازه انرژی با یک شتاب به‌موقع قابل عبور است." }, lane: "right", counter: "boost" },
  { id: "broken-bridge", title: { en: "Broken bridge", fa: "پل شکسته" }, description: { en: "A damaged bridge needs a shield to stabilize the crossing.", fa: "پل آسیب‌دیده برای عبور به سپر نیاز دارد." }, lane: "center", counter: "shield" },
  { id: "moving-lasers", title: { en: "Moving lasers", fa: "پرتوهای متحرک" }, description: { en: "A shifting laser grid is easiest to read with a scan.", fa: "خواندن الگوی لیزرهای متحرک با اسکن دقیق‌تر است." }, lane: "left", counter: "scan" },
  { id: "wind-tunnel", title: { en: "Wind tunnel", fa: "تونل باد" }, description: { en: "A sudden gust calls for a controlled boost.", fa: "تندباد ناگهانی به یک شتاب کنترل‌شده نیاز دارد." }, lane: "right", counter: "boost" },
];

export function createTwinControl(seed: number): TwinControlState {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError("Seed must be an unsigned 32-bit integer.");
  const sectors = seededShuffle(TWIN_HAZARDS, createSeededRandom(seed)).slice(0, 5);
  return { seed, sectors, phase: "ready", sector: 0, laneChoice: null, systemChoice: null, score: 0, health: 3, history: [] };
}

export function startTwinControl(state: TwinControlState): TwinControlState {
  return state.phase === "ready" ? { ...state, phase: "navigator-selecting", sector: 1 } : state;
}

export function getTwinHazard(state: TwinControlState): TwinHazard | null {
  return state.sectors[state.sector - 1] ?? null;
}

export function chooseTwinLane(state: TwinControlState, lane: TwinLane): TwinControlState {
  if (state.phase !== "navigator-selecting") return state;
  return { ...state, phase: "handoff", laneChoice: lane };
}

export function passTwinControl(state: TwinControlState): TwinControlState {
  return state.phase === "handoff" ? { ...state, phase: "engineer-selecting" } : state;
}

export function chooseTwinSystem(state: TwinControlState, system: TwinSystem): TwinControlState {
  if (state.phase !== "engineer-selecting" || !state.laneChoice) return state;
  const hazard = getTwinHazard(state);
  if (!hazard) return state;
  const safeLane = state.laneChoice !== hazard.lane;
  const outcome = safeLane ? "avoided" : system === hazard.counter ? "overcome" : "hit";
  const points = outcome === "avoided" ? 1 : outcome === "overcome" ? 3 : 0;
  const health = Math.max(0, state.health - (outcome === "hit" ? 1 : 0));
  const result: TwinSectorResult = { sector: state.sector, hazardId: hazard.id, lane: state.laneChoice, system, outcome, points, health };
  const failed = health === 0;
  const complete = !failed && state.sector >= state.sectors.length;
  return {
    ...state,
    phase: failed ? "failed" : complete ? "complete" : "resolved",
    systemChoice: system,
    score: state.score + points,
    health,
    history: [...state.history, result],
  };
}

export function nextTwinSector(state: TwinControlState): TwinControlState {
  if (state.phase !== "resolved") return state;
  return { ...state, phase: "navigator-selecting", sector: state.sector + 1, laneChoice: null, systemChoice: null };
}

export function getTwinResult(state: TwinControlState): "success" | "needs-retry" | null {
  if (state.phase === "complete") return "success";
  if (state.phase === "failed") return "needs-retry";
  return null;
}
