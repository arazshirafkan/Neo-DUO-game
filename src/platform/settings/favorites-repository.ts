import { VersionedJsonStore } from "../storage/versioned-json-store";

export type FavoriteGameIds = readonly string[];

function isFavoriteGameIds(value: unknown): value is FavoriteGameIds {
  return Array.isArray(value) &&
    value.every((id) => typeof id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) &&
    new Set(value).size === value.length;
}

export class FavoritesRepository {
  constructor(
    private readonly store: VersionedJsonStore,
    private readonly key = "araz-duo:favorites",
  ) {}

  async load(): Promise<FavoriteGameIds> {
    const result = await this.store.read(this.key, 1, isFavoriteGameIds);
    if (result.status === "found") return result.value;
    if (result.status === "invalid") await this.store.remove(this.key);
    return [];
  }

  async save(ids: FavoriteGameIds): Promise<void> {
    if (!isFavoriteGameIds(ids)) throw new TypeError("Favorite game ids must be unique kebab-case identifiers.");
    await this.store.write(this.key, 1, ids);
  }
}
