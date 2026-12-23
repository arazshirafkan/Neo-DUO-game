import { describe, expect, it } from "vitest";
import { LocalStorageAdapter, StorageAdapterError } from "./storage-adapter";

class MemoryWebStorage implements Storage {
  private readonly values = new Map<string, string>();

  get length(): number {
    return this.values.size;
  }

  clear(): void {
    this.values.clear();
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.values.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, String(value));
  }
}

describe("LocalStorageAdapter", () => {
  it("clears only keys belonging to the requested namespace", async () => {
    const storage = new MemoryWebStorage();
    storage.setItem("araz-duo:settings", "settings");
    storage.setItem("araz-duo:save:1", "save");
    storage.setItem("another-app:session", "keep");
    const adapter = new LocalStorageAdapter(storage);

    await adapter.clear("araz-duo:");

    expect(storage.getItem("araz-duo:settings")).toBeNull();
    expect(storage.getItem("araz-duo:save:1")).toBeNull();
    expect(storage.getItem("another-app:session")).toBe("keep");
  });

  it("refuses an empty prefix instead of clearing the entire origin", async () => {
    const storage = new MemoryWebStorage();
    storage.setItem("another-app:session", "keep");
    const adapter = new LocalStorageAdapter(storage);

    await expect(adapter.clear("")).rejects.toMatchObject({
      name: "StorageAdapterError",
      operation: "clear",
    } satisfies Partial<StorageAdapterError>);
    expect(storage.getItem("another-app:session")).toBe("keep");
  });

  it("leaves storage untouched when no key matches the prefix", async () => {
    const storage = new MemoryWebStorage();
    storage.setItem("another-app:session", "keep");
    await new LocalStorageAdapter(storage).clear("araz-duo:");
    expect(storage.getItem("another-app:session")).toBe("keep");
  });
});
