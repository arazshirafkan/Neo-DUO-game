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
  const [repository, setRepository] = useState<BoardGameThemeRepository | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const resolved = useMemo(() => resolveBoardGameTheme(selection), [selection]);

  useEffect(() => {
    let active = true;
    try {
      const store = new VersionedJsonStore(new LocalStorageAdapter());
      const nextRepository = new BoardGameThemeRepository(store);
      setRepository(nextRepository);
      void nextRepository.load(gameId).then(async (result) => {
        if (!active) return;
        if (result.status === "found") setSelection(result.value);
        if (result.status === "invalid") {
          await nextRepository.reset(gameId);
          setStorageError(true);
        }
      }).catch(() => {
        if (active) setStorageError(true);
      }).finally(() => {
        if (active) setIsLoaded(true);
      });
    } catch {
      setStorageError(true);
      setIsLoaded(true);
    }
    return () => { active = false; };
  }, [gameId]);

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
