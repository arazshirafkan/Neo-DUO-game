import { describe, expect, it, vi } from "vitest";
import { EventBus } from "./event-bus";

interface Events {
  scoreChanged: { readonly playerId: string; readonly score: number };
  reset: { readonly gameId: string };
}

describe("EventBus", () => {
  it("delivers typed payloads and returns an unsubscribe function", () => {
    const bus = new EventBus<Events>();
    const handler = vi.fn();
    const unsubscribe = bus.on("scoreChanged", handler);
    bus.emit("scoreChanged", { playerId: "p1", score: 10 });
    expect(handler).toHaveBeenCalledWith({ playerId: "p1", score: 10 });
    unsubscribe();
    bus.emit("scoreChanged", { playerId: "p1", score: 11 });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("uses a listener snapshot while dispatching", () => {
    const bus = new EventBus<Events>();
    const received: string[] = [];
    let removeSecond: () => void = () => {};
    bus.on("reset", () => {
      received.push("first");
      removeSecond();
    });
    removeSecond = bus.on("reset", () => received.push("second"));
    bus.emit("reset", { gameId: "chess" });
    expect(received).toEqual(["first", "second"]);
    expect(bus.listenerCount("reset")).toBe(1);
  });

  it("clears one event or all events", () => {
    const bus = new EventBus<Events>();
    bus.on("reset", vi.fn());
    bus.on("scoreChanged", vi.fn());
    bus.clear("reset");
    expect(bus.listenerCount("reset")).toBe(0);
    expect(bus.listenerCount("scoreChanged")).toBe(1);
    bus.clear();
    expect(bus.listenerCount("scoreChanged")).toBe(0);
  });
});
