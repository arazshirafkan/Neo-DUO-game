import type { Player } from "../games/game-types";

export type PlayerManagerErrorCode =
  | "invalid-name"
  | "max-players-reached"
  | "unknown-player"
  | "duplicate-id";

export class PlayerManagerError extends Error {
  constructor(readonly code: PlayerManagerErrorCode, message: string) {
    super(message);
    this.name = "PlayerManagerError";
  }
}

export interface PlayerManagerOptions {
  readonly maxPlayers?: number;
  readonly idFactory?: () => string;
}

function createId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  throw new Error("A secure UUID generator is not available. Provide an idFactory.");
}

export class PlayerManager {
  private readonly players: Player[] = [];
  private readonly maxPlayers: number;
  private readonly idFactory: () => string;

  constructor(options: PlayerManagerOptions = {}) {
    this.maxPlayers = options.maxPlayers ?? 2;
    this.idFactory = options.idFactory ?? createId;
    if (!Number.isSafeInteger(this.maxPlayers) || this.maxPlayers < 1) {
      throw new RangeError("maxPlayers must be a positive integer.");
    }
  }

  add(name: string): Player {
    const normalizedName = name.trim();
    if (normalizedName.length < 1 || normalizedName.length > 24) {
      throw new PlayerManagerError("invalid-name", "Player name must contain 1 to 24 characters.");
    }
    if (this.players.length >= this.maxPlayers) {
      throw new PlayerManagerError("max-players-reached", "The maximum number of players has been reached.");
    }

    const id = this.idFactory();
    if (!id.trim() || this.players.some((player) => player.id === id)) {
      throw new PlayerManagerError("duplicate-id", "The player id factory returned an invalid or duplicate id.");
    }

    const player = Object.freeze({ id, name: normalizedName });
    this.players.push(player);
    return player;
  }

  rename(playerId: string, name: string): Player {
    const index = this.players.findIndex((player) => player.id === playerId);
    if (index < 0) {
      throw new PlayerManagerError("unknown-player", `Player "${playerId}" does not exist.`);
    }

    const normalizedName = name.trim();
    if (normalizedName.length < 1 || normalizedName.length > 24) {
      throw new PlayerManagerError("invalid-name", "Player name must contain 1 to 24 characters.");
    }

    const updated = Object.freeze({ id: playerId, name: normalizedName });
    this.players[index] = updated;
    return updated;
  }

  remove(playerId: string): boolean {
    const index = this.players.findIndex((player) => player.id === playerId);
    if (index < 0) return false;
    this.players.splice(index, 1);
    return true;
  }

  get(playerId: string): Player | null {
    return this.players.find((player) => player.id === playerId) ?? null;
  }

  list(): readonly Player[] {
    return this.players.map((player) => ({ ...player }));
  }

  clear(): void {
    this.players.length = 0;
  }

  get count(): number {
    return this.players.length;
  }
}
