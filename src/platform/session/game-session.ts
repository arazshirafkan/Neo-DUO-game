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

export class GameSession<State, Action> {
  private readonly players: readonly Player[];
  private readonly turns: TurnManager;
  private status: GameStatus = "ready";
  private state: State | null = null;
  private result: GameResult | null = null;
  private revision = 0;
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
    return () => this.listeners.delete(listener);
  }

  start(): GameSessionSnapshot<State> {
    if (this.status !== "ready") throw new Error("Only a ready session can be started.");
    const initialState = this.game.engine.createInitialState(cloneData(this.players));
    this.assertValidState(initialState);
    const initialResult = this.game.engine.getResult(cloneData(initialState));
    this.assertValidResult(initialResult);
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
    this.status = "ready";
    this.state = null;
    this.result = null;
    this.revision += 1;
    this.emit();
    return this.snapshot();
  }

  snapshot(): GameSessionSnapshot<State> {
    return Object.freeze({
      gameId: this.game.definition.id,
      status: this.status,
      state: this.state === null ? null : cloneData(this.state),
      players: Object.freeze(this.players.map((player) => Object.freeze({ ...player }))),
      currentPlayerId: this.status === "playing" || this.status === "paused" ? this.turns.currentPlayerId : null,
      turnNumber: this.status === "ready" ? 0 : this.turns.turnNumber,
      revision: this.revision,
      result: this.result ? cloneData(this.result) : null,
    });
  }

  private emit(): void {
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
