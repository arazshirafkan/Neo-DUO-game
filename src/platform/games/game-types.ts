export const GAME_PACKS = [
  "reflex",
  "strategy",
  "party",
  "coop",
  "chaos",
  "couples",
  "board-games",
] as const;

export type GamePack = (typeof GAME_PACKS)[number];
export type GameStatus = "ready" | "playing" | "paused" | "finished";

export interface Player {
  readonly id: string;
  readonly name: string;
}

export interface GameDefinition {
  readonly id: string;
  readonly pack: GamePack;
  readonly nameKey: string;
  readonly descriptionKey: string;
  readonly minPlayers: number;
  readonly maxPlayers: number;
  readonly estimatedMinutes?: number;
  readonly tags?: readonly string[];
}

export type GameResult =
  | { readonly type: "win"; readonly winnerId: string; readonly reason?: string }
  | { readonly type: "draw"; readonly reason?: string };

export interface GameEngine<State, Action> {
  createInitialState(players: readonly Player[]): State;
  getLegalActions(state: Readonly<State>, playerId: string): readonly Action[];
  isActionLegal(state: Readonly<State>, playerId: string, action: Action): boolean;
  applyAction(state: Readonly<State>, playerId: string, action: Action): State;
  getResult(state: Readonly<State>): GameResult | null;
  getStartingPlayerId?(state: Readonly<State>, players: readonly Player[]): string;
  getNextPlayerId?(state: Readonly<State>, currentPlayerId: string, players: readonly Player[]): string;
  validateState?(state: unknown): state is State;
}

export interface GameModule<State, Action> {
  readonly definition: GameDefinition;
  readonly engine: GameEngine<State, Action>;
}
