import { createContext } from "react";
import type { AppSettings } from "../../platform/settings/app-settings";

export interface AppSettingsContextValue {
  readonly settings: AppSettings;
  readonly isLoaded: boolean;
  readonly storageAvailable: boolean;
  updateSettings(patch: Partial<AppSettings>): void;
}

export const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);
