import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEFAULT_APP_SETTINGS, updateAppSettings, type AppSettings } from "../platform/settings/app-settings";
import { AppSettingsRepository } from "../platform/settings/app-settings-repository";
import { LocalStorageAdapter } from "../platform/storage/storage-adapter";
import { VersionedJsonStore } from "../platform/storage/versioned-json-store";

interface AppSettingsContextValue {
  readonly settings: AppSettings;
  readonly ready: boolean;
  updateSettings: (patch: Partial<AppSettings>) => void;
}

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

export function AppSettingsProvider({ children }: { readonly children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [ready, setReady] = useState(false);
  const repository = useRef<AppSettingsRepository | null>(null);

  useEffect(() => {
    let active = true;
    try {
      repository.current = new AppSettingsRepository(
        new VersionedJsonStore(new LocalStorageAdapter()),
      );
      void repository.current.load().then((result) => {
        if (active) setSettings(result.settings);
      }).catch(() => {
        // Defaults remain usable when browser storage is unavailable or corrupt.
      }).finally(() => {
        if (active) setReady(true);
      });
    } catch {
      setReady(true);
    }
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready || !repository.current) return;
    void repository.current.save(settings).catch(() => {
      // The application remains usable for this session if persistence is blocked.
    });
  }, [ready, settings]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.locale;
    document.title = settings.locale === "fa" ? "ARAZ DUO | آرکید دونفره" : "ARAZ DUO | Two-player arcade";
    root.dir = settings.locale === "fa" ? "rtl" : "ltr";

    const media = typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;
    const applyTheme = () => {
      const resolved = settings.theme === "system"
        ? (media?.matches ? "dark" : "light")
        : settings.theme;
      root.dataset["theme"] = resolved;
    };
    applyTheme();
    media?.addEventListener("change", applyTheme);
    root.dataset["motion"] = settings.motion;
    return () => media?.removeEventListener("change", applyTheme);
  }, [settings.locale, settings.motion, settings.theme]);

  const update = useCallback((patch: Partial<AppSettings>) => {
    setSettings((current) => updateAppSettings(current, patch));
  }, []);

  const value = useMemo(() => ({ settings, ready, updateSettings: update }), [settings, ready, update]);
  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useAppSettings(): AppSettingsContextValue {
  const value = useContext(AppSettingsContext);
  if (!value) throw new Error("useAppSettings must be used within AppSettingsProvider.");
  return value;
}
