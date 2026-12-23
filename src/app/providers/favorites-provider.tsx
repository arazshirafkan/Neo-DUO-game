import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { FavoritesRepository } from "../../platform/settings/favorites-repository";
import { LocalStorageAdapter } from "../../platform/storage/storage-adapter";
import { VersionedJsonStore } from "../../platform/storage/versioned-json-store";

interface FavoritesContextValue {
  readonly favoriteIds: readonly string[];
  readonly isLoaded: boolean;
  readonly storageAvailable: boolean;
  isFavorite(gameId: string): boolean;
  toggleFavorite(gameId: string): void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function createRepository(): FavoritesRepository | null {
  try {
    return new FavoritesRepository(new VersionedJsonStore(new LocalStorageAdapter()));
  } catch {
    return null;
  }
}

export function FavoritesProvider({ children }: { readonly children: ReactNode }) {
  const [repository] = useState(createRepository);
  const [favoriteIds, setFavoriteIds] = useState<readonly string[]>([]);
  const [isLoaded, setIsLoaded] = useState(repository === null);
  const [storageAvailable, setStorageAvailable] = useState(repository !== null);

  useEffect(() => {
    if (!repository) return;
    let active = true;
    void repository.load().then((ids) => {
      if (!active) return;
      setFavoriteIds(ids);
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
    void repository.save(favoriteIds).catch(() => setStorageAvailable(false));
  }, [favoriteIds, isLoaded, repository]);

  const isFavorite = useCallback((gameId: string) => favoriteIds.includes(gameId), [favoriteIds]);
  const toggleFavorite = useCallback((gameId: string) => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId)) return;
    setFavoriteIds((current) => current.includes(gameId)
      ? current.filter((id) => id !== gameId)
      : [...current, gameId]);
  }, []);

  const value = useMemo(() => ({
    favoriteIds, isLoaded, storageAvailable, isFavorite, toggleFavorite,
  }), [favoriteIds, isLoaded, storageAvailable, isFavorite, toggleFavorite]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used within FavoritesProvider.");
  return context;
}
