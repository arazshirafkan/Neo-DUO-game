export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  clear(): Promise<void>;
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

  constructor(storage?: Storage, private readonly namespace = "araz-duo:") {
    if (!namespace.trim()) throw new TypeError("Storage namespace must not be empty.");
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

  async clear(): Promise<void> {
    try {
      const ownedKeys: string[] = [];
      for (let index = 0; index < this.storage.length; index += 1) {
        const key = this.storage.key(index);
        if (key?.startsWith(this.namespace)) ownedKeys.push(key);
      }
      for (const key of ownedKeys) this.storage.removeItem(key);
    } catch (cause) {
      throw new StorageAdapterError("clear", `Could not clear local storage namespace "${this.namespace}".`, { cause });
    }
  }
}
