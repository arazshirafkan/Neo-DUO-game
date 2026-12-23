import type { Player } from "../../platform/games/game-types";

export function assertTwoPlayers(players: readonly Player[], gameName: string): void {
  if (players.length !== 2 || players[0]?.id === players[1]?.id) {
    throw new RangeError(`${gameName} requires exactly two distinct players.`);
  }
}

export function otherPlayerId(players: readonly Player[], playerId: string): string {
  const other = players.find((player) => player.id !== playerId);
  if (!other) throw new RangeError("The current player does not belong to this game.");
  return other.id;
}

export function isCoordinate(value: unknown, size: number): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0 && (value as number) < size;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
