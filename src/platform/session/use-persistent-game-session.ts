import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { GameModule, Player } from "../games/game-types";
import { GameSession } from "./game-session";
import { GameSessionRepository } from "../storage/game-session-repository";
import { IndexedDBStorageAdapter, LocalStorageAdapter } from "../storage/storage-adapter";
import { VersionedJsonStore } from "../storage/versioned-json-store";

export function usePersistentGameSession<State, Action>(
  module: GameModule<State, Action>,
  players: readonly Player[],
) {
  const session = useMemo(() => new GameSession(module, players), [module, players]);
  const [readySession, setReadySession] = useState<GameSession<State, Action> | null>(null);
  const [persistenceError, setPersistenceError] = useState(false);
  const subscribe = useCallback((listener: () => void) => session.subscribe(listener), [session]);
  const getSnapshot = useCallback(() => session.snapshot(), [session]);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const isRestoring = readySession !== session;

  useEffect(() => {
    const indexedDb = new IndexedDBStorageAdapter();
    const localStorage = new LocalStorageAdapter();
    const indexedRepository = new GameSessionRepository(new VersionedJsonStore(indexedDb));
    const localRepository = new GameSessionRepository(new VersionedJsonStore(localStorage));
    let active = true;
    let handle: ReturnType<GameSessionRepository["attach"]> | null = null;

    const restoreAndAttach = async () => {
      let repository = indexedRepository;
      try {
        const saved = await repository.load<State>(module.definition.id);
        if (saved.status === "found" && saved.value.snapshot.status !== "ready") {
          session.restore(saved.value.snapshot);
        } else if (saved.status === "invalid") {
          await repository.remove(module.definition.id);
        }
      } catch {
        if (!active) return;
        repository = localRepository;
        try {
          const saved = await repository.load<State>(module.definition.id);
          if (saved.status === "found" && saved.value.snapshot.status !== "ready") {
            session.restore(saved.value.snapshot);
          } else if (saved.status === "invalid") {
            await repository.remove(module.definition.id);
          }
        } catch {
          if (active) setPersistenceError(true);
        }
      }

      if (!active) return;
      handle = repository.attach(session, () => setPersistenceError(true));
      setReadySession(session);
    };

    void restoreAndAttach();
    return () => {
      active = false;
      if (handle) {
        void handle.flush().catch(() => undefined).finally(() => {
          handle?.dispose();
          indexedDb.close();
        });
      } else {
        indexedDb.close();
      }
    };
  }, [session, module.definition.id]);

  return { session, snapshot, isRestoring, persistenceError };
}
