import { describe, expect, it } from "vitest";
import {
  TWIN_AVATAR_RADIUS,
  TWIN_MOVE_STEP,
  TWIN_STAGES,
  createTwinControl,
  getTwinResult,
  getTwinStage,
  nextTwinStage,
  pauseTwinControl,
  resumeTwinControl,
  startTwinControl,
  stepTwinControl,
  type TwinInput,
} from "./twin-control";

describe("Twin Control shared-avatar physics", () => {
  it("validates seeds and creates a deterministic set of distinct stages", () => {
    expect(() => createTwinControl(-1)).toThrow(RangeError);
    expect(() => createTwinControl(1, 0)).toThrow(RangeError);
    expect(() => createTwinControl(1, 5)).toThrow(RangeError);
    const first = createTwinControl(1234);
    const second = createTwinControl(1234);
    expect(first.stages.map((stage) => stage.id)).toEqual(second.stages.map((stage) => stage.id));
    expect(first.stages).toHaveLength(3);
    expect(new Set(first.stages.map((stage) => stage.id)).size).toBe(3);
    expect(TWIN_STAGES).toHaveLength(4);
  });

  it("assigns horizontal and vertical movement to separate player channels", () => {
    const playing = startTwinControl(createTwinControl(1));
    const horizontal = stepTwinControl(playing, { horizontal: 1, vertical: 0 });
    expect(horizontal.x).toBe(playing.x + TWIN_MOVE_STEP);
    expect(horizontal.y).toBe(playing.y);
    const vertical = stepTwinControl(playing, { horizontal: 0, vertical: -1 });
    expect(vertical.x).toBe(playing.x);
    expect(vertical.y).toBe(playing.y - TWIN_MOVE_STEP);
  });

  it("applies simultaneous input on both axes in the same physics tick", () => {
    const playing = startTwinControl(createTwinControl(2));
    const next = stepTwinControl(playing, { horizontal: 1, vertical: -1 });
    expect(next.x).toBe(playing.x + TWIN_MOVE_STEP);
    expect(next.y).toBe(playing.y - TWIN_MOVE_STEP);
    expect(next.totalTicks).toBe(1);
    expect(stepTwinControl(next, { horizontal: 0, vertical: 0 })).toBe(next);
  });

  it("detects obstacle collisions, removes health and resets the shared avatar", () => {
    const playing = startTwinControl(createTwinControl(3));
    const obstacle = getTwinStage(playing)!.obstacles[0]!;
    const collisionState = {
      ...playing,
      x: obstacle.x - (TWIN_AVATAR_RADIUS + obstacle.radius - 1),
      y: obstacle.y,
    };
    const hit = stepTwinControl(collisionState, { horizontal: 1, vertical: 0 });
    expect(hit.health).toBe(2);
    expect(hit.collisions).toBe(1);
    expect(hit.x).toBe(10);
    expect(hit.y).toBe(50);
    expect(hit.phase).toBe("playing");
  });

  it("fails after three collisions and reports a retry outcome", () => {
    let state = startTwinControl(createTwinControl(4));
    for (let hit = 0; hit < 3; hit += 1) {
      const obstacle = getTwinStage(state)!.obstacles[0]!;
      state = {
        ...state,
        x: obstacle.x - (TWIN_AVATAR_RADIUS + obstacle.radius - 1),
        y: obstacle.y,
      };
      state = stepTwinControl(state, { horizontal: 1, vertical: 0 });
    }
    expect(state.phase).toBe("failed");
    expect(state.health).toBe(0);
    expect(state.collisions).toBe(3);
    expect(getTwinResult(state)).toBe("needs-retry");
  });

  it("clears a stage, scores it and advances to the next stage", () => {
    const playing = startTwinControl(createTwinControl(5));
    const stage = getTwinStage(playing)!;
    const clearState = { ...playing, stages: playing.stages.map((item, index) => index === 0 ? { ...item, obstacles: [] } : item), x: 87.5, y: stage.goalY };
    const cleared = stepTwinControl(clearState, { horizontal: 1, vertical: 0 });
    expect(cleared.phase).toBe("stage-complete");
    expect(cleared.score).toBeGreaterThan(0);
    const next = nextTwinStage(cleared);
    expect(next.phase).toBe("playing");
    expect(next.stageIndex).toBe(1);
    expect(next.x).toBe(10);
    expect(next.y).toBe(50);
  });

  it("completes the final stage and supports pause/resume without hidden movement", () => {
    const playing = startTwinControl(createTwinControl(6, 1));
    const stage = getTwinStage(playing)!;
    const atExit = { ...playing, stages: [{ ...stage, obstacles: [] }], x: 87.5, y: stage.goalY };
    const completed = stepTwinControl(atExit, { horizontal: 1, vertical: 0 });
    expect(completed.phase).toBe("complete");
    expect(getTwinResult(completed)).toBe("success");
    const paused = pauseTwinControl(playing);
    expect(paused.phase).toBe("paused");
    expect(stepTwinControl(paused, { horizontal: 1, vertical: 1 })).toBe(paused);
    expect(resumeTwinControl(paused).phase).toBe("playing");
    expect(pauseTwinControl(paused)).toBe(paused);
  });
});
