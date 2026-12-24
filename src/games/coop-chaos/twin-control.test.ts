import { describe, expect, it } from "vitest";
import {
  TWIN_HAZARDS,
  chooseTwinLane,
  chooseTwinSystem,
  createTwinControl,
  getTwinHazard,
  getTwinResult,
  nextTwinSector,
  passTwinControl,
  startTwinControl,
} from "./twin-control";

describe("Twin Control cooperative engine", () => {
  it("validates seeds and creates a replayable five-sector route", () => {
    expect(() => createTwinControl(-1)).toThrow(RangeError);
    expect(() => createTwinControl(0x1_0000_0000)).toThrow(RangeError);
    const first = createTwinControl(1234);
    const second = createTwinControl(1234);
    expect(first.sectors.map((sector) => sector.id)).toEqual(second.sectors.map((sector) => sector.id));
    expect(first.sectors).toHaveLength(5);
    expect(new Set(first.sectors.map((sector) => sector.id)).size).toBe(5);
    expect(TWIN_HAZARDS).toHaveLength(6);
  });

  it("enforces navigator and engineer handoff order", () => {
    const ready = createTwinControl(1);
    expect(chooseTwinLane(ready, "left")).toBe(ready);
    const navigating = startTwinControl(ready);
    const handoff = chooseTwinLane(navigating, "center");
    expect(handoff.phase).toBe("handoff");
    expect(handoff.laneChoice).toBe("center");
    expect(chooseTwinSystem(handoff, "shield")).toBe(handoff);
    const engineering = passTwinControl(handoff);
    expect(engineering.phase).toBe("engineer-selecting");
    expect(chooseTwinLane(engineering, "left")).toBe(engineering);
  });

  it("awards a safe-route point without losing health", () => {
    const state = startTwinControl(createTwinControl(3));
    const hazard = getTwinHazard(state)!;
    const safeLane = hazard.lane === "left" ? "right" : "left";
    const resolved = chooseTwinSystem(passTwinControl(chooseTwinLane(state, safeLane)), "shield");
    expect(resolved.phase).toBe("resolved");
    expect(resolved.score).toBe(1);
    expect(resolved.health).toBe(3);
    expect(resolved.history[0]?.outcome).toBe("avoided");
  });

  it("rewards the matching system and damages the machine for a wrong response", () => {
    const state = startTwinControl(createTwinControl(9));
    const hazard = getTwinHazard(state)!;
    const matched = chooseTwinSystem(passTwinControl(chooseTwinLane(state, hazard.lane)), hazard.counter);
    expect(matched.history[0]?.outcome).toBe("overcome");
    expect(matched.score).toBe(3);
    expect(matched.health).toBe(3);

    const next = startTwinControl(createTwinControl(9));
    const nextHazard = getTwinHazard(next)!;
    const wrongSystem = (["shield", "scan", "boost"] as const).find((system) => system !== nextHazard.counter)!;
    const hit = chooseTwinSystem(passTwinControl(chooseTwinLane(next, nextHazard.lane)), wrongSystem);
    expect(hit.history[0]?.outcome).toBe("hit");
    expect(hit.health).toBe(2);
    expect(hit.score).toBe(0);
  });

  it("completes all five sectors safely and records a full event history", () => {
    let state = startTwinControl(createTwinControl(88));
    for (let index = 0; index < 5; index += 1) {
      const hazard = getTwinHazard(state)!;
      const safeLane = hazard.lane === "left" ? "right" : "left";
      state = chooseTwinLane(state, safeLane);
      state = passTwinControl(state);
      state = chooseTwinSystem(state, "shield");
      if (index < 4) state = nextTwinSector(state);
    }
    expect(state.phase).toBe("complete");
    expect(state.history).toHaveLength(5);
    expect(state.score).toBe(5);
    expect(getTwinResult(state)).toBe("success");
    expect(nextTwinSector(state)).toBe(state);
  });

  it("fails safely when the machine loses all health", () => {
    let state = startTwinControl(createTwinControl(77));
    for (let index = 0; index < 3; index += 1) {
      const hazard = getTwinHazard(state)!;
      const wrongSystem = (["shield", "scan", "boost"] as const).find((system) => system !== hazard.counter)!;
      state = chooseTwinLane(state, hazard.lane);
      state = passTwinControl(state);
      state = chooseTwinSystem(state, wrongSystem);
      if (index < 2) state = nextTwinSector(state);
    }
    expect(state.phase).toBe("failed");
    expect(state.health).toBe(0);
    expect(getTwinResult(state)).toBe("needs-retry");
  });
});
