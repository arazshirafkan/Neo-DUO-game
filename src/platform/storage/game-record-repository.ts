import type { GameResult, Player } from "../games/game-types";
import type { GameSessionSnapshot } from "../session/game-session";
import type { StorageReadResult } from "./versioned-json-store";
import { VersionedJsonStore } from "./versioned-json-store";

export interface GameRecord {
  readonly id: string;
  readonly gameId: string;
  readonly players: readonly Player[];
  readonly result: GameResult;
  readonly turnNumber: number;
  readonly completedAt: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGameRecord(value: unknown): value is GameRecord {
  if (!isRecord(value) || typeof value["id"] !== "string" || typeof value["gameId"] !== "string") return false;
  if (!Number.isSafeInteger(value["turnNumber"]) || (value["turnNumber"] as number) < 1 ||
      !Number.isSafeInteger(value["completedAt"]) || (value["completedAt"] as number) < 0) return false;
  if (!Array.isArray(value["players"]) || value["players"].length < 2 ||
      !value["players"].every((player) => isRecord(player) && typeof player["id"] === "string" && typeof player["name"] === "string")) return false;
  const result = value["result"];
  return isRecord(result) && (
    (result["type"] === "win" && typeof result["winnerId"] === "string") ||
    result["type"] === "draw"
  );
}

function isGameRecordList(value: unknown): value is readonly GameRecord[] {
  return Array.isArray(value) && value.every(isGameRecord);
}

export class GameRecordRepository {
  constructor(
    private readonly store: VersionedJsonStore,
    private readonly keyPrefix = "araz-duo:records:",
    private readonly maxRecords = 100,
  ) {
    if (!keyPrefix.trim()) throw new TypeError("Game record key prefix must not be empty.");
    if (!Number.isSafeInteger(maxRecords) || maxRecords < 1) throw new RangeError("Maximum record count must be positive.");
  }

  async save<State>(snapshot: GameSessionSnapshot<State>, completedAt = Date.now()): Promise<GameRecord> {
    if (snapshot.status !== "finished" || snapshot.result === null) {
      throw new TypeError("Only finished game sessions can be recorded.");
    }
    const id = this.createRecordId(snapshot.gameId, snapshot.revision, completedAt);
    const record: GameRecord = {
      id,
      gameId: snapshot.gameId,
      players: snapshot.players.map((player) => ({ ...player })),
      result: { ...snapshot.result },
      turnNumber: snapshot.turnNumber,
      completedAt,
    };
    const key = this.keyFor(snapshot.gameId);
    const existing = await this.store.read(key, 1, isGameRecordList);
    if (existing.status === "invalid") {
      throw new TypeError(`Cannot append to invalid game history (${existing.reason}).`);
    }
    const records = existing.status === "found" ? existing.value : [];
    if (records.some((item) => item.id === id)) return record;
    await this.store.write(key, 1, [record, ...records].slice(0, this.maxRecords));
    return record;
  }

  list(gameId: string): Promise<StorageReadResult<readonly GameRecord[]>> {
    return this.store.read(this.keyFor(gameId), 1, isGameRecordList);
  }

  async clear(gameId: string): Promise<void> {
    await this.store.remove(this.keyFor(gameId));
  }

  private keyFor(gameId: string): string {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameId)) {
      throw new TypeError("Game id must be lowercase kebab-case.");
    }
    return `${this.keyPrefix}${gameId}`;
  }

  private createRecordId(gameId: string, revision: number, completedAt: number): string {
    const randomId = globalThis.crypto?.randomUUID?.();
    return randomId ?? `${gameId}:${revision}:${completedAt}`;
  }
}
