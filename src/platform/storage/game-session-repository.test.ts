import { describe, expect, it } from "vitest";
import { GameSession } from "../session/game-session";
import type { GameModule } from "../games/game-types";
import { GameSessionRepository } from "./game-session-repository";
import { VersionedJsonStore } from "./versioned-json-store";
import type { KeyValueStorage } from "./storage-adapter";

class MemoryStorage implements KeyValueStorage {
  readonly values = new Map<string, string>();
  async getItem(key: string) { return this.values.get(key) ?? null; }
  async setItem(key: string, value: string) { this.values.set(key, value); }
  async removeItem(key: string) { this.values.delete(key); }
  async clear(prefix: string) { for (const key of this.values.keys()) if (key.startsWith(prefix)) this.values.delete(key); }
}

interface CounterState { readonly count: number }
type CounterAction = { readonly type: "increment" };
const increment: CounterAction = { type: "increment" };
const players = [{ id: "p1", name: "One" }, { id: "p2", name: "Two" }];
const counterGame: GameModule<CounterState, CounterAction> = {
  definition: { id: "counter-duel", pack: "strategy", nameKey: "counter.name", descriptionKey: "counter.description", minPlayers: 2, maxPlayers: 2 },
  engine: {
    createInitialState: () => ({ count: 0 }),
    getLegalActions: (state) => state.count < 2 ? [increment] : [],
    isActionLegal: (state, _playerId, action) => state.count < 2 && action.type === "increment",
    applyAction: (state) => ({ count: state.count + 1 }),
    getResult: (state) => state.count === 2 ? { type: "draw", reason: "test-complete" } : null,
    validateState: (state): state is CounterState => typeof state === "object" && state !== null && Number.isSafeInteger((state as CounterState).count),
  },
};

class FirstWriteBlockedStorage extends MemoryStorage {
  private writes = 0;
  private signalStarted!: () => void;
  private releaseFirst!: () => void;
  readonly firstStarted = new Promise<void>((resolve) => { this.signalStarted = resolve; });
  private readonly firstGate = new Promise<void>((resolve) => { this.releaseFirst = resolve; });

  releaseFirstWrite(): void {
    this.releaseFirst();
  }

  override async setItem(key: string, value: string): Promise<void> {
    this.writes += 1;
    if (this.writes === 1) {
      this.signalStarted();
      await this.firstGate;
    }
    await super.setItem(key, value);
  }
}

describe("GameSessionRepository", () => {
  it("persists session transitions and restores the active player", async () => {
    const storage = new MemoryStorage();
    const repository = new GameSessionRepository(new VersionedJsonStore(storage));
    const original = new GameSession(counterGame, players);
    const errors: unknown[] = [];
    const handle = repository.attach(original, (error) => errors.push(error));
    original.start();
    original.applyAction("p1", increment);
    await handle.flush();
    handle.dispose();

    const restored = new GameSession(counterGame, players);
    const result = await repository.restore(restored, "counter-duel");
    expect(result.status).toBe("found");
    expect(restored.snapshot()).toMatchObject({
      status: "playing", currentPlayerId: "p2", turnNumber: 2, state: { count: 1 },
    });
    expect(errors).toEqual([]);
  });

  it("does not persist a ready session", async () => {
    const repository = new GameSessionRepository(new VersionedJsonStore(new MemoryStorage()));
    const session = new GameSession(counterGame, players);
    await repository.save(session.snapshot());
    await expect(repository.load("counter-duel")).resolves.toEqual({ status: "missing" });
  });

  it("removes an active save when the session is reset", async () => {
    const repository = new GameSessionRepository(new VersionedJsonStore(new MemoryStorage()));
    const session = new GameSession(counterGame, players);
    const handle = repository.attach(session);
    session.start();
    session.applyAction("p1", increment);
    session.reset();
    await handle.flush();
    handle.dispose();
    await expect(repository.load("counter-duel")).resolves.toEqual({ status: "missing" });
  });

  it("saves finished results and removes a stored session", async () => {
    const storage = new MemoryStorage();
    const repository = new GameSessionRepository(new VersionedJsonStore(storage));
    const session = new GameSession(counterGame, players);
    session.start();
    session.applyAction("p1", increment);
    session.applyAction("p2", increment);
    await repository.save(session.snapshot());
    const loaded = await repository.load<CounterState>("counter-duel");
    expect(loaded.status).toBe("found");
    if (loaded.status === "found") expect(loaded.value.snapshot.result).toEqual({ type: "draw", reason: "test-complete" });
    await repository.remove("counter-duel");
    await expect(repository.load("counter-duel")).resolves.toEqual({ status: "missing" });
  });

  it("reports invalid stored snapshots without restoring them", async () => {
    const storage = new MemoryStorage();
    storage.values.set("araz-duo:session:counter-duel", JSON.stringify({
      schemaVersion: 1,
      data: { snapshot: { gameId: "counter-duel" }, savedAt: Date.now() },
    }));
    const repository = new GameSessionRepository(new VersionedJsonStore(storage));
    await expect(repository.load("counter-duel")).resolves.toMatchObject({
      status: "invalid", reason: "invalid-data",
    });
  });

  it("serializes automatic writes so an older snapshot cannot overwrite a newer one", async () => {
    const storage = new FirstWriteBlockedStorage();
    const repository = new GameSessionRepository(new VersionedJsonStore(storage));
    const session = new GameSession(counterGame, players);
    const handle = repository.attach(session, (error) => { throw error; });

    session.start();
    await storage.firstStarted;
    session.applyAction("p1", increment);
    const finalFlush = handle.flush();
    storage.releaseFirstWrite();
    await finalFlush;
    handle.dispose();

    const loaded = await repository.load<CounterState>("counter-duel");
    expect(loaded.status).toBe("found");
    if (loaded.status === "found") {
      expect(loaded.value.snapshot.state).toEqual({ count: 1 });
      expect(loaded.value.snapshot.revision).toBe(2);
    }
  });

  it("rejects unsafe game ids", async () => {
    const repository = new GameSessionRepository(new VersionedJsonStore(new MemoryStorage()));
    await expect(repository.load("../settings")).rejects.toThrow(TypeError);
  });
});
