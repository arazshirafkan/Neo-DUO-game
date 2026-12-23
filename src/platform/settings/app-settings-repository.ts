import {
  DEFAULT_APP_SETTINGS,
  isAppSettings,
  updateAppSettings,
  type AppSettings,
} from "./app-settings";
import { VersionedJsonStore } from "../storage/versioned-json-store";

export type SettingsStorageStatus = "found" | "missing" | "invalid";

export interface SettingsLoadResult {
  readonly settings: AppSettings;
  readonly storageStatus: SettingsStorageStatus;
  readonly migrated: boolean;
}

export class AppSettingsRepository {
  constructor(
    private readonly store: VersionedJsonStore,
    private readonly key = "araz-duo:settings",
  ) {}

  async load(): Promise<SettingsLoadResult> {
    const result = await this.store.read(this.key, 2, isAppSettings, {
      1: (value) => typeof value === "object" && value !== null && !Array.isArray(value)
        ? { ...(value as Record<string, unknown>), favoriteGameIds: [], onboardingCompleted: false }
        : value,
    });
    if (result.status === "found") {
      return { settings: updateAppSettings(DEFAULT_APP_SETTINGS, result.value), storageStatus: "found", migrated: result.migrated };
    }
    return {
      settings: DEFAULT_APP_SETTINGS,
      storageStatus: result.status,
      migrated: false,
    };
  }

  async save(settings: AppSettings): Promise<void> {
    if (!isAppSettings(settings)) {
      throw new TypeError("Cannot persist invalid application settings.");
    }
    await this.store.write(this.key, 2, updateAppSettings(DEFAULT_APP_SETTINGS, settings));
  }
}
