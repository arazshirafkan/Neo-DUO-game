export type AppLocale = "en" | "fa";
export type ThemePreference = "system" | "dark" | "light";
export type MotionPreference = "system" | "reduced" | "full";

export interface AppSettings {
  readonly locale: AppLocale;
  readonly theme: ThemePreference;
  readonly soundEnabled: boolean;
  readonly motion: MotionPreference;
  readonly favoriteGameIds: readonly string[];
  readonly onboardingCompleted: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = Object.freeze({
  locale: "en",
  theme: "system",
  soundEnabled: true,
  motion: "system",
  favoriteGameIds: Object.freeze([]),
  onboardingCompleted: false,
});

export function isAppSettings(value: unknown): value is AppSettings {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const settings = value as Record<string, unknown>;
  return (
    (settings["locale"] === "en" || settings["locale"] === "fa") &&
    (settings["theme"] === "system" || settings["theme"] === "dark" || settings["theme"] === "light") &&
    typeof settings["soundEnabled"] === "boolean" &&
    (settings["motion"] === "system" || settings["motion"] === "reduced" || settings["motion"] === "full") &&
    Array.isArray(settings["favoriteGameIds"]) &&
    settings["favoriteGameIds"].every((id) => typeof id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) &&
    new Set(settings["favoriteGameIds"]).size === settings["favoriteGameIds"].length &&
    typeof settings["onboardingCompleted"] === "boolean"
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
  const validated = updated as AppSettings;
  return Object.freeze({
    ...validated,
    favoriteGameIds: Object.freeze([...validated.favoriteGameIds]),
  });
}
