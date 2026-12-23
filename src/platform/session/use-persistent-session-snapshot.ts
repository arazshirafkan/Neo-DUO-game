import { useEffect, useState } from "react";
import type { GameSession } from "./game-session";
import { gameRecordRepository, gameSessionRepository } from "../storage/browser-persistence";

export type SessionPersistenceStatus = "loading" | "ready" | "restored" | "recovered" | "unavailable";

export function usePersistentSessionSnapshot<State, Action>(session: GameSession<State, Action>) {
  const [snapshotState, setSnapshotState] = useState(() => ({ session, value: session.snapshot() }));
  const [persistenceStatus, setPersistenceStatus] = useState<SessionPersistenceStatus>("loading");
  const [persistenceError, setPersistenceError] = useState(false);
  const snapshot = snapshotState.session === session ? snapshotState.value : session.snapshot();

  useEffect(() => {
    let active = true;
    let persistenceHandle: ReturnType<typeof gameSessionRepository.attach<State, Action>> | null = null;
    let unsubscribeRecords: (() => void) | null = null;
    let previousStatus = session.snapshot().status;
    const gameId = session.snapshot().gameId;
    const unsubscribeSnapshot = session.subscribe(() => {
      setSnapshotState({ session, value: session.snapshot() });
    });

    void (async () => {
      try {
        const result = await gameSessionRepository.restore(session, gameId);
        if (!active) return;

        if (result.status === "invalid") {
          if (result.reason === "future-version") {
            setPersistenceStatus("unavailable");
            return;
          }
          await gameSessionRepository.remove(gameId);
          if (!active) return;
          setPersistenceStatus("recovered");
        } else {
          setPersistenceStatus(result.status === "found" ? "restored" : "ready");
        }

        if (!active) return;
        previousStatus = session.snapshot().status;
        persistenceHandle = gameSessionRepository.attach(session, () => {
          if (active) {
            setPersistenceError(true);
            setPersistenceStatus("unavailable");
          }
        });
        unsubscribeRecords = session.subscribe(() => {
          const next = session.snapshot();
          if (previousStatus !== "finished" && next.status === "finished") {
            void gameRecordRepository.save(next).catch(() => {
              if (active) setPersistenceError(true);
            });
          }
          previousStatus = next.status;
        });
      } catch {
        if (active) {
          setPersistenceError(true);
          setPersistenceStatus("unavailable");
        }
      }
    })();

    return () => {
      active = false;
      unsubscribeSnapshot();
      unsubscribeRecords?.();
      if (persistenceHandle) {
        void persistenceHandle.flush().catch(() => undefined).finally(() => persistenceHandle?.dispose());
      }
    };
  }, [session]);

  return { snapshot, persistenceStatus, persistenceError };
}
