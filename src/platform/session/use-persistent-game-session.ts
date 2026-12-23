import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { GameSession } from "./game-session";
import { IndexedDBStorageAdapter, LocalStorageAdapter } from "../storage/storage-adapter";
import { GameSessionRepository } from "../storage/game-session-repository";
import { VersionedJsonStore } from "../storage/versioned-json-store";
import type { GameModule, Player } from "../games/game-types";

type RestoreAttempt = "missing" | "ready" | "restored" | "invalid";

async function restoreFromRepository<State, Action>(
  repository: GameSessionRepository,
  session: GameSession<State, Action>,
  gameId: string,
): Promise<RestoreAttempt> {
  // React StrictMode can re-run mount effects while preserving this session instance.
  // If an earlier effect already restored it, never restore the same snapshot twice:
  // GameSession.restore intentionally accepts only a ready session.
  if (session.snapshot().status !== "ready") return "restored";

  const saved = await repository.load<State>(gameId);
  if (saved.status === "missing") return "missing";
  if (saved.status === "invalid") {
    console.warn("[ARAZ DUO] Stored session envelope is invalid.", { gameId, reason: saved.reason });
    await repository.remove(gameId).catch(() => undefined);
    return "invalid";
  }
  if (saved.value.snapshot.status === "ready") return "ready";

  try {
    session.restore(saved.value.snapshot);
    return "restored";
  } catch (error) {
    console.warn("[ARAZ DUO] Saved session could not be restored; removing invalid snapshot.", error);
    await repository.remove(gameId).catch(() => undefined);
    return "invalid";
  }
}

export function usePersistentGameSession<State, Action>(
  game: GameModule<State, Action>,
  players: readonly Player[],
) {
  const gameId = game.definition.id;
  const session = useMemo(() => new GameSession(game, players), [game, players]);
  const subscribe = useCallback((listener: () => void) => session.subscribe(listener), [session]);
  const getSnapshot = useCallback(() => session.snapshot(), [session]);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const [readySession, setReadySession] = useState<GameSession<State, Action> | null>(null);
  const [persistenceError, setPersistenceError] = useState(false);

  useEffect(() => {
    let active = true;
    let indexedDb: IndexedDBStorageAdapter | null = null;
    let handle: ReturnType<GameSessionRepository["attach"]> | null = null;

    const restoreAndAttach = async () => {
      let indexedRepository: GameSessionRepository | null = null;
      let localRepository: GameSessionRepository | null = null;

      try {
        indexedDb = new IndexedDBStorageAdapter();
        indexedRepository = new GameSessionRepository(new VersionedJsonStore(indexedDb));
      } catch {
        // Some privacy modes and embedded browsers do not expose IndexedDB.
      }

      try {
        localRepository = new GameSessionRepository(
          new VersionedJsonStore(new LocalStorageAdapter()),
        );
      } catch {
        // Access to localStorage can also be denied by browser policy.
      }

      let indexedDbUsable = false;
      let fallbackRequired = indexedRepository === null;
      let selectedRepository: GameSessionRepository | null = null;
      let unrecoveredCorruption = false;

      if (indexedRepository) {
        try {
          const result = await restoreFromRepository(indexedRepository, session, gameId);
          if (!active) return;
          indexedDbUsable = true;
          selectedRepository = indexedRepository;
          fallbackRequired = result === "missing" || result === "invalid";
          unrecoveredCorruption = result === "invalid";
        } catch (error) {
          console.warn("[ARAZ DUO] IndexedDB session restore failed; trying LocalStorage fallback.", error);
          indexedDbUsable = false;
          fallbackRequired = true;
        }
      }

      if (fallbackRequired && localRepository) {
        try {
          const fallbackResult = await restoreFromRepository(localRepository, session, gameId);
          if (!active) return;

          if (fallbackResult === "restored") {
            if (indexedDbUsable && indexedRepository) {
              try {
                // Migrate a save created while IndexedDB was unavailable.
                await indexedRepository.save(session.snapshot());
                selectedRepository = indexedRepository;
                unrecoveredCorruption = false;
              } catch {
                // Keep using the working LocalStorage fallback.
                selectedRepository = localRepository;
              }
            } else {
              selectedRepository = localRepository;
            }
          } else {
            selectedRepository = indexedDbUsable ? indexedRepository : localRepository;
            if (fallbackResult === "invalid") unrecoveredCorruption = true;
          }
        } catch (error) {
          console.warn("[ARAZ DUO] LocalStorage session fallback failed.", error);
          selectedRepository = indexedDbUsable ? indexedRepository : null;
          unrecoveredCorruption = true;
        }
      }

      if (!selectedRepository) {
        selectedRepository = indexedDbUsable ? indexedRepository : localRepository;
      }
      if (!active) return;

      if (selectedRepository) {
        handle = selectedRepository.attach(session, (error) => {
          console.warn("[ARAZ DUO] Could not persist game session.", error);
          if (active) setPersistenceError(true);
        });
      } else {
        setPersistenceError(true);
      }
      if (unrecoveredCorruption) setPersistenceError(true);
      setReadySession(session);
    };

    void restoreAndAttach().catch((error) => {
      console.warn("[ARAZ DUO] Session initialization failed.", error);
      if (!active) return;
      setPersistenceError(true);
      setReadySession(session);
    });

    return () => {
      active = false;
      if (handle) {
        void handle.flush().catch(() => undefined).finally(() => {
          handle?.dispose();
          indexedDb?.close();
        });
      } else {
        indexedDb?.close();
      }
    };
  }, [gameId, players, session]);

  return {
    session,
    snapshot,
    isRestoring: readySession !== session,
    persistenceError,
  };
}
