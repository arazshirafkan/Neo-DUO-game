import { describe, expect, it } from "vitest";
import { PlayerManager, PlayerManagerError } from "./player-manager";

describe("PlayerManager", () => {
  it("creates and renames players with normalized names", () => {
    let nextId = 0;
    const manager = new PlayerManager({ idFactory: () => `player-${++nextId}` });
    const first = manager.add("  Araz  ");
    expect(first).toEqual({ id: "player-1", name: "Araz" });
    expect(manager.rename(first.id, "  Kimia ")?.name).toBe("Kimia");
    expect(manager.list()).toEqual([{ id: "player-1", name: "Kimia" }]);
  });

  it("enforces the player limit and valid names", () => {
    let nextId = 0;
    const manager = new PlayerManager({ idFactory: () => `p${++nextId}`, maxPlayers: 2 });
    manager.add("One");
    manager.add("Two");
    expect(() => manager.add("Three")).toThrowError(PlayerManagerError);
    expect(() => manager.add("   ")).toThrowError(PlayerManagerError);
    expect(() => manager.add("x".repeat(25))).toThrowError(PlayerManagerError);
  });

  it("rejects duplicate ids and removes players safely", () => {
    const manager = new PlayerManager({ idFactory: () => "same-id" });
    const player = manager.add("One");
    expect(() => manager.add("Two")).toThrowError(PlayerManagerError);
    expect(manager.remove(player.id)).toBe(true);
    expect(manager.remove(player.id)).toBe(false);
    expect(manager.count).toBe(0);
  });

  it("rejects renaming an unknown player", () => {
    const manager = new PlayerManager({ idFactory: () => "p1" });
    expect(() => manager.rename("missing", "Name")).toThrowError(PlayerManagerError);
  });
});
