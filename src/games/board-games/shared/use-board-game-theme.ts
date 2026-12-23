import { useEffect, useMemo, useState } from "react";
import {
  BoardGameThemeRepository,
  DEFAULT_BOARD_GAME_THEME,
  resolveBoardGameTheme,
  type BoardGameThemeSelection,
} from "../../../platform/themes/board-game-theme";
import { LocalStorageAdapter } from "../../../platform/storage/storage-adapter";
import { VersionedJsonStore } from "../../../platform/storage/versioned-json-store";

export function useBoardGameTheme(gameId: string) {
  const [selection, setSelection] = useState<BoardGameThemeSelection>(DEFAULT_BOARD_GAME_THEME);
  const repository = useMemo(() => {
    try {
      return new BoardGameThemeRepository(new VersionedJsonStore(new LocalStorageAdapter()));
    } catch {
      return null;
    }
  }, []);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const resolved = useMemo(() => resolveBoardGameTheme(selection), [selection]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!repository) {
        if (active) {
          setStorageError(true);
          setIsLoaded(true);
        }
        return;
      }
      try {
        const result = await repository.load(gameId);
        if (!active) return;
        if (result.status === "found") setSelection(result.value);
        if (result.status === "invalid") {
          await repository.reset(gameId);
          if (active) setStorageError(true);
        }
      } catch {
        if (active) setStorageError(true);
      } finally {
        if (active) setIsLoaded(true);
      }
    };
    void load();
    return () => { active = false; };
  }, [gameId, repository]);

  useEffect(() => {
    if (!isLoaded || !repository) return;
    void repository.save(gameId, selection).catch(() => setStorageError(true));
  }, [gameId, isLoaded, repository, selection]);

  const updateSelection = (patch: Partial<Omit<BoardGameThemeSelection, "customColors">>) => {
    setSelection((current) => ({ ...current, ...patch }));
  };
  const setCustomColor = (key: keyof BoardGameThemeSelection["customColors"], value: string | null) => {
    setSelection((current) => ({
      ...current,
      customColors: { ...current.customColors, [key]: value },
    }));
  };
  const reset = () => {
    setSelection(DEFAULT_BOARD_GAME_THEME);
    if (repository) void repository.reset(gameId).catch(() => setStorageError(true));
  };

  return { selection, resolved, updateSelection, setCustomColor, reset, isLoaded, storageError };
}
