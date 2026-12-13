import type { Locale } from "@/lib/i18n/dictionaries";

export interface SpeechVoiceLike {
  lang: string;
  localService: boolean;
  name?: string;
}

export interface SpeakOptions {
  onError?: () => void;
}

export interface SpeakResult {
  ok: boolean;
}

const LATAM_SPANISH_REGIONS = new Set(["419", "us", "mx"]);

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeSessionId = 0;

export function normalizeLangTag(lang: string): string {
  return lang.trim().replace(/_/g, "-").toLowerCase();
}

export function getDefaultSpeechLang(locale: Locale): string {
  return locale === "es" ? "es-AR" : "en-US";
}

function getVoicePriority(lang: string, locale: Locale): number | null {
  const normalized = normalizeLangTag(lang);
  if (!normalized) {
    return null;
  }

  const parts = normalized.split("-");
  const primary = parts[0];
  if (primary !== locale) {
    return null;
  }

  const second = parts[1];
  const region = second && second.length === 4 ? parts[2] : second;

  if (locale === "es") {
    if (region === "ar") {
      return 0;
    }
    if (region && LATAM_SPANISH_REGIONS.has(region)) {
      return 1;
    }
    return 2;
  }

  if (region === "us") {
    return 0;
  }
  return 1;
}

export function selectVoice<T extends SpeechVoiceLike>(
  voices: readonly T[],
  locale: Locale,
): T | null {
  let bestVoice: T | null = null;
  let bestPriority = Number.POSITIVE_INFINITY;

  for (const voice of voices) {
    const priority = getVoicePriority(voice.lang, locale);
    if (priority === null) {
      continue;
    }

    const isBetterPriority = priority < bestPriority;
    const isSamePriorityPreferLocal =
      priority === bestPriority &&
      bestVoice !== null &&
      voice.localService &&
      !bestVoice.localService;

    if (bestVoice === null || isBetterPriority || isSamePriorityPreferLocal) {
      bestVoice = voice;
      bestPriority = priority;
    }
  }

  return bestVoice;
}

function getSpeechSynthesis(): SpeechSynthesis | null {
  if (
    typeof window === "undefined" ||
    !("speechSynthesis" in window) ||
    !window.speechSynthesis ||
    typeof window.SpeechSynthesisUtterance !== "function"
  ) {
    return null;
  }
  return window.speechSynthesis;
}

export function isSpeechSupported(): boolean {
  return getSpeechSynthesis() !== null;
}

function refreshVoices(synth: SpeechSynthesis): SpeechSynthesisVoice[] {
  try {
    const voices = synth.getVoices();
    if (voices.length > 0) {
      cachedVoices = voices;
    }
    return cachedVoices;
  } catch {
    return cachedVoices;
  }
}

export function prepareSpeech(): () => void {
  const synth = getSpeechSynthesis();
  if (!synth) {
    return () => {};
  }

  refreshVoices(synth);

  const handleVoicesChanged = () => {
    refreshVoices(synth);
  };

  if (typeof synth.addEventListener === "function") {
    synth.addEventListener("voiceschanged", handleVoicesChanged);
    return () => {
      synth.removeEventListener("voiceschanged", handleVoicesChanged);
    };
  }

  const previousHandler = synth.onvoiceschanged;
  synth.onvoiceschanged = handleVoicesChanged;
  return () => {
    if (synth.onvoiceschanged === handleVoicesChanged) {
      synth.onvoiceschanged = previousHandler;
    }
  };
}

export function stopSpeaking(): void {
  activeSessionId += 1;
  const synth = getSpeechSynthesis();
  if (!synth) {
    return;
  }
  try {
    synth.cancel();
  } catch {
    // Ignore cancel errors in restricted browser environments.
  }
}

function formatBcp47Lang(lang: string, fallback: string): string {
  const cleaned = lang.trim().replace(/_/g, "-");
  return cleaned || fallback;
}

export function speak(
  text: string,
  locale: Locale,
  options?: SpeakOptions,
): SpeakResult {
  const synth = getSpeechSynthesis();
  if (!synth) {
    return { ok: false };
  }

  activeSessionId += 1;
  const sessionId = activeSessionId;

  try {
    // Cancel any previous utterance so the new phrase speaks immediately.
    synth.cancel();

    const utterance = new window.SpeechSynthesisUtterance(text);
    const voices = refreshVoices(synth);
    const voice = selectVoice(voices, locale);
    const fallbackLang = getDefaultSpeechLang(locale);

    if (voice) {
      utterance.voice = voice;
      utterance.lang = formatBcp47Lang(voice.lang, fallbackLang);
    } else {
      utterance.lang = fallbackLang;
    }

    utterance.onerror = (event) => {
      if (sessionId !== activeSessionId) {
        return;
      }
      // Canceling speech on repeat or close fires "canceled"/"interrupted", not a synthesis failure.
      if (event.error === "canceled" || event.error === "interrupted") {
        return;
      }
      options?.onError?.();
    };

    synth.speak(utterance);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
