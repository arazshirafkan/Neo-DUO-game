import { useEffect, useState } from "react";
import type { GameSession } from "./game-session";
import type { GameSessionPersistenceHandle } from "../storage/game-session-repository";
import { gameRecordRepository, gameSessionRepository } from "../storage/browser-persistence";

export type SessionPersistenceStatus = "loading" | "ready" | "restored" | "recovered" | "unavailable";

export function usePersistentSessionSnapshot<State, Action>(session: GameSession<State, Action>) {
  const [snapshotState, setSnapshotState] = useState(() => ({ session, value: session.snapshot() }));
  const [persistenceState, setPersistenceState] = useState(() => ({
    session,
    status: "loading" as SessionPersistenceStatus,
    error: false,
  }));
  const persistenceStatus = persistenceState.session === session ? persistenceState.status : "loading";
  const persistenceError = persistenceState.session === session ? persistenceState.error : false;
  const snapshot = snapshotState.session === session ? snapshotState.value : session.snapshot();

  useEffect(() => {
    let active = true;
    setSnapshotState({ session, value: session.snapshot() });
    setPersistenceState({ session, status: "loading", error: false });
    let persistenceHandle: GameSessionPersistenceHandle | null = null;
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
            setPersistenceState({ session, status: "unavailable", error: true });
            return;
          }
          await gameSessionRepository.remove(gameId);
          if (!active) return;
          setPersistenceState({ session, status: "recovered", error: false });
        } else {
          setPersistenceState({ session, status: result.status === "found" ? "restored" : "ready", error: false });
        }

        if (!active) return;
        previousStatus = session.snapshot().status;
        persistenceHandle = gameSessionRepository.attach(session, () => {
          if (active) setPersistenceState({ session, status: "unavailable", error: true });
        });
        unsubscribeRecords = session.subscribe(() => {
          const next = session.snapshot();
          if (previousStatus !== "finished" && next.status === "finished") {
            void gameRecordRepository.save(next).catch(() => {
              if (active) setPersistenceState({ session, status: "unavailable", error: true });
            });
          }
          previousStatus = next.status;
        });
      } catch {
        if (active) setPersistenceState({ session, status: "unavailable", error: true });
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
