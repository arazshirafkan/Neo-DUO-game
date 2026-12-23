import type { GameModule, GameResult, GameStatus, Player } from "../games/game-types";
import { TurnManager } from "../turns/turn-manager";

export interface GameSessionSnapshot<State> {
  readonly gameId: string;
  readonly status: GameStatus;
  readonly state: State | null;
  readonly players: readonly Player[];
  readonly currentPlayerId: string | null;
  readonly turnNumber: number;
  readonly revision: number;
  readonly result: GameResult | null;
  readonly canUndo: boolean;
  readonly undoHistory: readonly GameSessionCheckpoint<State>[];
}

export type SessionActionFailure = "not-playing" | "not-active-player" | "illegal-action";
export type SessionActionResult<State> =
  | { readonly ok: true; readonly snapshot: GameSessionSnapshot<State> }
  | { readonly ok: false; readonly reason: SessionActionFailure };

function cloneData<Value>(value: Value): Value {
  if (typeof globalThis.structuredClone !== "function") {
    throw new Error("structuredClone is required for safe game-state isolation.");
  }
  return globalThis.structuredClone(value);
}

function freezeData<Value>(value: Value): Value {
  if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const nested of Object.values(value)) freezeData(nested);
  }
  return value;
}

export interface GameSessionCheckpoint<State> {
  readonly state: State;
  readonly currentPlayerId: string;
  readonly turnNumber: number;
  readonly status: GameStatus;
  readonly result: GameResult | null;
}

export class GameSession<State, Action> {
  private players: readonly Player[];
  private readonly turns: TurnManager;
  private status: GameStatus = "ready";
  private state: State | null = null;
  private result: GameResult | null = null;
  private readonly history: GameSessionCheckpoint<State>[] = [];
  private revision = 0;
  private cachedSnapshot: GameSessionSnapshot<State> | null = null;
  private cachedSnapshotRevision = -1;
  private readonly listeners = new Set<() => void>();

