import type { KeyValueStorage } from "./storage-adapter";

export type StorageReadResult<Value> =
  | { readonly status: "found"; readonly value: Value; readonly migrated: boolean }
  | { readonly status: "missing" }
  | {
      readonly status: "invalid";
      readonly reason: "invalid-json" | "invalid-envelope" | "future-version" | "missing-migration" | "migration-failed" | "invalid-data";
    };

export type StorageMigration = (value: unknown) => unknown;
export type StorageMigrations = Readonly<Record<number, StorageMigration>>;
export type ValueValidator<Value> = (value: unknown) => value is Value;

interface VersionedEnvelope {
  readonly schemaVersion: number;
  readonly data: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEnvelope(value: unknown): value is VersionedEnvelope {
  if (!isRecord(value)) return false;
  const version = value["schemaVersion"];
  return Number.isSafeInteger(version) && (version as number) >= 1 && "data" in value;
}

export class VersionedJsonStore {
  constructor(private readonly storage: KeyValueStorage) {}

  async read<Value>(
    key: string,
    targetVersion: number,
    validate: ValueValidator<Value>,
    migrations: StorageMigrations = {},
  ): Promise<StorageReadResult<Value>> {
    this.assertVersion(targetVersion);
    const raw = await this.storage.getItem(key);
    if (raw === null) return { status: "missing" };

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw) as unknown;
    } catch {
      return { status: "invalid", reason: "invalid-json" };
    }

    if (!isEnvelope(parsed)) return { status: "invalid", reason: "invalid-envelope" };
    if (parsed.schemaVersion > targetVersion) {
      return { status: "invalid", reason: "future-version" };
    }

    let currentVersion = parsed.schemaVersion;
    let data = parsed.data;
    const migrated = currentVersion < targetVersion;

    try {
      while (currentVersion < targetVersion) {
        const migration = migrations[currentVersion];
        if (!migration) return { status: "invalid", reason: "missing-migration" };
        data = migration(data);
        currentVersion += 1;
      }
    } catch {
      return { status: "invalid", reason: "migration-failed" };
    }

    if (!validate(data)) return { status: "invalid", reason: "invalid-data" };
    if (migrated) await this.write(key, targetVersion, data);

    return { status: "found", value: data, migrated };
  }

  async write<Value>(key: string, schemaVersion: number, value: Value): Promise<void> {
    this.assertVersion(schemaVersion);
    let serialized: string | undefined;
    try {
      serialized = JSON.stringify({ schemaVersion, data: value });
    } catch (cause) {
      throw new TypeError("Storage value could not be serialized as JSON.", { cause });
    }
    if (serialized === undefined) throw new TypeError("Storage value could not be serialized.");
    await this.storage.setItem(key, serialized);
  }

  async remove(key: string): Promise<void> {
    await this.storage.removeItem(key);
  }

  private assertVersion(version: number): void {
    if (!Number.isSafeInteger(version) || version < 1) {
      throw new RangeError("Storage schema version must be a positive integer.");
    }
  }
}
