import { LOCALE_STORAGE_KEY } from "@/lib/i18n/storage";
import { PASSPORT_STORAGE_KEY } from "@/lib/passportStorage";
import { SETTINGS_STORAGE_KEY } from "@/lib/settingsStorage";
import { VOICE_STORAGE_KEY } from "@/lib/voiceStorage";

export const ALL_LEAFI_STORAGE_KEYS = [
  VOICE_STORAGE_KEY,
  PASSPORT_STORAGE_KEY,
  LOCALE_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
] as const;

export interface RemovableStorageLike {
  removeItem(key: string): void;
}

export interface ClearAllDataResult {
  ok: boolean;
}

export function clearAllLeafiData(
  storage?: RemovableStorageLike | null,
): ClearAllDataResult {
  let targetStorage: RemovableStorageLike | null;

  if (storage === undefined) {
    if (typeof window === "undefined") {
      return { ok: false };
    }
    try {
      targetStorage = window.localStorage;
    } catch {
      return { ok: false };
    }
  } else {
    targetStorage = storage;
  }

  if (!targetStorage) {
    return { ok: false };
  }

  let allRemoved = true;
  for (const key of ALL_LEAFI_STORAGE_KEYS) {
    try {
      targetStorage.removeItem(key);
    } catch {
      allRemoved = false;
    }
  }

  return { ok: allRemoved };
}