  constructor(private readonly game: GameModule<State, Action>, players: readonly Player[]) {
    const { minPlayers, maxPlayers } = game.definition;
    if (players.length < minPlayers || players.length > maxPlayers) {
      throw new RangeError(`Game requires between ${minPlayers} and ${maxPlayers} players.`);
    }
    if (
      players.some((player) => !player.id.trim() || !player.name.trim()) ||
      new Set(players.map((player) => player.id)).size !== players.length
    ) {
      throw new TypeError("Session players must have unique non-empty ids and names.");
    }
    this.players = Object.freeze(players.map((player) => Object.freeze({ ...player })));
    this.turns = new TurnManager(this.players.map((player) => player.id));
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  start(initialStateOverride?: State): GameSessionSnapshot<State> {
    if (this.status !== "ready") throw new Error("Only a ready session can be started.");
    const initialState = initialStateOverride === undefined
      ? this.game.engine.createInitialState(cloneData(this.players))
      : cloneData(initialStateOverride);
    this.assertValidState(initialState);
    const initialResult = this.game.engine.getResult(cloneData(initialState));
    this.assertValidResult(initialResult);
    const startingPlayerId = this.game.engine.getStartingPlayerId?.(
      cloneData(initialState),
      cloneData(this.players),
    ) ?? this.players[0]!.id;
    if (!this.players.some((player) => player.id === startingPlayerId)) {
      throw new RangeError("Game engine selected a starting player outside this session.");
    }
    this.turns.restore(startingPlayerId, 1);
    this.history.length = 0;
    this.state = cloneData(initialState);
    this.result = initialResult ? cloneData(initialResult) : null;
    this.status = this.result ? "finished" : "playing";
    this.revision += 1;
    this.emit();
    return this.snapshot();
  }

  getLegalActions(playerId: string): readonly Action[] {
    if (this.status !== "playing" || this.state === null || playerId !== this.turns.currentPlayerId) {
      return [];
    }
    return cloneData(this.game.engine.getLegalActions(cloneData(this.state), playerId));
  }

  applyAction(playerId: string, action: Action): SessionActionResult<State> {
    if (this.status !== "playing" || this.state === null) return { ok: false, reason: "not-playing" };
    if (playerId !== this.turns.currentPlayerId) return { ok: false, reason: "not-active-player" };
    if (!this.game.engine.isActionLegal(cloneData(this.state), playerId, cloneData(action))) {
      return { ok: false, reason: "illegal-action" };
    }

    const nextState = this.game.engine.applyAction(cloneData(this.state), playerId, cloneData(action));
    this.assertValidState(nextState);
    const nextResult = this.game.engine.getResult(cloneData(nextState));
    this.assertValidResult(nextResult);
    const nextPlayerId = nextResult
      ? undefined
      : this.game.engine.getNextPlayerId?.(cloneData(nextState), playerId, cloneData(this.players));
    if (nextPlayerId !== undefined && !this.players.some((player) => player.id === nextPlayerId)) {
      throw new RangeError("Game engine selected a next player outside this session.");
    }

    // Keep a reversible checkpoint only after the next state and turn are validated.
    this.history.push({
      state: cloneData(this.state),
      currentPlayerId: this.turns.currentPlayerId,
      turnNumber: this.turns.turnNumber,
      status: this.status,
      result: this.result ? cloneData(this.result) : null,
    });
    // Commit only after every engine output and turn transition has been validated.
    this.state = cloneData(nextState);
    this.result = nextResult ? cloneData(nextResult) : null;
    if (this.result) this.status = "finished";
    else if (nextPlayerId === undefined) this.turns.advance();
    else this.turns.advanceTo(nextPlayerId);
    this.revision += 1;
    this.emit();
    return { ok: true, snapshot: this.snapshot() };
  }

  get canUndo(): boolean {
    return this.history.length > 0 && (this.status === "playing" || this.status === "finished");
  }

  undoLastAction(): boolean {
    if (!this.canUndo) return false;
    const checkpoint = this.history.pop();
    if (!checkpoint) return false;
    this.state = cloneData(checkpoint.state);
    this.result = checkpoint.result ? cloneData(checkpoint.result) : null;
    this.status = checkpoint.status;
    this.turns.restore(checkpoint.currentPlayerId, checkpoint.turnNumber);
    this.revision += 1;
    this.emit();
    return true;
  }

  pause(): boolean {
    if (this.status !== "playing") return false;
    this.status = "paused";
    this.revision += 1;
    this.emit();
    return true;
  }

  resume(): boolean {
    if (this.status !== "paused") return false;
    this.status = "playing";
    this.revision += 1;
    this.emit();
    return true;
  }

  reset(): GameSessionSnapshot<State> {
    this.turns.reset();
    this.history.length = 0;
    this.status = "ready";
    this.state = null;
    this.result = null;
    this.revision += 1;
    this.emit();
    return this.snapshot();
  }

  restore(saved: GameSessionSnapshot<State>): GameSessionSnapshot<State> {
    if (this.status !== "ready") throw new Error("Only a ready session can restore saved state.");
    if (saved.gameId !== this.game.definition.id) throw new TypeError("Saved session belongs to a different game.");
    if (
      !Array.isArray(saved.players) ||
      saved.players.length !== this.players.length ||
      saved.players.some((player, index) =>
        !player || typeof player.id !== "string" || !player.id.trim() ||
        typeof player.name !== "string" || !player.name.trim() ||
        player.id !== this.players[index]!.id
      )
    ) throw new TypeError("Saved session players do not match this session.");
    const restoredPlayers = Object.freeze(saved.players.map((player) => Object.freeze({ ...player })));
    if (!Number.isSafeInteger(saved.revision) || saved.revision < 0) throw new TypeError("Saved session revision is invalid.");
    const savedHistory = saved.undoHistory ?? [];
    if (!Array.isArray(savedHistory)) throw new TypeError("Saved undo history is invalid.");
    const restoredHistory: GameSessionCheckpoint<State>[] = [];
    for (const checkpoint of savedHistory) {
      if (!checkpoint || checkpoint.status !== "playing" || checkpoint.result !== null ||
          !checkpoint.currentPlayerId || !this.players.some((player) => player.id === checkpoint.currentPlayerId) ||
          !Number.isSafeInteger(checkpoint.turnNumber) || checkpoint.turnNumber < 1) {
        throw new TypeError("Saved undo checkpoint is invalid.");
      }
      this.assertValidState(checkpoint.state);
      const checkpointResult = this.game.engine.getResult(cloneData(checkpoint.state));
      this.assertValidResult(checkpointResult);
      if (checkpointResult !== null) throw new TypeError("Saved undo checkpoint is not an active game state.");
      restoredHistory.push({
        state: cloneData(checkpoint.state),
        currentPlayerId: checkpoint.currentPlayerId,
        turnNumber: checkpoint.turnNumber,
        status: "playing",
        result: null,
      });
    }

    if (saved.status === "ready") {
      if (saved.state !== null || saved.result !== null || saved.currentPlayerId !== null || saved.turnNumber !== 0 || restoredHistory.length > 0) {
        throw new TypeError("Saved ready session contains active game state.");
      }
      this.turns.reset();
      this.history.length = 0;
      this.players = restoredPlayers;
      this.state = null;
      this.result = null;
      this.status = "ready";
      this.revision = saved.revision;
      this.emit();
      return this.snapshot();
    }

    if (saved.state === null || !Number.isSafeInteger(saved.turnNumber) || saved.turnNumber < 1) {
      throw new TypeError("Saved active session is incomplete.");
    }
    this.assertValidState(saved.state);
    const derivedResult = this.game.engine.getResult(cloneData(saved.state));
    this.assertValidResult(derivedResult);
    const resultsMatch = derivedResult === null
      ? saved.result === null
      : derivedResult.type === "win"
        ? saved.result?.type === "win" && derivedResult.winnerId === saved.result.winnerId && derivedResult.reason === saved.result.reason
        : saved.result?.type === "draw" && derivedResult.reason === saved.result.reason;
    if (!resultsMatch) throw new TypeError("Saved session result does not match its game state.");

    if (saved.status === "finished") {
      if (!derivedResult || saved.currentPlayerId !== null) throw new TypeError("Saved finished session is inconsistent.");
      this.turns.restore(this.players[0]!.id, saved.turnNumber);
    } else if (saved.status === "playing" || saved.status === "paused") {
      if (derivedResult || !saved.currentPlayerId || !this.players.some((player) => player.id === saved.currentPlayerId)) {
        throw new TypeError("Saved active session has an invalid current player or result.");
      }
      this.turns.restore(saved.currentPlayerId, saved.turnNumber);
    } else {
      throw new TypeError("Saved session status is invalid.");
    }

    this.players = restoredPlayers;
    this.history.splice(0, this.history.length, ...restoredHistory);
    this.state = cloneData(saved.state);
    this.result = derivedResult ? cloneData(derivedResult) : null;
    this.status = saved.status;
    this.revision = saved.revision;
    this.emit();
    return this.snapshot();
  }

  snapshot(): GameSessionSnapshot<State> {
    if (this.cachedSnapshot && this.cachedSnapshotRevision === this.revision) return this.cachedSnapshot;
    this.cachedSnapshot = Object.freeze({
      gameId: this.game.definition.id,
      status: this.status,
      state: this.state === null ? null : freezeData(cloneData(this.state)),
      players: Object.freeze(this.players.map((player) => Object.freeze({ ...player }))),
      currentPlayerId: this.status === "playing" || this.status === "paused" ? this.turns.currentPlayerId : null,
      turnNumber: this.status === "ready" ? 0 : this.turns.turnNumber,
      revision: this.revision,
      result: this.result ? freezeData(cloneData(this.result)) : null,
      canUndo: this.canUndo,
      undoHistory: freezeData(cloneData(this.history)),
    });
    this.cachedSnapshotRevision = this.revision;
    return this.cachedSnapshot;
  }

  private emit(): void {
    this.cachedSnapshot = null;
    this.cachedSnapshotRevision = -1;
    for (const listener of this.listeners) listener();
  }

  private assertValidState(state: State): void {
    if (this.game.engine.validateState && !this.game.engine.validateState(cloneData(state))) {
      throw new TypeError("Game engine produced an invalid state.");
    }
  }

  private assertValidResult(result: GameResult | null): void {
    if (result?.type === "win" && !this.players.some((player) => player.id === result.winnerId)) {
      throw new TypeError("Game engine returned a winner who is not part of this session.");
    }
  }
}
