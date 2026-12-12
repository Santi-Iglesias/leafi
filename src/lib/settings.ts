import type { Locale } from "@/lib/i18n/dictionaries";

export const TEXT_SIZES = ["normal", "large", "xlarge"] as const;

export type TextSize = (typeof TEXT_SIZES)[number];

export const TEXT_SIZE_PERCENTAGES: Record<TextSize, string> = {
  normal: "100%",
  large: "125%",
  xlarge: "150%",
};

export const SPEECH_RATES = ["slow", "normal", "fast"] as const;

export type SpeechRate = (typeof SPEECH_RATES)[number];

export const SPEECH_RATE_VALUES: Record<SpeechRate, number> = {
  slow: 0.75,
  normal: 1,
  fast: 1.25,
};

export const MAX_VOICE_ID_LENGTH = 256;

export interface LeafiSettings {
  textSize: TextSize;
  highContrast: boolean;
  speechRate: SpeechRate;
  voiceByLocale: Record<Locale, string | null>;
  showAllPhrases: boolean;
  phraseHelperConsent: boolean;
}

export function createDefaultSettings(): LeafiSettings {
  return {
    textSize: "normal",
    highContrast: false,
    speechRate: "normal",
    voiceByLocale: {
      es: null,
      en: null,
    },
    showAllPhrases: false,
    phraseHelperConsent: false,
  };
}

export function isTextSize(value: unknown): value is TextSize {
  return value === "normal" || value === "large" || value === "xlarge";
}

export function isSpeechRate(value: unknown): value is SpeechRate {
  return value === "slow" || value === "normal" || value === "fast";
}

export function normalizeVoiceId(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_VOICE_ID_LENGTH) {
    return null;
  }
  return trimmed;
}

export function applySettingsToDocument(settings: LeafiSettings): void {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  if (settings.textSize === "normal") {
    root.removeAttribute("data-text-size");
  } else {
    root.dataset.textSize = settings.textSize;
  }

  if (settings.highContrast) {
    root.dataset.contrast = "high";
  } else {
    root.removeAttribute("data-contrast");
  }
}
