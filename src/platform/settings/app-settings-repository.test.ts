import { describe, expect, it } from "vitest";
import { AppSettingsRepository } from "./app-settings-repository";
import { DEFAULT_APP_SETTINGS, updateAppSettings } from "./app-settings";
import { VersionedJsonStore } from "../storage/versioned-json-store";
import type { KeyValueStorage } from "../storage/storage-adapter";

class MemoryStorage implements KeyValueStorage {
  readonly values = new Map<string, string>();
  async getItem(key: string) { return this.values.get(key) ?? null; }
  async setItem(key: string, value: string) { this.values.set(key, value); }
  async removeItem(key: string) { this.values.delete(key); }
  async clear() { this.values.clear(); }
}

describe("AppSettingsRepository", () => {
  it("returns defaults when no settings are stored", async () => {
    const repository = new AppSettingsRepository(new VersionedJsonStore(new MemoryStorage()));
    await expect(repository.load()).resolves.toEqual({
      settings: DEFAULT_APP_SETTINGS, storageStatus: "missing", migrated: false,
    });
  });

  it("persists and restores settings", async () => {
    const repository = new AppSettingsRepository(new VersionedJsonStore(new MemoryStorage()));
    const settings = updateAppSettings(DEFAULT_APP_SETTINGS, { locale: "fa", soundEnabled: false });
    await repository.save(settings);
    await expect(repository.load()).resolves.toEqual({
      settings, storageStatus: "found", migrated: false,
    });
  });

  it("migrates existing version-one settings without losing preferences", async () => {
    const storage = new MemoryStorage();
    storage.values.set("araz-duo:settings", JSON.stringify({
      schemaVersion: 1,
      data: { locale: "fa", theme: "dark", soundEnabled: false, motion: "reduced" },
    }));
    const repository = new AppSettingsRepository(new VersionedJsonStore(storage));
    const result = await repository.load();
    expect(result).toMatchObject({
      settings: {
        locale: "fa", theme: "dark", soundEnabled: false, motion: "reduced",
        favoriteGameIds: [], onboardingCompleted: false,
      },
      storageStatus: "found",
      migrated: true,
    });
    expect(JSON.parse(storage.values.get("araz-duo:settings")!).schemaVersion).toBe(2);
  });

  it("falls back to defaults and reports corrupt stored settings", async () => {
    const storage = new MemoryStorage();
    storage.values.set("araz-duo:settings", "broken-json");
    const repository = new AppSettingsRepository(new VersionedJsonStore(storage));
    await expect(repository.load()).resolves.toEqual({
      settings: DEFAULT_APP_SETTINGS, storageStatus: "invalid", migrated: false,
    });
  });
});
