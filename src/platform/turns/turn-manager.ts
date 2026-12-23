export class TurnManager {
  private currentIndex = 0;
  private turn = 1;
  private readonly playerIds: readonly string[];

  constructor(playerIds: readonly string[]) {
    if (playerIds.length === 0) {
      throw new RangeError("TurnManager requires at least one player.");
    }
    if (new Set(playerIds).size !== playerIds.length || playerIds.some((id) => !id.trim())) {
      throw new TypeError("Player ids must be non-empty and unique.");
    }
    this.playerIds = [...playerIds];
  }

  get currentPlayerId(): string {
    return this.playerIds[this.currentIndex]!;
  }

  get turnNumber(): number {
    return this.turn;
  }

  get order(): readonly string[] {
    return [...this.playerIds];
  }

  advance(): string {
    this.currentIndex = (this.currentIndex + 1) % this.playerIds.length;
    this.turn += 1;
    return this.currentPlayerId;
  }

  advanceTo(playerId: string): string {
    const index = this.playerIds.indexOf(playerId);
    if (index < 0) throw new RangeError(`Unknown player "${playerId}".`);
    this.currentIndex = index;
    this.turn += 1;
    return this.currentPlayerId;
  }

  setCurrentPlayer(playerId: string): void {
    const index = this.playerIds.indexOf(playerId);
    if (index < 0) {
      throw new RangeError(`Unknown player "${playerId}".`);
    }
    this.currentIndex = index;
  }

  restore(playerId: string, turnNumber: number): void {
    if (!Number.isSafeInteger(turnNumber) || turnNumber < 1) {
      throw new RangeError("Restored turn number must be a positive integer.");
    }
    this.setCurrentPlayer(playerId);
    this.turn = turnNumber;
  }

  reset(): void {
    this.currentIndex = 0;
    this.turn = 1;
  }
}
