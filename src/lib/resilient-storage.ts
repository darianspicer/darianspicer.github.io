export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StoredEnvelope<T> {
  v: number;
  data: T;
}

export interface ReadStoredOptions<T> {
  schemaVersion: number;
  fallback: T;
  validate?: (value: unknown) => value is T;
}

export interface WriteStoredResult {
  ok: boolean;
  error?: string;
}

function safeRemove(storage: StorageLike, key: string): void {
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage removal errors in restricted or full-quota contexts.
  }
}

export function readStoredJson<T>(
  storage: StorageLike | null | undefined,
  key: string,
  options: ReadStoredOptions<T>,
): T {
  if (!storage) {
    return options.fallback;
  }

  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch {
    return options.fallback;
  }

  if (raw === null) {
    return options.fallback;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    safeRemove(storage, key);
    return options.fallback;
  }

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("v" in parsed) ||
    !("data" in parsed) ||
    (parsed as { v: unknown }).v !== options.schemaVersion
  ) {
    safeRemove(storage, key);
    return options.fallback;
  }

  const candidate = (parsed as StoredEnvelope<unknown>).data;
  if (options.validate && !options.validate(candidate)) {
    safeRemove(storage, key);
    return options.fallback;
  }

  return candidate as T;
}

export function writeStoredJson<T>(
  storage: StorageLike | null | undefined,
  key: string,
  value: T,
  schemaVersion: number,
): WriteStoredResult {
  if (!storage) {
    return { ok: false, error: "Storage unavailable" };
  }

  try {
    const envelope: StoredEnvelope<T> = { v: schemaVersion, data: value };
    storage.setItem(key, JSON.stringify(envelope));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : typeof err === "object" &&
            err !== null &&
            "message" in err &&
            typeof (err as { message: unknown }).message === "string"
          ? (err as { message: string }).message
          : "Storage write failed";
    return { ok: false, error: message };
  }
}
