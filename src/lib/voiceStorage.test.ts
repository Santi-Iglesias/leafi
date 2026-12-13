import { describe, expect, it } from "vitest";
import { MAX_CUSTOM_WORD_LENGTH } from "@/lib/voiceBoard";
import {
  createEmptyVoiceState,
  loadVoiceState,
  parseVoiceState,
  saveVoiceState,
  VOICE_STORAGE_KEY,
  VOICE_STORAGE_VERSION,
  type StorageLike,
  type VoiceState,
} from "@/lib/voiceStorage";

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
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

describe("voiceStorage", () => {
  it("saves and loads valid versioned state", () => {
    const storage = createMemoryStorage();
    const state: VoiceState = {
      message: [
        { type: "builtin", id: "want" },
        { type: "custom", text: "Mate" },
      ],
      favorites: [
        {
          id: "fav-1",
          tokens: [
            { type: "builtin", id: "iFeel" },
            { type: "builtin", id: "happy" },
          ],
        },
      ],
      customWords: [{ id: "word-1", text: "Mate" }],
    };

    const saveResult = saveVoiceState(state, storage);
    expect(saveResult).toEqual({ ok: true });

    const raw = storage.getItem(VOICE_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).version).toBe(VOICE_STORAGE_VERSION);

    const loadResult = loadVoiceState(storage);
    expect(loadResult).toEqual({
      state,
      ok: true,
      recovered: false,
    });
  });

  it("returns empty state cleanly when nothing is saved yet", () => {
    const storage = createMemoryStorage();
    expect(loadVoiceState(storage)).toEqual({
      state: createEmptyVoiceState(),
      ok: true,
      recovered: false,
    });
  });

  it("recovers safely from corrupted JSON, wrong types, or unsupported schema versions", () => {
    const brokenInputs = [
      "{not valid json",
      "null",
      "[]",
      '"text"',
      "42",
      JSON.stringify({ message: [], favorites: [], customWords: [] }),
      JSON.stringify({
        version: 999,
        message: [{ type: "builtin", id: "yes" }],
        favorites: [],
        customWords: [],
      }),
    ];

    for (const raw of brokenInputs) {
      expect(parseVoiceState(raw)).toEqual({
        state: createEmptyVoiceState(),
        recovered: true,
      });
    }
  });

  it("filters corrupted items and preserves valid data inside a v1 payload", () => {
    const raw = JSON.stringify({
      version: VOICE_STORAGE_VERSION,
      message: [
        { type: "builtin", id: "want" },
        { type: "builtin", id: "nonexistent" },
        { type: "custom", text: "  " },
        { type: "custom", text: "x".repeat(MAX_CUSTOM_WORD_LENGTH + 1) },
        { type: "custom", text: "  mate  " },
        123,
      ],
      favorites: [
        {
          id: "fav-valid",
          tokens: [{ type: "builtin", id: "want" }, { type: "builtin", id: "food" }],
        },
        {
          id: "fav-duplicate-content",
          tokens: [{ type: "builtin", id: "want" }, { type: "builtin", id: "food" }],
        },
        {
          id: "fav-corrupt-token",
          tokens: [{ type: "builtin", id: "dontWant" }, { type: "builtin", id: "badId" }],
        },
        { id: "fav-empty", tokens: [] },
        { id: "", tokens: [{ type: "builtin", id: "yes" }] },
        "not-an-object",
      ],
      customWords: [
        { id: "w1", text: "  Mate " },
        { id: "w2", text: "mate" },
        { id: "w1", text: "Otro" },
        { id: "w3", text: "x".repeat(MAX_CUSTOM_WORD_LENGTH + 1) },
        { id: "w4", text: "   " },
        { id: "w5", text: "Café" },
      ],
    });

    const result = parseVoiceState(raw);
    expect(result.recovered).toBe(true);
    expect(result.state).toEqual({
      message: [
        { type: "builtin", id: "want" },
        { type: "custom", text: "mate" },
      ],
      favorites: [
        {
          id: "fav-valid",
          tokens: [
            { type: "builtin", id: "want" },
            { type: "builtin", id: "food" },
          ],
        },
      ],
      customWords: [
        { id: "w1", text: "Mate" },
        { id: "w5", text: "Café" },
      ],
    });
  });

  it("handles non-array fields without throwing", () => {
    const raw = JSON.stringify({
      version: VOICE_STORAGE_VERSION,
      message: "bad",
      favorites: { nope: true },
      customWords: 123,
    });

    expect(parseVoiceState(raw)).toEqual({
      state: createEmptyVoiceState(),
      recovered: true,
    });
  });

  it("reports failure without throwing when storage throws on read or write", () => {
    const failingStorage: StorageLike = {
      getItem() {
        throw new Error("SecurityError");
      },
      setItem() {
        throw new Error("QuotaExceededError");
      },
    };

    expect(loadVoiceState(failingStorage)).toEqual({
      state: createEmptyVoiceState(),
      ok: false,
      recovered: false,
    });

    expect(saveVoiceState(createEmptyVoiceState(), failingStorage)).toEqual({
      ok: false,
    });
  });

  it("reports failure cleanly when storage is null", () => {
    expect(loadVoiceState(null)).toEqual({
      state: createEmptyVoiceState(),
      ok: false,
      recovered: false,
    });

    expect(saveVoiceState(createEmptyVoiceState(), null)).toEqual({
      ok: false,
    });
  });
});
