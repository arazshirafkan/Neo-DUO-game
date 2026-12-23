export type AppLocale = "en" | "fa";
export type ThemePreference = "system" | "dark" | "light";
export type MotionPreference = "system" | "reduced" | "full";

export interface AppSettings {
  readonly locale: AppLocale;
  readonly theme: ThemePreference;
  readonly soundEnabled: boolean;
  readonly motion: MotionPreference;
}

export const DEFAULT_APP_SETTINGS: AppSettings = Object.freeze({
  locale: "en",
  theme: "system",
  soundEnabled: true,
  motion: "system",
});

export function isAppSettings(value: unknown): value is AppSettings {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const settings = value as Record<string, unknown>;
  return (
    (settings["locale"] === "en" || settings["locale"] === "fa") &&
    (settings["theme"] === "system" || settings["theme"] === "dark" || settings["theme"] === "light") &&
    typeof settings["soundEnabled"] === "boolean" &&
    (settings["motion"] === "system" || settings["motion"] === "reduced" || settings["motion"] === "full")
  );
}

export function updateAppSettings(
  current: AppSettings,
  patch: Partial<AppSettings>,
): AppSettings {
  const updated: unknown = { ...current, ...patch };
  if (!isAppSettings(updated)) {
    throw new TypeError("App settings patch contains an invalid value.");
  }
  return Object.freeze(updated);
}
