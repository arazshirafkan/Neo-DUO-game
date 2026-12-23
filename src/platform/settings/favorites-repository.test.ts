import { describe, expect, it } from "vitest";
import { FavoritesRepository } from "./favorites-repository";
import { VersionedJsonStore } from "../storage/versioned-json-store";
import type { KeyValueStorage } from "../storage/storage-adapter";

class MemoryStorage implements KeyValueStorage {
  readonly values = new Map<string, string>();
  async getItem(key: string) { return this.values.get(key) ?? null; }
  async setItem(key: string, value: string) { this.values.set(key, value); }
  async removeItem(key: string) { this.values.delete(key); }
  async clear() { this.values.clear(); }
}

describe("FavoritesRepository", () => {
  it("loads an empty list, persists favorites and restores them", async () => {
    const storage = new MemoryStorage();
    const repository = new FavoritesRepository(new VersionedJsonStore(storage));
    await expect(repository.load()).resolves.toEqual([]);
    await repository.save(["reaction-duel", "chess"]);
    await expect(repository.load()).resolves.toEqual(["reaction-duel", "chess"]);
  });

  it("rejects duplicate or unsafe identifiers", async () => {
    const repository = new FavoritesRepository(new VersionedJsonStore(new MemoryStorage()));
    await expect(repository.save(["chess", "chess"])).rejects.toThrow(TypeError);
    await expect(repository.save(["../settings"])).rejects.toThrow(TypeError);
  });

  it("clears corrupted persisted favorites and safely returns empty", async () => {
    const storage = new MemoryStorage();
    storage.values.set("araz-duo:favorites", "broken-json");
    const repository = new FavoritesRepository(new VersionedJsonStore(storage));
    await expect(repository.load()).resolves.toEqual([]);
    expect(storage.values.has("araz-duo:favorites")).toBe(false);
  });
});
