import { createSeededRandom, pickWeighted } from "./shared/seeded-random";

export type MissionId = "lighthouse" | "bridge" | "rescue-relay" | "garden-dome";
export type MissionAction = "scout" | "build" | "repair" | "coordinate" | "rest";
export type MissionPlayer = "player-1" | "player-2";
export type MissionPhase = "ready" | "player-1-selecting" | "player-2-selecting" | "resolved" | "complete";
export type MissionResult = "success" | "failed" | "stopped" | null;

export interface MissionDefinition {
  readonly id: MissionId;
  readonly title: Readonly<Record<"en" | "fa", string>>;
  readonly brief: Readonly<Record<"en" | "fa", string>>;
  readonly target: number;
  readonly supplies: number;
  readonly energy: number;
  readonly morale: number;
  readonly actionBudget: number;
}

export interface MissionEvent {
  readonly id: "clear-route" | "supply-cache" | "morale-boost" | "fatigue";
  readonly title: Readonly<Record<"en" | "fa", string>>;
  readonly description: Readonly<Record<"en" | "fa", string>>;
  readonly weight: number;
}

export interface MissionTurnRecord {
  readonly turn: number;
  readonly player: MissionPlayer;
  readonly action: MissionAction;
  readonly event: MissionEvent["id"];
  readonly progress: number;
  readonly supplies: number;
  readonly energy: number;
  readonly morale: number;
}

export interface SharedMissionState {
  readonly phase: MissionPhase;
  readonly result: MissionResult;
  readonly seed: number;
  readonly missionId: MissionId;
  readonly progress: number;
  readonly target: number;
  readonly supplies: number;
  readonly energy: number;
  readonly morale: number;
  readonly actionsRemaining: number;
  readonly turn: number;
  readonly activePlayer: MissionPlayer;
  readonly history: readonly MissionTurnRecord[];
  readonly lastRecord: MissionTurnRecord | null;
}

export const MISSION_DEFINITIONS: readonly MissionDefinition[] = [
  { id: "lighthouse", title: { en: "The Dark Lighthouse", fa: "فانوس دریایی خاموش" }, brief: { en: "Restore the beacon before the coastal storm reaches the harbor.", fa: "پیش از رسیدن طوفان ساحلی به بندر، چراغ راهنما را دوباره روشن کنید." }, target: 12, supplies: 4, energy: 4, morale: 4, actionBudget: 6 },
  { id: "bridge", title: { en: "The Broken Bridge", fa: "پل شکسته" }, brief: { en: "Build a safe crossing with limited materials and a short work window.", fa: "با مصالح محدود و فرصت کوتاه، یک گذرگاه امن بسازید." }, target: 13, supplies: 5, energy: 3, morale: 4, actionBudget: 6 },
  { id: "rescue-relay", title: { en: "Mountain Rescue Relay", fa: "زنجیره نجات کوهستان" }, brief: { en: "Coordinate a relay team and get the rescue signal through the valley.", fa: "گروه امداد را هماهنگ کنید و پیام نجات را از دره عبور دهید." }, target: 11, supplies: 3, energy: 5, morale: 5, actionBudget: 6 },
  { id: "garden-dome", title: { en: "The Glass Garden", fa: "باغ شیشه‌ای" }, brief: { en: "Stabilize a fragile greenhouse before its climate system shuts down.", fa: "پیش از خاموش شدن سامانه اقلیمی، گلخانه حساس را پایدار کنید." }, target: 12, supplies: 4, energy: 4, morale: 5, actionBudget: 6 },
];

export const MISSION_EVENTS: readonly MissionEvent[] = [
  { id: "clear-route", title: { en: "Clear route", fa: "مسیر باز" }, description: { en: "A useful shortcut appears. Mission progress +1.", fa: "یک میان‌بر مفید پیدا شد. پیشرفت مأموریت ۱+." }, weight: 3 },
  { id: "supply-cache", title: { en: "Supply cache", fa: "ذخیره تدارکات" }, description: { en: "You discover spare materials. Supplies +1.", fa: "چند ابزار و مصالح اضافه پیدا کردید. تدارکات ۱+." }, weight: 2 },
  { id: "morale-boost", title: { en: "Team spirit", fa: "روحیه تیمی" }, description: { en: "A small win lifts the team. Morale +1.", fa: "یک موفقیت کوچک روحیه گروه را بالا برد. روحیه ۱+." }, weight: 2 },
  { id: "fatigue", title: { en: "Long shift", fa: "شیفت طولانی" }, description: { en: "The work takes more effort than expected. Energy -1.", fa: "کار سخت‌تر از انتظار بود. انرژی ۱-." }, weight: 1 },
];

