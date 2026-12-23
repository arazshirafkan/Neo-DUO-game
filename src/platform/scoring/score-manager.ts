export interface PlayerScore {
  readonly playerId: string;
  readonly score: number;
  readonly rank: number;
}

export class ScoreManager {
  private readonly playerOrder: readonly string[];
  private readonly scores = new Map<string, number>();

  constructor(playerIds: readonly string[]) {
    if (playerIds.length === 0 || playerIds.some((id) => !id.trim())) {
      throw new RangeError("ScoreManager requires non-empty player ids.");
    }
    if (new Set(playerIds).size !== playerIds.length) {
      throw new TypeError("Player ids must be unique.");
    }
    this.playerOrder = [...playerIds];
    for (const playerId of playerIds) this.scores.set(playerId, 0);
  }

  get(playerId: string): number {
    return this.requirePlayer(playerId);
  }

  addPoints(playerId: string, points: number): number {
    if (!Number.isFinite(points)) throw new TypeError("Points must be a finite number.");
    const next = this.requirePlayer(playerId) + points;
    if (!Number.isFinite(next)) throw new RangeError("Score total exceeds the supported numeric range.");
    this.scores.set(playerId, next);
    return next;
  }

  setScore(playerId: string, score: number): void {
    if (!Number.isFinite(score)) throw new TypeError("Score must be a finite number.");
    this.requirePlayer(playerId);
    this.scores.set(playerId, score);
  }

  leaderboard(): readonly PlayerScore[] {
    return this.playerOrder
      .map((playerId, index) => ({ playerId, score: this.scores.get(playerId)!, index }))
      .sort((left, right) => right.score - left.score || left.index - right.index)
      .map(({ playerId, score }, index) => ({ playerId, score, rank: index + 1 }));
  }

  reset(): void {
    for (const playerId of this.playerOrder) this.scores.set(playerId, 0);
  }

  private requirePlayer(playerId: string): number {
    const score = this.scores.get(playerId);
    if (score === undefined) throw new RangeError(`Unknown player "${playerId}".`);
    return score;
  }
}
