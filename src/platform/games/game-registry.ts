import { GAME_PACKS, type GameDefinition, type GamePack } from "./game-types";

export class GameRegistryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GameRegistryError";
  }
}

function assertDefinition(definition: GameDefinition): void {
  if (typeof definition.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(definition.id)) {
    throw new GameRegistryError("Game id must be a lowercase kebab-case identifier.");
  }
  if (!GAME_PACKS.includes(definition.pack)) {
    throw new GameRegistryError("Game pack is not supported by the platform.");
  }
  if (
    typeof definition.nameKey !== "string" ||
    typeof definition.descriptionKey !== "string" ||
    !definition.nameKey.trim() ||
    !definition.descriptionKey.trim()
  ) {
    throw new GameRegistryError("Game name and description translation keys are required.");
  }
  if (
    !Number.isSafeInteger(definition.minPlayers) ||
    !Number.isSafeInteger(definition.maxPlayers) ||
    definition.minPlayers < 1 ||
    definition.maxPlayers < definition.minPlayers
  ) {
    throw new GameRegistryError("Game player limits are invalid.");
  }
  if (
    definition.estimatedMinutes !== undefined &&
    (!Number.isFinite(definition.estimatedMinutes) || definition.estimatedMinutes <= 0)
  ) {
    throw new GameRegistryError("Estimated duration must be a positive number.");
  }
  if (definition.tags?.some((tag) => typeof tag !== "string" || !tag.trim())) {
    throw new GameRegistryError("Game tags must be non-empty strings.");
  }
}

export class GameRegistry {
  private readonly definitions = new Map<string, GameDefinition>();

  register(definition: GameDefinition): void {
    assertDefinition(definition);
    if (this.definitions.has(definition.id)) {
      throw new GameRegistryError(`Game "${definition.id}" is already registered.`);
    }

    const safeDefinition: GameDefinition = Object.freeze({
      ...definition,
      tags: definition.tags ? Object.freeze([...definition.tags]) : undefined,
    });
    this.definitions.set(definition.id, safeDefinition);
  }

  get(gameId: string): GameDefinition | null {
    return this.definitions.get(gameId) ?? null;
  }

  has(gameId: string): boolean {
    return this.definitions.has(gameId);
  }

  list(pack?: GamePack): readonly GameDefinition[] {
    return [...this.definitions.values()]
      .filter((definition) => pack === undefined || definition.pack === pack)
      .sort((left, right) => left.id.localeCompare(right.id));
  }

  get size(): number {
    return this.definitions.size;
  }

  clear(): void {
    this.definitions.clear();
  }
}
