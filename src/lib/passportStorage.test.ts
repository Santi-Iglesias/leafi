import { describe, expect, it } from "vitest";
import {
  createEmptyPassport,
  PASSPORT_FIELD_LIMITS,
  type PassportData,
} from "@/lib/passport";
import {
  loadPassport,
  parseStoredPassport,
  PASSPORT_STORAGE_KEY,
  PASSPORT_STORAGE_VERSION,
  savePassport,
  type StorageLike,
} from "@/lib/passportStorage";

function createMemoryStorage(
  initial: Record<string, string> = {},
): StorageLike {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe("passportStorage", () => {
  it("saves and loads a valid versioned passport", () => {
    const storage = createMemoryStorage();
    const passport: PassportData = {
      name: "Sofí",
      prefer: "Frases cortas y claras.",
      helps: "Escribime o mostrame opciones.",
      avoid: "No me apures.",
      yes: "Asiento",
      no: "Muevo la cabeza",
      dontKnow: "Levanto los hombros",
      pause: "Levanto la mano",
      note: "Gracias por esperar.",
    };

    expect(savePassport(passport, storage)).toEqual({ ok: true });

    const raw = storage.getItem(PASSPORT_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).version).toBe(PASSPORT_STORAGE_VERSION);

    expect(loadPassport(storage)).toEqual({
      passport,
      ok: true,
      recovered: false,
    });
  });

  it("returns an empty passport cleanly when nothing is stored", () => {
    const storage = createMemoryStorage();
    expect(loadPassport(storage)).toEqual({
      passport: createEmptyPassport(),
      ok: true,
      recovered: false,
    });
  });

  it("recovers safely from corrupted JSON, wrong shapes, or unknown versions", () => {
    const brokenInputs = [
      "{not json",
      "null",
      "[]",
      '"text"',
      JSON.stringify({ data: { name: "Sofi" } }),
      JSON.stringify({ version: 2, data: { name: "Sofi" } }),
      JSON.stringify({ version: PASSPORT_STORAGE_VERSION, data: "wrong" }),
    ];

    for (const raw of brokenInputs) {
      expect(parseStoredPassport(raw)).toEqual({
        passport: createEmptyPassport(),
        recovered: true,
      });
    }
  });

  it("drops invalid or over-length fields while preserving valid fields in v1 data", () => {
    const raw = JSON.stringify({
      version: PASSPORT_STORAGE_VERSION,
      data: {
        name: "Sofí",
        prefer: 12345,
        helps: "x".repeat(PASSPORT_FIELD_LIMITS.helps + 1),
        avoid: "No hables por mí",
      },
    });

    expect(parseStoredPassport(raw)).toEqual({
      passport: {
        ...createEmptyPassport(),
        name: "Sofí",
        avoid: "No hables por mí",
      },
      recovered: true,
    });
  });

  it("handles failing or null storage without throwing", () => {
    const failingStorage: StorageLike = {
      getItem() {
        throw new Error("SecurityError");
      },
      setItem() {
        throw new Error("QuotaExceededError");
      },
    };

    expect(loadPassport(failingStorage)).toEqual({
      passport: createEmptyPassport(),
      ok: false,
      recovered: false,
    });

    expect(savePassport(createEmptyPassport(), failingStorage)).toEqual({
      ok: false,
    });

    expect(loadPassport(null)).toEqual({
      passport: createEmptyPassport(),
      ok: false,
      recovered: false,
    });

    expect(savePassport(createEmptyPassport(), null)).toEqual({
      ok: false,
    });
  });
});
