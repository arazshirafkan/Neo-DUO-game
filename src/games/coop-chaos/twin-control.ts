import { createSeededRandom, seededShuffle } from "./shared/seeded-random";

export type TwinAxisInput = -1 | 0 | 1;
export interface TwinInput {
  readonly horizontal: TwinAxisInput;
  readonly vertical: TwinAxisInput;
}
export interface TwinObstacle {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}
export interface TwinStage {
  readonly id: string;
  readonly title: Readonly<Record<"en" | "fa", string>>;
  readonly goalY: number;
  readonly obstacles: readonly TwinObstacle[];
}
export type TwinPhase = "ready" | "playing" | "paused" | "stage-complete" | "complete" | "failed";

export interface TwinControlState {
  readonly seed: number;
  readonly stages: readonly TwinStage[];
  readonly phase: TwinPhase;
  readonly stageIndex: number;
  readonly x: number;
  readonly y: number;
  readonly health: number;
  readonly score: number;
  readonly collisions: number;
  readonly stageTicks: number;
  readonly totalTicks: number;
}

export const TWIN_AVATAR_RADIUS = 4;
export const TWIN_MOVE_STEP = 2.5;
export const TWIN_START = { x: 10, y: 50 } as const;
export const TWIN_GOAL_X = 90;

export const TWIN_STAGES: readonly TwinStage[] = [
  {
    id: "rock-garden", title: { en: "Rock garden", fa: "باغ سنگی" }, goalY: 50,
    obstacles: [{ id: "rock-a", x: 38, y: 50, radius: 9 }, { id: "rock-b", x: 62, y: 30, radius: 8 }],
  },
  {
    id: "wind-corridor", title: { en: "Wind corridor", fa: "راهروی باد" }, goalY: 50,
    obstacles: [{ id: "gust-a", x: 32, y: 34, radius: 8 }, { id: "gust-b", x: 54, y: 66, radius: 9 }, { id: "gust-c", x: 74, y: 35, radius: 7 }],
  },
  {
    id: "laser-field", title: { en: "Laser field", fa: "میدان لیزر" }, goalY: 30,
    obstacles: [{ id: "laser-a", x: 30, y: 50, radius: 8 }, { id: "laser-b", x: 52, y: 25, radius: 8 }, { id: "laser-c", x: 70, y: 58, radius: 8 }],
  },
  {
    id: "crystal-pass", title: { en: "Crystal pass", fa: "گذرگاه بلور" }, goalY: 68,
    obstacles: [{ id: "crystal-a", x: 35, y: 70, radius: 8 }, { id: "crystal-b", x: 55, y: 35, radius: 9 }, { id: "crystal-c", x: 76, y: 70, radius: 8 }],
  },
];

export function createTwinControl(seed: number, stageCount = 3): TwinControlState {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError("Seed must be an unsigned 32-bit integer.");
  if (!Number.isInteger(stageCount) || stageCount < 1 || stageCount > TWIN_STAGES.length) throw new RangeError("Stage count must be between 1 and 4.");
  return {
    seed, stages: seededShuffle(TWIN_STAGES, createSeededRandom(seed)).slice(0, stageCount),
    phase: "ready", stageIndex: 0, x: TWIN_START.x, y: TWIN_START.y,
    health: 3, score: 0, collisions: 0, stageTicks: 0, totalTicks: 0,
  };
}

export function startTwinControl(state: TwinControlState): TwinControlState {
  return state.phase === "ready" ? { ...state, phase: "playing" } : state;
}

export function getTwinStage(state: TwinControlState): TwinStage | null {
  return state.stages[state.stageIndex] ?? null;
}

export function stepTwinControl(state: TwinControlState, input: TwinInput): TwinControlState {
  if (state.phase !== "playing" || (input.horizontal === 0 && input.vertical === 0)) return state;
  const x = Math.max(TWIN_AVATAR_RADIUS, Math.min(100 - TWIN_AVATAR_RADIUS, state.x + input.horizontal * TWIN_MOVE_STEP));
  const y = Math.max(TWIN_AVATAR_RADIUS, Math.min(100 - TWIN_AVATAR_RADIUS, state.y + input.vertical * TWIN_MOVE_STEP));
  const stage = getTwinStage(state);
  if (!stage) return state;
  const collision = stage.obstacles.some((obstacle) => {
    const dx = x - obstacle.x;
    const dy = y - obstacle.y;
    const radius = TWIN_AVATAR_RADIUS + obstacle.radius;
    return dx * dx + dy * dy < radius * radius;
  });
  const stageTicks = state.stageTicks + 1;
  const totalTicks = state.totalTicks + 1;
  if (collision) {
    const health = state.health - 1;
    return {
      ...state, phase: health <= 0 ? "failed" : "playing", x: TWIN_START.x, y: TWIN_START.y,
      health: Math.max(0, health), collisions: state.collisions + 1, stageTicks: 0, totalTicks,
    };
  }
  const reachedGoal = x >= TWIN_GOAL_X - TWIN_AVATAR_RADIUS && Math.abs(y - stage.goalY) <= 12;
  if (reachedGoal) {
    const stageScore = Math.max(10, 100 - stageTicks * 2);
    return {
      ...state, phase: state.stageIndex === state.stages.length - 1 ? "complete" : "stage-complete",
      x, y, score: state.score + stageScore, stageTicks, totalTicks,
    };
  }
  return { ...state, x, y, stageTicks, totalTicks };
}

export function nextTwinStage(state: TwinControlState): TwinControlState {
  if (state.phase !== "stage-complete") return state;
  return {
    ...state, phase: "playing", stageIndex: state.stageIndex + 1,
    x: TWIN_START.x, y: TWIN_START.y, stageTicks: 0,
  };
}

export function pauseTwinControl(state: TwinControlState): TwinControlState {
  return state.phase === "playing" ? { ...state, phase: "paused" } : state;
}

export function resumeTwinControl(state: TwinControlState): TwinControlState {
  return state.phase === "paused" ? { ...state, phase: "playing" } : state;
}

export function getTwinResult(state: TwinControlState): "success" | "needs-retry" | null {
  if (state.phase === "complete") return "success";
  if (state.phase === "failed") return "needs-retry";
  return null;
}
