import type { GameSession } from "../session/game-session";
import type { GameSessionSnapshot } from "../session/game-session";
import type { StorageReadResult } from "./versioned-json-store";
import { VersionedJsonStore } from "./versioned-json-store";

export interface PersistedGameSession<State> {
  readonly snapshot: GameSessionSnapshot<State>;
  readonly savedAt: number;
}

export interface GameSessionPersistenceHandle {
  flush(): Promise<void>;
  dispose(): void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isPersistedGameSession(value: unknown): value is PersistedGameSession<unknown> {
  if (!isRecord(value) || !Number.isSafeInteger(value["savedAt"]) || (value["savedAt"] as number) < 0) return false;
  const snapshot = value["snapshot"];
  if (!isRecord(snapshot)) return false;
  const players = snapshot["players"];
  const status = snapshot["status"];
  const result = snapshot["result"];
  return typeof snapshot["gameId"] === "string" &&
    ["ready", "playing", "paused", "finished"].includes(String(status)) &&
    Array.isArray(players) &&
    players.every((player) => isRecord(player) && typeof player["id"] === "string" && typeof player["name"] === "string") &&
    (snapshot["currentPlayerId"] === null || typeof snapshot["currentPlayerId"] === "string") &&
    Number.isSafeInteger(snapshot["turnNumber"]) && (snapshot["turnNumber"] as number) >= 0 &&
    Number.isSafeInteger(snapshot["revision"]) && (snapshot["revision"] as number) >= 0 &&
    "state" in snapshot &&
    (result === null || (isRecord(result) && (result["type"] === "win" || result["type"] === "draw")));
}

export class GameSessionRepository {
  constructor(
    private readonly store: VersionedJsonStore,
    private readonly keyPrefix = "araz-duo:session:",
  ) {
    if (!keyPrefix.trim()) throw new TypeError("Session storage key prefix must not be empty.");
  }

  async save<State>(snapshot: GameSessionSnapshot<State>): Promise<void> {
    const record = { snapshot, savedAt: Date.now() };
    if (!isPersistedGameSession(record)) throw new TypeError("Cannot persist an invalid game session snapshot.");
    await this.store.write(this.keyFor(snapshot.gameId), 1, record);
  }

  async load<State = unknown>(gameId: string): Promise<StorageReadResult<PersistedGameSession<State>>> {
    return this.store.read(this.keyFor(gameId), 1, isPersistedGameSession) as Promise<StorageReadResult<PersistedGameSession<State>>>;
  }

  async restore<State, Action>(
    session: GameSession<State, Action>,
    gameId: string,
  ): Promise<StorageReadResult<PersistedGameSession<State>>> {
    const result = await this.load<State>(gameId);
    if (result.status === "found" && result.value.snapshot.status === "ready") {
      await this.remove(gameId);
      return { status: "missing" };
    }
    if (result.status === "found") session.restore(result.value.snapshot);
    return result;
  }

  async remove(gameId: string): Promise<void> {
    await this.store.remove(this.keyFor(gameId));
  }

  attach<State, Action>(
    session: GameSession<State, Action>,
    onError: (error: unknown) => void = () => undefined,
  ): GameSessionPersistenceHandle {
    let pending: Promise<void> = Promise.resolve();
    const flush = (): Promise<void> => {
      const snapshot = session.snapshot();
      pending = pending.catch(() => undefined).then(() => this.save(snapshot));
      return pending;
    };
    const unsubscribe = session.subscribe(() => {
      void flush().catch(onError);
    });
    return { flush, dispose: unsubscribe };
  }

  private keyFor(gameId: string): string {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId)) {
      throw new TypeError("Session game id must be lowercase kebab-case.");
    }
    return `${this.keyPrefix}${gameId}`;
  }
}
