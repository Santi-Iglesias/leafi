import {
  createEmptyPassport,
  PASSPORT_FIELD_LIMITS,
  PASSPORT_FIELDS,
  type PassportData,
} from "@/lib/passport";

export const PASSPORT_STORAGE_KEY = "leafi.passport";
export const PASSPORT_STORAGE_VERSION = 1;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

interface StoredPassportPayloadV1 {
  version: typeof PASSPORT_STORAGE_VERSION;
  data: PassportData;
}

export interface LoadPassportResult {
  passport: PassportData;
  ok: boolean;
  recovered: boolean;
}

export interface SavePassportResult {
  ok: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseStoredPassport(raw: string): {
  passport: PassportData;
  recovered: boolean;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { passport: createEmptyPassport(), recovered: true };
  }

  if (
    !isRecord(parsed) ||
    parsed.version !== PASSPORT_STORAGE_VERSION ||
    !isRecord(parsed.data)
  ) {
    return { passport: createEmptyPassport(), recovered: true };
  }

  const passport = createEmptyPassport();
  let recovered = false;

  for (const field of PASSPORT_FIELDS) {
    const rawValue = parsed.data[field];
    if (rawValue === undefined) {
      continue;
    }
    if (typeof rawValue !== "string") {
      recovered = true;
      continue;
    }
    if (rawValue.length > PASSPORT_FIELD_LIMITS[field]) {
      recovered = true;
      continue;
    }
    passport[field] = rawValue;
  }

  return { passport, recovered };
}

function resolveBrowserStorage(): {
  storage: StorageLike | null;
  failed: boolean;
} {
  if (typeof window === "undefined") {
    return { storage: null, failed: false };
  }

  try {
    return { storage: window.localStorage, failed: false };
  } catch {
    // Accessing window.localStorage itself can throw in restricted contexts.
    return { storage: null, failed: true };
  }
}

export function loadPassport(storage?: StorageLike | null): LoadPassportResult {
  let targetStorage: StorageLike | null;

  if (storage === undefined) {
    const resolved = resolveBrowserStorage();
    if (resolved.failed) {
      return { passport: createEmptyPassport(), ok: false, recovered: false };
    }
    targetStorage = resolved.storage;
  } else {
    targetStorage = storage;
  }

  if (!targetStorage) {
    return { passport: createEmptyPassport(), ok: false, recovered: false };
  }

  let raw: string | null;
  try {
    raw = targetStorage.getItem(PASSPORT_STORAGE_KEY);
  } catch {
    return { passport: createEmptyPassport(), ok: false, recovered: false };
  }

  if (raw === null) {
    return { passport: createEmptyPassport(), ok: true, recovered: false };
  }

  const { passport, recovered } = parseStoredPassport(raw);
  return { passport, ok: true, recovered };
}

export function savePassport(
  passport: PassportData,
  storage?: StorageLike | null,
): SavePassportResult {
  let targetStorage: StorageLike | null;

  if (storage === undefined) {
    const resolved = resolveBrowserStorage();
    if (resolved.failed) {
      return { ok: false };
    }
    targetStorage = resolved.storage;
  } else {
    targetStorage = storage;
  }

  if (!targetStorage) {
    return { ok: false };
  }

  const sanitized = createEmptyPassport();
  for (const field of PASSPORT_FIELDS) {
    const value = passport[field];
    sanitized[field] = value.slice(0, PASSPORT_FIELD_LIMITS[field]);
  }

  const payload: StoredPassportPayloadV1 = {
    version: PASSPORT_STORAGE_VERSION,
    data: sanitized,
  };

  try {
    targetStorage.setItem(PASSPORT_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
