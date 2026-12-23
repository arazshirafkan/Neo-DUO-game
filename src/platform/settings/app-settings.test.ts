import { describe, expect, it } from "vitest";
import { DEFAULT_APP_SETTINGS, isAppSettings, updateAppSettings } from "./app-settings";

describe("app settings", () => {
  it("provides safe defaults and validates settings", () => {
    expect(DEFAULT_APP_SETTINGS.locale).toBe("en");
    expect(isAppSettings(DEFAULT_APP_SETTINGS)).toBe(true);
    expect(isAppSettings({ ...DEFAULT_APP_SETTINGS, locale: "fr" })).toBe(false);
  });

  it("updates settings immutably", () => {
    const updated = updateAppSettings(DEFAULT_APP_SETTINGS, { locale: "fa", soundEnabled: false });
    expect(updated).toEqual({ locale: "fa", theme: "system", soundEnabled: false, motion: "system", favoriteGameIds: [], onboardingCompleted: false });
    expect(DEFAULT_APP_SETTINGS.locale).toBe("en");
    expect(Object.isFrozen(updated)).toBe(true);\n    expect(Object.isFrozen(updated.favoriteGameIds)).toBe(true);
  });

  it("rejects invalid patches", () => {
    expect(() => updateAppSettings(DEFAULT_APP_SETTINGS, { locale: "de" as "en" })).toThrow(TypeError);
  });
});
