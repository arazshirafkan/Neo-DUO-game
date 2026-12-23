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

export interface IndexedDBStorageOptions {
  readonly databaseName?: string;
  readonly storeName?: string;
  readonly factory?: IDBFactory;
}

export class IndexedDBStorageAdapter implements KeyValueStorage {
  private readonly databaseName: string;
  private readonly storeName: string;
  private readonly factory: IDBFactory | undefined;
  private databasePromise: Promise<IDBDatabase> | null = null;
  private database: IDBDatabase | null = null;

  constructor(options: IndexedDBStorageOptions = {}) {
    this.databaseName = options.databaseName ?? "araz-duo";
    this.storeName = options.storeName ?? "key-value";
    this.factory = options.factory;
    if (!this.databaseName.trim() || !this.storeName.trim()) {
      throw new TypeError("IndexedDB database and store names must not be empty.");
    }
  }

  async getItem(key: string): Promise<string | null> {
    const value = await this.transact<unknown>("read", "readonly", (store) => store.get(key));
    if (value === undefined) return null;
    if (typeof value !== "string") {
      throw new StorageAdapterError("read", `Stored value for "${key}" is not a string.`);
    }
    return value;
  }

  async setItem(key: string, value: string): Promise<void> {
    await this.transact<IDBValidKey>("write", "readwrite", (store) => store.put(value, key));
  }

  async removeItem(key: string): Promise<void> {
    await this.transact<undefined>("remove", "readwrite", (store) => store.delete(key));
  }

  async clear(prefix: string): Promise<void> {
    if (typeof prefix !== "string" || prefix.trim().length === 0) {
      throw new StorageAdapterError("clear", "A non-empty storage key prefix is required.");
    }
    await this.transact<IDBValidKey[]>(
      "clear",
      "readwrite",
      (store) => store.getAllKeys(),
      (keys, store) => {
        for (const key of keys) {
          if (typeof key === "string" && key.startsWith(prefix)) store.delete(key);
        }
      },
    );
  }

  close(): void {
    this.database?.close();
    this.database = null;
    this.databasePromise = null;
  }

  private openDatabase(): Promise<IDBDatabase> {
    if (this.databasePromise) return this.databasePromise;
    const factory = this.factory ?? globalThis.indexedDB;
    if (!factory) throw new StorageAdapterError("read", "IndexedDB is unavailable in this browser.");

    const promise = new Promise<IDBDatabase>((resolve, reject) => {
      let request: IDBOpenDBRequest;
      try {
        request = factory.open(this.databaseName, 1);
      } catch (cause) {
        reject(new StorageAdapterError("read", "Could not open IndexedDB.", { cause }));
        return;
      }
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(this.storeName)) database.createObjectStore(this.storeName);
      };
      request.onsuccess = () => {
        this.database = request.result;
        this.database.onversionchange = () => this.close();
        resolve(request.result);
      };
      request.onerror = () => reject(
        new StorageAdapterError("read", "Could not open IndexedDB.", { cause: request.error }),
      );
      request.onblocked = () => reject(
        new StorageAdapterError("read", "IndexedDB upgrade is blocked by another open connection."),
      );
    });
    this.databasePromise = promise;
    void promise.catch(() => {
      if (this.databasePromise === promise) this.databasePromise = null;
    });
    return promise;
  }

  private async transact<Value>(
    operation: StorageOperation,
    mode: IDBTransactionMode,
    createRequest: (store: IDBObjectStore) => IDBRequest<Value>,
    onSuccess?: (value: Value, store: IDBObjectStore) => void,
  ): Promise<Value> {
    const database = await this.openDatabase();
    return new Promise<Value>((resolve, reject) => {
      let transaction: IDBTransaction;
      let objectStore: IDBObjectStore;
      let request: IDBRequest<Value>;
      let result: Value | undefined;
      let settled = false;
      const fail = (cause: unknown) => {
        if (settled) return;
        settled = true;
        reject(new StorageAdapterError(operation, `IndexedDB ${operation} operation failed.`, { cause }));
      };
      try {
        transaction = database.transaction(this.storeName, mode);
        objectStore = transaction.objectStore(this.storeName);
        request = createRequest(objectStore);
      } catch (cause) {
        fail(cause);
        return;
      }
      request.onsuccess = () => {
        result = request.result;
        try {
          onSuccess?.(result, objectStore);
        } catch (cause) {
          fail(cause);
          transaction.abort();
        }
      };
      request.onerror = () => fail(request.error);
      transaction.oncomplete = () => {
        if (settled) return;
        settled = true;
        resolve(result as Value);
      };
      transaction.onerror = () => fail(transaction.error);
      transaction.onabort = () => fail(transaction.error ?? new Error("IndexedDB transaction aborted."));
    });
  }
}
