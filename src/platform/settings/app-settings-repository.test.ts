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
  async clear(prefix: string) { for (const key of this.values.keys()) if (key.startsWith(prefix)) this.values.delete(key); }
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

  it("falls back to defaults and reports corrupt stored settings", async () => {
    const storage = new MemoryStorage();
    storage.values.set("araz-duo:settings", "broken-json");
    const repository = new AppSettingsRepository(new VersionedJsonStore(storage));
    await expect(repository.load()).resolves.toEqual({
      settings: DEFAULT_APP_SETTINGS, storageStatus: "invalid", migrated: false,
    });
  });
});
