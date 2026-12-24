import { describe, expect, it } from "vitest";
import {
  MISSION_DEFINITIONS,
  MISSION_EVENTS,
  continueSharedMission,
  createSharedMission,
  getLegalMissionActions,
  startSharedMission,
  stopSharedMission,
  submitMissionAction,
} from "./shared-mission";

describe("Shared Mission cooperative engine", () => {
  it("validates seeds and mission identifiers", () => {
    expect(() => createSharedMission(-1)).toThrow(RangeError);
    expect(() => createSharedMission(0x1_0000_0000)).toThrow(RangeError);
    expect(() => createSharedMission(1, "unknown" as "lighthouse")).toThrow(RangeError);
  });

  it("ships complete bilingual mission briefs and transparent weighted events", () => {
    expect(MISSION_DEFINITIONS).toHaveLength(4);
    expect(new Set(MISSION_DEFINITIONS.map((mission) => mission.id)).size).toBe(4);
    for (const mission of MISSION_DEFINITIONS) {
      expect(mission.title.en.trim()).not.toBe("");
      expect(mission.title.fa.trim()).not.toBe("");
      expect(mission.brief.en.trim()).not.toBe("");
      expect(mission.brief.fa.trim()).not.toBe("");
      expect(mission.target).toBeGreaterThan(0);
      expect(mission.actionBudget).toBeGreaterThan(0);
    }
    expect(MISSION_EVENTS.every((event) => event.weight > 0)).toBe(true);
    expect(MISSION_EVENTS.reduce((sum, event) => sum + event.weight, 0)).toBe(8);
  });

  it("starts with equal shared resources and alternates player ownership", () => {
    const started = startSharedMission(createSharedMission(1, "lighthouse"));
    expect(started.phase).toBe("player-1-selecting");
    expect(started.progress).toBe(0);
    expect(started.supplies).toBe(4);
    expect(started.energy).toBe(4);
    expect(started.morale).toBe(4);
    const first = submitMissionAction(started, "player-1", "scout");
    expect(first.phase).toBe("resolved");
    expect(first.activePlayer).toBe("player-2");
    const secondTurn = continueSharedMission(first);
    expect(secondTurn.phase).toBe("player-2-selecting");
    expect(submitMissionAction(secondTurn, "player-1", "rest")).toBe(secondTurn);
  });

  it("rejects actions that exceed shared resource budgets", () => {
    const state = startSharedMission(createSharedMission(2, "lighthouse"));
    expect(submitMissionAction(state, "player-1", "build").phase).toBe("resolved");
    const exhausted = { ...state, supplies: 1, energy: 0 };
    expect(getLegalMissionActions(exhausted)).toEqual(["repair", "rest"]);
    expect(submitMissionAction(exhausted, "player-1", "build")).toBe(exhausted);
    expect(submitMissionAction(exhausted, "player-1", "scout")).toBe(exhausted);
  });

  it("replays the same seeded event sequence and records every transparent outcome", () => {
    const play = () => {
      let state = startSharedMission(createSharedMission(6, "lighthouse"));
      for (const action of ["build", "scout", "build", "scout"] as const) {
        state = submitMissionAction(state, state.activePlayer, action);
        if (state.phase === "resolved") state = continueSharedMission(state);
      }
      return state;
    };
    const first = play();
    const second = play();
    expect(first.history).toEqual(second.history);
    expect(first.history).toHaveLength(4);
    expect(first.history.slice(0, 2).map((record) => record.event)).toEqual(["clear-route", "clear-route"]);
    expect(first.history.every((record) => MISSION_EVENTS.some((event) => event.id === record.event))).toBe(true);
    expect(first.result).toBe("success");
    expect(first.progress).toBeGreaterThanOrEqual(first.target);
    expect(first.phase).toBe("complete");
  });

  it("fails cleanly when the shared action budget is exhausted", () => {
    let state = startSharedMission(createSharedMission(5, "bridge"));
    for (let turn = 0; turn < 6; turn += 1) {
      state = submitMissionAction(state, state.activePlayer, "rest");
      if (state.phase === "resolved") state = continueSharedMission(state);
    }
    expect(state.phase).toBe("complete");
    expect(state.result).toBe("failed");
    expect(state.actionsRemaining).toBe(0);
  });

  it("supports an explicit stop without losing the action log", () => {
    let state = startSharedMission(createSharedMission(7));
    state = submitMissionAction(state, "player-1", "scout");
    const stopped = stopSharedMission(state);
    expect(stopped.phase).toBe("complete");
    expect(stopped.result).toBe("stopped");
    expect(stopped.history).toHaveLength(1);
    expect(stopSharedMission(stopped)).toBe(stopped);
  });
});
