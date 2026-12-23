import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { GameModule, Player } from "../../platform/games/game-types";
import { GameSession } from "../../platform/session/game-session";
import { GameSessionRepository } from "../../platform/storage/game-session-repository";
import { IndexedDBStorageAdapter, LocalStorageAdapter } from "../../platform/storage/storage-adapter";
import { VersionedJsonStore } from "../../platform/storage/versioned-json-store";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { strategyCopy } from "./strategy-copy";

export function useStrategySetup() {
  const { settings } = useAppSettings();
  const copy = strategyCopy[settings.locale];
  const [names, setNames] = useState<[string, string]>(() => [copy.playerOne, copy.playerTwo]);
  const players = useMemo<readonly Player[]>(() => [
    { id: "player-one", name: names[0].trim() || copy.playerOne },
    { id: "player-two", name: names[1].trim() || copy.playerTwo },
  ], [names, copy.playerOne, copy.playerTwo]);
  const updateName = (index: 0 | 1, value: string) => {
    setNames((current) => {
      const next: [string, string] = [...current];
      next[index] = value;
      return next;
    });
  };
  return { settings, copy, names, updateName, players };
}

export function useStrategySession<State, Action>(
  module: GameModule<State, Action>,
  players: readonly Player[],
) {
  const session = useMemo(() => new GameSession(module, players), [module, players]);
  const indexedDb = useMemo(() => new IndexedDBStorageAdapter(), [session]);
  const localStorage = useMemo(() => new LocalStorageAdapter(), [session]);
  const indexedRepository = useMemo(
    () => new GameSessionRepository(new VersionedJsonStore(indexedDb)),
    [indexedDb],
  );
  const localRepository = useMemo(
    () => new GameSessionRepository(new VersionedJsonStore(localStorage)),
    [localStorage],
  );
  const [readySession, setReadySession] = useState<GameSession<State, Action> | null>(null);
  const [persistenceError, setPersistenceError] = useState(false);
  const sessionStore = useMemo(() => {
    let currentSnapshot = session.snapshot();
    return {
      subscribe: (listener: () => void) => session.subscribe(() => {
        currentSnapshot = session.snapshot();
        listener();
      }),
      getSnapshot: () => currentSnapshot,
    };
  }, [session]);
  const snapshot = useSyncExternalStore(
    sessionStore.subscribe,
    sessionStore.getSnapshot,
    sessionStore.getSnapshot,
  );
  const isRestoring = readySession !== session;

  useEffect(() => {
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
  }, [session, indexedRepository, localRepository, indexedDb, module.definition.id]);

  return { session, snapshot, isRestoring, persistenceError };
}
