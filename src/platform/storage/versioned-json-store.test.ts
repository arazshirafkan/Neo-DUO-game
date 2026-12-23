import { describe, expect, it } from "vitest";
import { VersionedJsonStore } from "./versioned-json-store";
import type { KeyValueStorage } from "./storage-adapter";

class MemoryStorage implements KeyValueStorage {
  readonly values = new Map<string, string>();
  async getItem(key: string) { return this.values.get(key) ?? null; }
  async setItem(key: string, value: string) { this.values.set(key, value); }
  async removeItem(key: string) { this.values.delete(key); }
  async clear(prefix: string) { for (const key of this.values.keys()) if (key.startsWith(prefix)) this.values.delete(key); }
}

interface Profile { readonly name: string; readonly level: number }
const isProfile = (value: unknown): value is Profile =>
  typeof value === "object" && value !== null &&
  typeof (value as Record<string, unknown>)["name"] === "string" &&
  typeof (value as Record<string, unknown>)["level"] === "number";

describe("VersionedJsonStore", () => {
  it("writes and reads a versioned value", async () => {
    const storage = new MemoryStorage();
    const store = new VersionedJsonStore(storage);
    const profile = { name: "Player", level: 4 };
    await store.write("profile", 1, profile);
    await expect(store.read("profile", 1, isProfile)).resolves.toEqual({
      status: "found", value: profile, migrated: false,
    });
  });

  it("reports missing, malformed and unsupported data without throwing", async () => {
    const storage = new MemoryStorage();
    const store = new VersionedJsonStore(storage);
    await expect(store.read("missing", 1, isProfile)).resolves.toEqual({ status: "missing" });
    storage.values.set("broken", "{not-json");
    await expect(store.read("broken", 1, isProfile)).resolves.toEqual({ status: "invalid", reason: "invalid-json" });
    storage.values.set("future", JSON.stringify({ schemaVersion: 3, data: {} }));
    await expect(store.read("future", 2, isProfile)).resolves.toEqual({ status: "invalid", reason: "future-version" });
  });

  it("runs migrations and persists the migrated envelope", async () => {
    const storage = new MemoryStorage();
    const store = new VersionedJsonStore(storage);
    storage.values.set("profile", JSON.stringify({ schemaVersion: 1, data: { name: "Player" } }));
    const result = await store.read("profile", 2, isProfile, {
      1: (oldValue) => ({ ...(oldValue as object), level: 1 }),
    });
    expect(result).toEqual({ status: "found", value: { name: "Player", level: 1 }, migrated: true });
    expect(JSON.parse(storage.values.get("profile")!).schemaVersion).toBe(2);
  });

  it("reports missing migrations and invalid data", async () => {
    const storage = new MemoryStorage();
    const store = new VersionedJsonStore(storage);
    storage.values.set("old", JSON.stringify({ schemaVersion: 1, data: {} }));
    await expect(store.read("old", 2, isProfile)).resolves.toEqual({ status: "invalid", reason: "missing-migration" });
    storage.values.set("wrong", JSON.stringify({ schemaVersion: 1, data: { name: 7 } }));
    await expect(store.read("wrong", 1, isProfile)).resolves.toEqual({ status: "invalid", reason: "invalid-data" });
  });

  it("reports migration exceptions without overwriting the original data", async () => {
    const storage = new MemoryStorage();
    const store = new VersionedJsonStore(storage);
    const original = JSON.stringify({ schemaVersion: 1, data: { name: "Player" } });
    storage.values.set("profile", original);
    await expect(store.read("profile", 2, isProfile, {
      1: () => { throw new Error("broken migration"); },
    })).resolves.toEqual({ status: "invalid", reason: "migration-failed" });
    expect(storage.values.get("profile")).toBe(original);
  });

  it("rejects values that cannot be represented as JSON", async () => {
    const store = new VersionedJsonStore(new MemoryStorage());
    await expect(store.write("bigint", 1, 1n)).rejects.toThrow(TypeError);
  });
});
