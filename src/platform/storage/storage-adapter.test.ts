import { beforeEach, describe, expect, it } from "vitest";
import { LocalStorageAdapter, StorageAdapterError } from "./storage-adapter";

describe("LocalStorageAdapter", () => {
  beforeEach(() => window.localStorage.clear());

  it("reads, writes and removes individual keys", async () => {
    const storage = new LocalStorageAdapter(window.localStorage);
    await storage.setItem("araz-duo:settings", "settings");
    await expect(storage.getItem("araz-duo:settings")).resolves.toBe("settings");
    await storage.removeItem("araz-duo:settings");
    await expect(storage.getItem("araz-duo:settings")).resolves.toBeNull();
  });

  it("clears only keys owned by its namespace", async () => {
    const storage = new LocalStorageAdapter(window.localStorage, "araz-duo:");
    window.localStorage.setItem("araz-duo:settings", "one");
    window.localStorage.setItem("araz-duo:session:chess", "two");
    window.localStorage.setItem("another-app:settings", "keep");
    window.localStorage.setItem("unrelated", "keep-too");
    await storage.clear();
    expect(window.localStorage.getItem("araz-duo:settings")).toBeNull();
    expect(window.localStorage.getItem("araz-duo:session:chess")).toBeNull();
    expect(window.localStorage.getItem("another-app:settings")).toBe("keep");
    expect(window.localStorage.getItem("unrelated")).toBe("keep-too");
  });

  it("rejects an empty namespace", () => {
    expect(() => new LocalStorageAdapter(window.localStorage, " ")).toThrow(TypeError);
  });

  it("wraps browser storage failures in a typed adapter error", async () => {
    const failingStorage = {
      get length() { throw new Error("blocked"); },
      key: () => null,
      getItem: () => null,
      setItem: () => undefined,
      removeItem: () => undefined,
      clear: () => undefined,
    } as unknown as Storage;
    const storage = new LocalStorageAdapter(failingStorage);
    await expect(storage.clear()).rejects.toBeInstanceOf(StorageAdapterError);
  });
});
