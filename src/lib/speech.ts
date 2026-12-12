import type { Locale } from "@/lib/i18n/dictionaries";
import { SPEECH_RATE_VALUES, type SpeechRate } from "@/lib/settings";

export interface SpeechVoiceLike {
  lang: string;
  localService: boolean;
  name?: string;
  voiceURI?: string;
}

export interface SpeakOptions {
  onError?: () => void;
  voiceId?: string | null;
  rate?: SpeechRate;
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

export function getVoiceId(voice: SpeechVoiceLike): string {
  const uri = voice.voiceURI?.trim();
  if (uri) {
    return uri;
  }
  const name = voice.name?.trim();
  if (name) {
    return name;
  }
  return normalizeLangTag(voice.lang);
}

export function formatVoiceLabel(voice: SpeechVoiceLike): string {
  const name = voice.name?.trim();
  const lang = voice.lang.trim().replace(/_/g, "-");
  if (name && lang && !name.toLowerCase().includes(lang.toLowerCase())) {
    return `${name} (${lang})`;
  }
  return name || lang || getVoiceId(voice);
}

export function getVoicesForLocale<T extends SpeechVoiceLike>(
  voices: readonly T[],
  locale: Locale,
): T[] {
  const byId = new Map<string, T>();

  for (const voice of voices) {
    if (getVoicePriority(voice.lang, locale) === null) {
      continue;
    }
    const id = getVoiceId(voice);
    const existing = byId.get(id);
    if (!existing || (voice.localService && !existing.localService)) {
      byId.set(id, voice);
    }
  }

  return Array.from(byId.values()).sort((a, b) => {
    const priorityA =
      getVoicePriority(a.lang, locale) ?? Number.POSITIVE_INFINITY;
    const priorityB =
      getVoicePriority(b.lang, locale) ?? Number.POSITIVE_INFINITY;
    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }
    if (a.localService !== b.localService) {
      return a.localService ? -1 : 1;
    }
    const nameA = a.name?.trim() || getVoiceId(a);
    const nameB = b.name?.trim() || getVoiceId(b);
    return nameA.localeCompare(nameB);
  });
}

export function selectVoice<T extends SpeechVoiceLike>(
  voices: readonly T[],
  locale: Locale,
  preferredVoiceId?: string | null,
): T | null {
  const normalizedPreferred = preferredVoiceId?.trim() || null;
  if (normalizedPreferred) {
    const matched = voices.find(
      (voice) =>
        getVoicePriority(voice.lang, locale) !== null &&
        getVoiceId(voice) === normalizedPreferred,
    );
    if (matched) {
      return matched;
    }
  }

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
    return [...cachedVoices];
  } catch {
    return [...cachedVoices];
  }
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  const synth = getSpeechSynthesis();
  if (!synth) {
    return [];
  }
  return refreshVoices(synth);
}

export function subscribeVoices(
  listener: (voices: SpeechSynthesisVoice[]) => void,
): () => void {
  const synth = getSpeechSynthesis();
  if (!synth) {
    return () => {};
  }

  listener(refreshVoices(synth));

  const handleVoicesChanged = () => {
    listener(refreshVoices(synth));
  };

  if (typeof synth.addEventListener === "function") {
    synth.addEventListener("voiceschanged", handleVoicesChanged);
    return () => {
      synth.removeEventListener("voiceschanged", handleVoicesChanged);
    };
  }

  const previousHandler = synth.onvoiceschanged;
  const wrappedHandler: (this: SpeechSynthesis, ev: Event) => void = function (
    event,
  ) {
    if (typeof previousHandler === "function") {
      previousHandler.call(this, event);
    }
    handleVoicesChanged();
  };
  synth.onvoiceschanged = wrappedHandler;
  return () => {
    if (synth.onvoiceschanged === wrappedHandler) {
      synth.onvoiceschanged = previousHandler;
    }
  };
}

export function prepareSpeech(): () => void {
  return subscribeVoices(() => {});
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
    const voice = selectVoice(voices, locale, options?.voiceId);
    const fallbackLang = getDefaultSpeechLang(locale);
    const rateKey = options?.rate ?? "normal";
    utterance.rate = SPEECH_RATE_VALUES[rateKey];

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
