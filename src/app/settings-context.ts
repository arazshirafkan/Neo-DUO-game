import { createContext } from "react";
import type { AppSettings } from "../platform/settings/app-settings";

export interface AppSettingsContextValue {
  readonly settings: AppSettings;
  readonly ready: boolean;
  updateSettings: (patch: Partial<AppSettings>) => void;
}

export const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);
