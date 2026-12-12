import { describe, expect, it } from "vitest";
import {
  createDefaultSettings,
  MAX_VOICE_ID_LENGTH,
  type LeafiSettings,
} from "@/lib/settings";
import {
  loadSettings,
  parseStoredSettings,
  saveSettings,
  SETTINGS_STORAGE_KEY,
  SETTINGS_STORAGE_VERSION,
  type StorageLike,
} from "@/lib/settingsStorage";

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

describe("settingsStorage", () => {
  it("saves and loads valid versioned settings", () => {
    const storage = createMemoryStorage();
    const settings: LeafiSettings = {
      textSize: "xlarge",
      highContrast: true,
      speechRate: "slow",
      voiceByLocale: {
        es: "com.apple.voice.es-AR",
        en: "Google US English",
      },
      showAllPhrases: true,
      phraseHelperConsent: true,
    };

    expect(saveSettings(settings, storage)).toEqual({ ok: true });

    const raw = storage.getItem(SETTINGS_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).version).toBe(SETTINGS_STORAGE_VERSION);

    expect(loadSettings(storage)).toEqual({
      settings,
      ok: true,
      recovered: false,
    });
  });

  it("returns default settings cleanly when nothing is stored", () => {
    const storage = createMemoryStorage();
    expect(loadSettings(storage)).toEqual({
      settings: createDefaultSettings(),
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
      "42",
      JSON.stringify({ data: { textSize: "large" } }),
      JSON.stringify({ version: 99, data: { textSize: "large" } }),
      JSON.stringify({ version: SETTINGS_STORAGE_VERSION, data: "wrong" }),
    ];

    for (const raw of brokenInputs) {
      expect(parseStoredSettings(raw)).toEqual({
        settings: createDefaultSettings(),
        recovered: true,
      });
    }
  });

  it("recovers partially corrupted v1 data while preserving valid fields", () => {
    const raw = JSON.stringify({
      version: SETTINGS_STORAGE_VERSION,
      data: {
        textSize: "huge",
        highContrast: true,
        speechRate: "fast",
        voiceByLocale: {
          es: "  Elena  ",
          en: "x".repeat(MAX_VOICE_ID_LENGTH + 1),
        },
      },
    });

    expect(parseStoredSettings(raw)).toEqual({
      settings: {
        textSize: "normal",
        highContrast: true,
        speechRate: "fast",
        voiceByLocale: {
          es: "Elena",
          en: null,
        },
        showAllPhrases: false,
        phraseHelperConsent: false,
      },
      recovered: true,
    });
  });

  it("recovers when highContrast, speechRate, or voiceByLocale have wrong types", () => {
    const raw = JSON.stringify({
      version: SETTINGS_STORAGE_VERSION,
      data: {
        textSize: "large",
        highContrast: "yes",
        speechRate: 1.5,
        voiceByLocale: ["es-AR"],
      },
    });

    expect(parseStoredSettings(raw)).toEqual({
      settings: {
        textSize: "large",
        highContrast: false,
        speechRate: "normal",
        voiceByLocale: {
          es: null,
          en: null,
        },
        showAllPhrases: false,
        phraseHelperConsent: false,
      },
      recovered: true,
    });
  });

  it("treats blank or non-string saved voice IDs as automatic and flags recovery", () => {
    const raw = JSON.stringify({
      version: SETTINGS_STORAGE_VERSION,
      data: {
        textSize: "normal",
        highContrast: false,
        speechRate: "normal",
        voiceByLocale: {
          es: "   ",
          en: 123,
        },
      },
    });

    expect(parseStoredSettings(raw)).toEqual({
      settings: createDefaultSettings(),
      recovered: true,
    });
  });

  it("keeps previously saved v1 settings without showAllPhrases valid and intact", () => {
    const raw = JSON.stringify({
      version: SETTINGS_STORAGE_VERSION,
      data: {
        textSize: "large",
        highContrast: true,
        speechRate: "fast",
        voiceByLocale: {
          es: "com.apple.voice.es-AR",
          en: null,
        },
      },
    });

    const storage = createMemoryStorage({ [SETTINGS_STORAGE_KEY]: raw });

    expect(loadSettings(storage)).toEqual({
      settings: {
        textSize: "large",
        highContrast: true,
        speechRate: "fast",
        voiceByLocale: {
          es: "com.apple.voice.es-AR",
          en: null,
        },
        showAllPhrases: false,
        phraseHelperConsent: false,
      },
      ok: true,
      recovered: false,
    });
  });

  it("recovers safely when showAllPhrases or phraseHelperConsent has an invalid type", () => {
    const raw = JSON.stringify({
      version: SETTINGS_STORAGE_VERSION,
      data: {
        textSize: "large",
        highContrast: false,
        speechRate: "normal",
        voiceByLocale: {
          es: null,
          en: null,
        },
        showAllPhrases: "yes",
        phraseHelperConsent: 1,
      },
    });

    expect(parseStoredSettings(raw)).toEqual({
      settings: {
        textSize: "large",
        highContrast: false,
        speechRate: "normal",
        voiceByLocale: {
          es: null,
          en: null,
        },
        showAllPhrases: false,
        phraseHelperConsent: false,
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

    expect(loadSettings(failingStorage)).toEqual({
      settings: createDefaultSettings(),
      ok: false,
      recovered: false,
    });

    expect(saveSettings(createDefaultSettings(), failingStorage)).toEqual({
      ok: false,
    });

    expect(loadSettings(null)).toEqual({
      settings: createDefaultSettings(),
      ok: false,
      recovered: false,
    });

    expect(saveSettings(createDefaultSettings(), null)).toEqual({
      ok: false,
    });
  });
});
