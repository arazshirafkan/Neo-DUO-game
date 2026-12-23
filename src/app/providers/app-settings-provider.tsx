import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEFAULT_APP_SETTINGS, updateAppSettings, type AppSettings } from "../../platform/settings/app-settings";
import { AppSettingsRepository } from "../../platform/settings/app-settings-repository";
import { LocalStorageAdapter } from "../../platform/storage/storage-adapter";
import { VersionedJsonStore } from "../../platform/storage/versioned-json-store";
import { resolveTheme } from "../../platform/themes/theme";
import { AppSettingsContext, type AppSettingsContextValue } from "./app-settings-context";

function createRepository(): AppSettingsRepository | null {
  try {
    return new AppSettingsRepository(new VersionedJsonStore(new LocalStorageAdapter()));
  } catch {
    return null;
  }
}

export function AppSettingsProvider({ children }: { readonly children: ReactNode }) {
  const [repository] = useState(createRepository);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(repository === null);
  const [storageAvailable, setStorageAvailable] = useState(repository !== null);
  const userChangedSettings = useRef(false);

  useEffect(() => {
    if (!repository) return;
    let active = true;
    void repository.load().then((result) => {
      if (!active) return;
      if (!userChangedSettings.current) setSettings(result.settings);
      setIsLoaded(true);
    }).catch(() => {
      if (!active) return;
      setStorageAvailable(false);
      setIsLoaded(true);
    });
    return () => { active = false; };
  }, [repository]);

  useEffect(() => {
    if (!isLoaded || !repository) return;
    void repository.save(settings).catch(() => setStorageAvailable(false));
  }, [isLoaded, repository, settings]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.locale;
    root.dir = settings.locale === "fa" ? "rtl" : "ltr";
    root.dataset["motion"] = settings.motion;
    const media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    const applyTheme = () => {
      const resolved = resolveTheme(settings.theme, media?.matches ?? true);
      root.dataset["theme"] = resolved;
      root.style.colorScheme = resolved;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolved === "dark" ? "#101014" : "#f4f3ef");
    };
    applyTheme();
    if (settings.theme !== "system" || !media) return;
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [settings.locale, settings.motion, settings.theme]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    userChangedSettings.current = true;
    setSettings((current) => updateAppSettings(current, patch));
  }, []);

  const value = useMemo<AppSettingsContextValue>(() => ({
    settings, isLoaded, storageAvailable, updateSettings,
  }), [settings, isLoaded, storageAvailable, updateSettings]);

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}
