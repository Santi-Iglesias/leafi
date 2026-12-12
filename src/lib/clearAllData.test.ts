import { describe, expect, it } from "vitest";
import {
  ALL_LEAFI_STORAGE_KEYS,
  clearAllLeafiData,
  type RemovableStorageLike,
} from "@/lib/clearAllData";
import { LOCALE_STORAGE_KEY } from "@/lib/i18n/storage";
import { PASSPORT_STORAGE_KEY } from "@/lib/passportStorage";
import { SETTINGS_STORAGE_KEY } from "@/lib/settingsStorage";
import { VOICE_STORAGE_KEY } from "@/lib/voiceStorage";

describe("clearAllLeafiData", () => {
  it("removes all Leafi storage keys and leaves unrelated keys untouched", () => {
    const store = new Map<string, string>([
      [VOICE_STORAGE_KEY, '{"version":1}'],
      [PASSPORT_STORAGE_KEY, '{"version":1}'],
      [LOCALE_STORAGE_KEY, "en"],
      [SETTINGS_STORAGE_KEY, '{"version":1}'],
      ["other.app.key", "keep-me"],
    ]);

    const storage: RemovableStorageLike = {
      removeItem(key: string) {
        store.delete(key);
      },
    };

    const result = clearAllLeafiData(storage);
    expect(result).toEqual({ ok: true });

    for (const key of ALL_LEAFI_STORAGE_KEYS) {
      expect(store.has(key)).toBe(false);
    }
    expect(store.get("other.app.key")).toBe("keep-me");
  });

  it("attempts every key and returns ok: false when removeItem throws", () => {
    const attempted: string[] = [];
    const failingStorage: RemovableStorageLike = {
      removeItem(key: string) {
        attempted.push(key);
        throw new Error("SecurityError");
      },
    };

    expect(clearAllLeafiData(failingStorage)).toEqual({ ok: false });
    expect(attempted).toEqual([...ALL_LEAFI_STORAGE_KEYS]);
  });

  it("returns ok: false cleanly when storage is null", () => {
    expect(clearAllLeafiData(null)).toEqual({ ok: false });
  });
});
