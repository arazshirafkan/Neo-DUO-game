import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { GameSession } from "./game-session";
import { IndexedDBStorageAdapter, LocalStorageAdapter } from "../storage/storage-adapter";
import { GameSessionRepository } from "../storage/game-session-repository";
import { VersionedJsonStore } from "../storage/versioned-json-store";
import type { GameModule, Player } from "../games/game-types";

type RestoreAttempt = "missing" | "ready" | "restored" | "invalid";
const restoreOperations = new WeakMap<object, Map<string, Promise<RestoreAttempt>>>();

async function restoreFromRepository<State, Action>(
  repository: GameSessionRepository,
  session: GameSession<State, Action>,
  gameId: string,
  source: "indexeddb" | "localstorage",
): Promise<RestoreAttempt> {
  const sessionKey = session as object;
  let operations = restoreOperations.get(sessionKey);
  if (!operations) {
    operations = new Map<string, Promise<RestoreAttempt>>();
    restoreOperations.set(sessionKey, operations);
  }

  const inFlight = operations.get(source);
  if (inFlight) return inFlight;

  const operation = (async (): Promise<RestoreAttempt> => {
    // StrictMode can start multiple restore effects for the same session concurrently.
    if (session.snapshot().status !== "ready") return "restored";

    const saved = await repository.load<State>(gameId);
    if (saved.status === "missing") return "missing";
    if (saved.status === "invalid") {
      if (import.meta.env.DEV) console.warn("[ARAZ DUO] Invalid persisted session envelope", gameId);
      await repository.remove(gameId).catch(() => undefined);
      return "invalid";
    }
    if (saved.value.snapshot.status === "ready") return "ready";

    try {
      // A parallel restore from another repository may have completed while load() was pending.
      if (session.snapshot().status !== "ready") return "restored";
      session.restore(saved.value.snapshot);
      return "restored";
    } catch (error) {
      // A corrupt or obsolete engine snapshot must not be retried forever.
      if (import.meta.env.DEV) console.warn("[ARAZ DUO] Saved game snapshot failed engine validation", gameId, error);
      await repository.remove(gameId).catch(() => undefined);
      return "invalid";
    }
  })();

  operations.set(source, operation);
  try {
    return await operation;
  } finally {
    if (operations.get(source) === operation) operations.delete(source);
    if (operations.size === 0) restoreOperations.delete(sessionKey);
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
          const result = await restoreFromRepository(indexedRepository, session, gameId, "indexeddb");
          if (!active) return;
          indexedDbUsable = true;
          selectedRepository = indexedRepository;
          fallbackRequired = result === "missing" || result === "invalid";
          unrecoveredCorruption = result === "invalid";
        } catch (error) {
          if (import.meta.env.DEV) console.warn("[ARAZ DUO] IndexedDB session read failed; trying LocalStorage", error);
          indexedDbUsable = false;
          fallbackRequired = true;
        }
      }

      if (fallbackRequired && localRepository) {
        try {
          const fallbackResult = await restoreFromRepository(localRepository, session, gameId, "localstorage");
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
            if (fallbackResult === "invalid") {
              if (import.meta.env.DEV) console.warn("[ARAZ DUO] LocalStorage fallback contained an invalid session", gameId);
              unrecoveredCorruption = true;
            }
          }
        } catch (error) {
          if (import.meta.env.DEV) console.warn("[ARAZ DUO] LocalStorage session read failed", error);
          selectedRepository = indexedDbUsable ? indexedRepository : null;
          unrecoveredCorruption = true;
        }
      }

      if (!selectedRepository) {
        selectedRepository = indexedDbUsable ? indexedRepository : localRepository;
      }
      if (!active) return;

      if (selectedRepository) {
        handle = selectedRepository.attach(session, () => {
          if (active) setPersistenceError(true);
        });
      } else {
        setPersistenceError(true);
      }
      if (unrecoveredCorruption) setPersistenceError(true);
      setReadySession(session);
    };

    void restoreAndAttach().catch(() => {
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
