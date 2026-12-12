import type { Locale } from "@/lib/i18n/dictionaries";
import { LOCALE_STORAGE_KEY } from "@/lib/i18n/storage";
import {
  createDefaultSettings,
  isSpeechRate,
  isTextSize,
  MAX_VOICE_ID_LENGTH,
  normalizeVoiceId,
  type LeafiSettings,
} from "@/lib/settings";

export const SETTINGS_STORAGE_KEY = "leafi.settings";
export const SETTINGS_STORAGE_VERSION = 1;

const SUPPORTED_LOCALES: readonly Locale[] = ["es", "en"];

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

interface StoredSettingsPayloadV1 {
  version: typeof SETTINGS_STORAGE_VERSION;
  data: LeafiSettings;
}

export interface LoadSettingsResult {
  settings: LeafiSettings;
  ok: boolean;
  recovered: boolean;
}

export interface SaveSettingsResult {
  ok: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseStoredSettings(raw: string): {
  settings: LeafiSettings;
  recovered: boolean;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { settings: createDefaultSettings(), recovered: true };
  }

  if (
    !isRecord(parsed) ||
    parsed.version !== SETTINGS_STORAGE_VERSION ||
    !isRecord(parsed.data)
  ) {
    return { settings: createDefaultSettings(), recovered: true };
  }

  const settings = createDefaultSettings();
  let recovered = false;
  const data = parsed.data;

  if (data.textSize !== undefined) {
    if (isTextSize(data.textSize)) {
      settings.textSize = data.textSize;
    } else {
      recovered = true;
    }
  }

  if (data.highContrast !== undefined) {
    if (typeof data.highContrast === "boolean") {
      settings.highContrast = data.highContrast;
    } else {
      recovered = true;
    }
  }

  if (data.speechRate !== undefined) {
    if (isSpeechRate(data.speechRate)) {
      settings.speechRate = data.speechRate;
    } else {
      recovered = true;
    }
  }

  if (data.voiceByLocale !== undefined) {
    if (!isRecord(data.voiceByLocale)) {
      recovered = true;
    } else {
      for (const locale of SUPPORTED_LOCALES) {
        const rawVoice = data.voiceByLocale[locale];
        if (rawVoice === undefined || rawVoice === null) {
          settings.voiceByLocale[locale] = null;
          continue;
        }
        if (typeof rawVoice !== "string") {
          recovered = true;
          continue;
        }
        const trimmed = rawVoice.trim();
        if (trimmed.length === 0 || trimmed.length > MAX_VOICE_ID_LENGTH) {
          recovered = true;
          continue;
        }
        settings.voiceByLocale[locale] = trimmed;
      }
    }
  }

  if (data.showAllPhrases !== undefined) {
    if (typeof data.showAllPhrases === "boolean") {
      settings.showAllPhrases = data.showAllPhrases;
    } else {
      recovered = true;
    }
  }

  if (data.phraseHelperConsent !== undefined) {
    if (typeof data.phraseHelperConsent === "boolean") {
      settings.phraseHelperConsent = data.phraseHelperConsent;
    } else {
      recovered = true;
    }
  }

  return { settings, recovered };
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

export function loadSettings(
  storage?: StorageLike | null,
): LoadSettingsResult {
  let targetStorage: StorageLike | null;

  if (storage === undefined) {
    const resolved = resolveBrowserStorage();
    if (resolved.failed) {
      return { settings: createDefaultSettings(), ok: false, recovered: false };
    }
    targetStorage = resolved.storage;
  } else {
    targetStorage = storage;
  }

  if (!targetStorage) {
    return { settings: createDefaultSettings(), ok: false, recovered: false };
  }

  let raw: string | null;
  try {
    raw = targetStorage.getItem(SETTINGS_STORAGE_KEY);
  } catch {
    return { settings: createDefaultSettings(), ok: false, recovered: false };
  }

  if (raw === null) {
    return { settings: createDefaultSettings(), ok: true, recovered: false };
  }

  const { settings, recovered } = parseStoredSettings(raw);
  return { settings, ok: true, recovered };
}

export function saveSettings(
  settings: LeafiSettings,
  storage?: StorageLike | null,
): SaveSettingsResult {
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

  const sanitized: LeafiSettings = {
    textSize: isTextSize(settings.textSize) ? settings.textSize : "normal",
    highContrast: Boolean(settings.highContrast),
    speechRate: isSpeechRate(settings.speechRate)
      ? settings.speechRate
      : "normal",
    voiceByLocale: {
      es: normalizeVoiceId(settings.voiceByLocale.es),
      en: normalizeVoiceId(settings.voiceByLocale.en),
    },
    showAllPhrases: Boolean(settings.showAllPhrases),
    phraseHelperConsent: Boolean(settings.phraseHelperConsent),
  };

  const payload: StoredSettingsPayloadV1 = {
    version: SETTINGS_STORAGE_VERSION,
    data: sanitized,
  };

  try {
    targetStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

// Inline script run before first paint to avoid theme, text-size, or lang flicker on load.
export function getSettingsInitScript(): string {
  const settingsKey = JSON.stringify(SETTINGS_STORAGE_KEY);
  const localeKey = JSON.stringify(LOCALE_STORAGE_KEY);
  const version = String(SETTINGS_STORAGE_VERSION);

  return `(function(){try{var d=document.documentElement;var l=null;try{var s=window.localStorage.getItem(${settingsKey});if(s){var p=JSON.parse(s);if(p&&p.version===${version}&&p.data&&typeof p.data==="object"){if(p.data.textSize==="large"||p.data.textSize==="xlarge"){d.dataset.textSize=p.data.textSize;}if(p.data.highContrast===true){d.dataset.contrast="high";}}}l=window.localStorage.getItem(${localeKey});}catch(e){}if(l!=="es"&&l!=="en"){l="en";var langs=navigator.languages&&navigator.languages.length?navigator.languages:(navigator.language?[navigator.language]:[]);for(var i=0;i<langs.length;i++){var tag=String(langs[i]||"").trim().replace(/_/g,"-").toLowerCase().split("-")[0];if(tag==="es"||tag==="en"){l=tag;break;}}}d.lang=l;}catch(e){}})();`;
}
