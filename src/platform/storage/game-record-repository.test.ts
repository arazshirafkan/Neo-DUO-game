import { describe, expect, it } from "vitest";
import type { GameSessionSnapshot } from "../session/game-session";
import type { KeyValueStorage } from "./storage-adapter";
import { GameRecordRepository } from "./game-record-repository";
import { VersionedJsonStore } from "./versioned-json-store";

class MemoryStorage implements KeyValueStorage {
  readonly values = new Map<string, string>();
  async getItem(key: string) { return this.values.get(key) ?? null; }
  async setItem(key: string, value: string) { this.values.set(key, value); }
  async removeItem(key: string) { this.values.delete(key); }
  async clear(prefix: string) { for (const key of this.values.keys()) if (key.startsWith(prefix)) this.values.delete(key); }
}

const finishedSnapshot: GameSessionSnapshot<{ count: number }> = {
  gameId: "counter-duel",
  status: "finished",
  currentPlayerId: null,
  turnNumber: 3,
  revision: 3,
  players: [{ id: "p1", name: "One" }, { id: "p2", name: "Two" }],
  state: { count: 2 },
  result: { type: "draw", reason: "complete" },
};

describe("GameRecordRepository", () => {
  it("stores and lists a finished game record", async () => {
    const repository = new GameRecordRepository(new VersionedJsonStore(new MemoryStorage()));
    const saved = await repository.save(finishedSnapshot, 1_700_000_000_000);
    const result = await repository.list("counter-duel");

    expect(result.status).toBe("found");
    if (result.status === "found") {
      expect(result.value).toHaveLength(1);
      expect(result.value[0]).toMatchObject({
        id: saved.id,
        gameId: "counter-duel",
        players: finishedSnapshot.players,
        result: finishedSnapshot.result,
        turnNumber: 3,
        completedAt: 1_700_000_000_000,
      });
    }
  });

  it("rejects sessions that have not finished", async () => {
    const repository = new GameRecordRepository(new VersionedJsonStore(new MemoryStorage()));
    await expect(repository.save({ ...finishedSnapshot, status: "playing", result: null })).rejects.toThrow(
      "Only finished game sessions can be recorded.",
    );
  });

  it("keeps only the configured number of recent records", async () => {
    const repository = new GameRecordRepository(new VersionedJsonStore(new MemoryStorage()), "araz-duo:records:", 2);
    await repository.save(finishedSnapshot, 1_700_000_000_000);
    await repository.save(finishedSnapshot, 1_700_000_000_001);
    await repository.save(finishedSnapshot, 1_700_000_000_002);
    const result = await repository.list("counter-duel");
    expect(result.status).toBe("found");
    if (result.status === "found") {
      expect(result.value).toHaveLength(2);
      expect(result.value[0]?.completedAt).toBe(1_700_000_000_002);
    }
  });

  it("does not overwrite invalid history", async () => {
    const storage = new MemoryStorage();
    storage.values.set("araz-duo:records:counter-duel", JSON.stringify({ schemaVersion: 1, data: "broken" }));
    const repository = new GameRecordRepository(new VersionedJsonStore(storage));
    await expect(repository.save(finishedSnapshot, 1_700_000_000_000)).rejects.toThrow(
      "Cannot append to invalid game history",
    );
    expect(storage.values.get("araz-duo:records:counter-duel")).toContain('"data":"broken"');
  });

  it("clears records for only the requested game", async () => {
    const storage = new MemoryStorage();
    const repository = new GameRecordRepository(new VersionedJsonStore(storage));
    await repository.save(finishedSnapshot, 1_700_000_000_000);
    storage.values.set("araz-duo:records:another-game", "keep");
    await repository.clear("counter-duel");
    await expect(repository.list("counter-duel")).resolves.toEqual({ status: "missing" });
    expect(storage.values.get("araz-duo:records:another-game")).toBe("keep");
  });
});
