import { describe, expect, it } from "vitest";
import { GameRegistry, GameRegistryError } from "./game-registry";
import type { GameDefinition } from "./game-types";

const definition = (id: string, pack: GameDefinition["pack"] = "strategy"): GameDefinition => ({
  id, pack, nameKey: `games.${id}.name`, descriptionKey: `games.${id}.description`, minPlayers: 2, maxPlayers: 2,
});

describe("GameRegistry", () => {
  it("registers, retrieves and filters game metadata", () => {
    const registry = new GameRegistry();
    registry.register(definition("tic-tac-toe"));
    registry.register(definition("reaction-duel", "reflex"));

    expect(registry.get("tic-tac-toe")?.pack).toBe("strategy");
    expect(registry.has("reaction-duel")).toBe(true);
    expect(registry.list("reflex").map((game) => game.id)).toEqual(["reaction-duel"]);
    expect(registry.size).toBe(2);
  });

  it("rejects duplicate ids and invalid definitions", () => {
    const registry = new GameRegistry();
    registry.register(definition("chess"));
    expect(() => registry.register(definition("chess"))).toThrow(GameRegistryError);
    expect(() => registry.register({ ...definition("bad-id"), id: "Bad ID" })).toThrow(GameRegistryError);
    expect(() => registry.register({ ...definition("bad-limits"), minPlayers: 3, maxPlayers: 2 })).toThrow(GameRegistryError);
  });

  it("returns a stable sorted list and can be cleared", () => {
    const registry = new GameRegistry();
    registry.register(definition("zeta"));
    registry.register(definition("alpha"));
    expect(registry.list().map((game) => game.id)).toEqual(["alpha", "zeta"]);
    registry.clear();
    expect(registry.size).toBe(0);
  });
});