const MAX_RESOURCE = 6;
const nextPlayer = (player: MissionPlayer): MissionPlayer => player === "player-1" ? "player-2" : "player-1";
const clamp = (value: number, max = MAX_RESOURCE) => Math.max(0, Math.min(max, value));

export function getMissionDefinition(id: MissionId): MissionDefinition {
  const mission = MISSION_DEFINITIONS.find((item) => item.id === id);
  if (!mission) throw new RangeError("Unknown mission.");
  return mission;
}

export function createSharedMission(seed: number, missionId: MissionId = "lighthouse"): SharedMissionState {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError("Seed must be an unsigned 32-bit integer.");
  const mission = getMissionDefinition(missionId);
  return {
    phase: "ready", result: null, seed, missionId, progress: 0, target: mission.target,
    supplies: mission.supplies, energy: mission.energy, morale: mission.morale,
    actionsRemaining: mission.actionBudget, turn: 0, activePlayer: "player-1", history: [], lastRecord: null,
  };
}

export function startSharedMission(state: SharedMissionState): SharedMissionState {
  return state.phase === "ready" ? { ...state, phase: "player-1-selecting" } : state;
}

export function getLegalMissionActions(state: SharedMissionState): readonly MissionAction[] {
  const actions: MissionAction[] = [];
  if (state.energy >= 1) actions.push("scout");
  if (state.supplies >= 2) actions.push("build");
  if (state.supplies >= 1) actions.push("repair");
  if (state.energy >= 1 && state.morale >= 1) actions.push("coordinate");
  actions.push("rest");
  return actions;
}

function drawMissionEvent(seed: number, turn: number): MissionEvent {
  const turnSeed = (seed + turn * 2654435761) >>> 0;
  return pickWeighted(MISSION_EVENTS.map((event) => ({ value: event, weight: event.weight })), createSeededRandom(turnSeed));
}

export function submitMissionAction(state: SharedMissionState, player: MissionPlayer, action: MissionAction): SharedMissionState {
  if (state.phase !== "player-1-selecting" && state.phase !== "player-2-selecting") return state;
  if (player !== state.activePlayer || !getLegalMissionActions(state).includes(action)) return state;
  let progress = state.progress;
  let supplies = state.supplies;
  let energy = state.energy;
  let morale = state.morale;
  switch (action) {
    case "scout": energy -= 1; progress += 2; break;
    case "build": supplies -= 2; progress += 3; break;
    case "repair": supplies -= 1; progress += 1; morale += 1; break;
    case "coordinate": energy -= 1; morale -= 1; progress += 3; break;
    case "rest": energy += 2; morale += 1; break;
  }
  const event = drawMissionEvent(state.seed, state.turn + 1);
  switch (event.id) {
    case "clear-route": progress += 1; break;
    case "supply-cache": supplies += 1; break;
    case "morale-boost": morale += 1; break;
    case "fatigue": energy -= 1; break;
  }
  supplies = clamp(supplies);
  energy = clamp(energy);
  morale = clamp(morale);
  const turn = state.turn + 1;
  const actionsRemaining = state.actionsRemaining - 1;
  const record: MissionTurnRecord = { turn, player, action, event: event.id, progress, supplies, energy, morale };
  const result: MissionResult = progress >= state.target ? "success" : actionsRemaining <= 0 ? "failed" : null;
  return {
    ...state, phase: result ? "complete" : "resolved", result, progress, supplies, energy, morale,
    actionsRemaining, turn, activePlayer: nextPlayer(player), history: [...state.history, record], lastRecord: record,
  };
}

export function continueSharedMission(state: SharedMissionState): SharedMissionState {
  if (state.phase !== "resolved") return state;
  return { ...state, phase: state.activePlayer === "player-1" ? "player-1-selecting" : "player-2-selecting" };
}

export function stopSharedMission(state: SharedMissionState): SharedMissionState {
  if (state.phase === "complete") return state;
  return { ...state, phase: "complete", result: "stopped" };
}
