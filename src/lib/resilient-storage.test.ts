import { describe, expect, it } from "vitest";
import { readStoredJson, type StorageLike, writeStoredJson } from "./resilient-storage";

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

interface CounterState {
  runs: number;
  strict: boolean;
}

const isCounterState = (value: unknown): value is CounterState =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as CounterState).runs === "number" &&
  typeof (value as CounterState).strict === "boolean";

describe("resilient-storage", () => {
  it("returns fallback when key is missing or storage is null", () => {
    const storage = createMemoryStorage();
    const fallback: CounterState = { runs: 1, strict: true };

    expect(
      readStoredJson(storage, "missing-key", {
        schemaVersion: 2,
        fallback,
        validate: isCounterState,
      }),
    ).toEqual(fallback);

    expect(
      readStoredJson(null, "missing-key", {
        schemaVersion: 2,
        fallback,
        validate: isCounterState,
      }),
    ).toEqual(fallback);
  });

  it("round-trips valid versioned payloads cleanly", () => {
    const storage = createMemoryStorage();
    const payload: CounterState = { runs: 7, strict: false };

    const writeResult = writeStoredJson(storage, "app:state", payload, 2);
    expect(writeResult).toEqual({ ok: true });

    const loaded = readStoredJson(storage, "app:state", {
      schemaVersion: 2,
      fallback: { runs: 0, strict: true },
      validate: isCounterState,
    });
    expect(loaded).toEqual(payload);
  });

  it("recovers from corrupt JSON without throwing and clears the bad key", () => {
    const storage = createMemoryStorage({ "app:state": "{not-valid-json" });
    const fallback: CounterState = { runs: 1, strict: true };

    const loaded = readStoredJson(storage, "app:state", {
      schemaVersion: 2,
      fallback,
      validate: isCounterState,
    });

    expect(loaded).toEqual(fallback);
    expect(storage.getItem("app:state")).toBeNull();
  });

  it("evicts stale schema versions and invalid shapes without throwing", () => {
    const storage = createMemoryStorage({
      "app:stale": JSON.stringify({ v: 1, data: { runs: 9, strict: true } }),
      "app:bad-shape": JSON.stringify({ v: 2, data: { runs: "nine", strict: true } }),
    });
    const fallback: CounterState = { runs: 1, strict: true };

    expect(
      readStoredJson(storage, "app:stale", {
        schemaVersion: 2,
        fallback,
        validate: isCounterState,
      }),
    ).toEqual(fallback);
    expect(storage.getItem("app:stale")).toBeNull();

    expect(
      readStoredJson(storage, "app:bad-shape", {
        schemaVersion: 2,
        fallback,
        validate: isCounterState,
      }),
    ).toEqual(fallback);
    expect(storage.getItem("app:bad-shape")).toBeNull();
  });

  it("handles quota and security errors gracefully without throwing", () => {
    const quotaStorage: StorageLike = {
      getItem: () => {
        throw new Error("SecurityError: storage blocked");
      },
      setItem: () => {
        throw new DOMException("Storage quota exceeded", "QuotaExceededError");
      },
      removeItem: () => {
        throw new Error("SecurityError: storage blocked");
      },
    };

    const fallback: CounterState = { runs: 1, strict: true };
    expect(
      readStoredJson(quotaStorage, "app:state", {
        schemaVersion: 2,
        fallback,
        validate: isCounterState,
      }),
    ).toEqual(fallback);

    const writeResult = writeStoredJson(quotaStorage, "app:state", fallback, 2);
    expect(writeResult.ok).toBe(false);
    expect(writeResult.error).toContain("quota");
  });
});
