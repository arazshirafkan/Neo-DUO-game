export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  clear(prefix: string): Promise<void>;
}

export type StorageOperation = "read" | "write" | "remove" | "clear";

export class StorageAdapterError extends Error {
  constructor(readonly operation: StorageOperation, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "StorageAdapterError";
  }
}

export class LocalStorageAdapter implements KeyValueStorage {
  private readonly storage: Storage;

  constructor(storage?: Storage) {
    let resolvedStorage = storage;
    if (!resolvedStorage) {
      try {
        resolvedStorage = globalThis.localStorage;
      } catch (cause) {
        throw new StorageAdapterError("read", "Browser local storage is unavailable.", { cause });
      }
    }
    if (!resolvedStorage) {
      throw new StorageAdapterError("read", "Browser local storage is unavailable.");
    }
    this.storage = resolvedStorage;
  }

  async getItem(key: string): Promise<string | null> {
    try {
      return this.storage.getItem(key);
    } catch (cause) {
      throw new StorageAdapterError("read", `Could not read storage key "${key}".`, { cause });
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      this.storage.setItem(key, value);
    } catch (cause) {
      throw new StorageAdapterError("write", `Could not write storage key "${key}".`, { cause });
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      this.storage.removeItem(key);
    } catch (cause) {
      throw new StorageAdapterError("remove", `Could not remove storage key "${key}".`, { cause });
    }
  }

  async clear(prefix: string): Promise<void> {
    if (typeof prefix !== "string" || prefix.trim().length === 0) {
      throw new StorageAdapterError("clear", "A non-empty storage key prefix is required.");
    }
    try {
      const matchingKeys: string[] = [];
      for (let index = 0; index < this.storage.length; index += 1) {
        const key = this.storage.key(index);
        if (key?.startsWith(prefix)) matchingKeys.push(key);
      }
      for (const key of matchingKeys) this.storage.removeItem(key);
    } catch (cause) {
      throw new StorageAdapterError("clear", `Could not clear storage keys with prefix "${prefix}".`, { cause });
    }
  }
}
