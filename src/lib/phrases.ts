import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";

export const PHRASE_IDS = [
  "help",
  "pain",
  "cold",
  "hot",
  "thirsty",
  "bathroom",
  "uncomfortable",
  "rest",
  "notUnderstood",
  "moreTime",
  "question",
] as const;

export type PhraseId = (typeof PHRASE_IDS)[number];

export const PAIN_INTENSITIES = ["mild", "moderate", "severe"] as const;

export type PainIntensity = (typeof PAIN_INTENSITIES)[number];

export function buildPainPhrase(
  locale: Locale,
  intensity: PainIntensity | null = null,
): string {
  const dictionary = dictionaries[locale];
  if (!intensity) {
    return dictionary.phrases.pain;
  }
  return dictionary.pain.phrases[intensity];
}

export function getPhraseText(
  locale: Locale,
  phraseId: PhraseId,
  painIntensity: PainIntensity | null = null,
): string {
  if (phraseId === "pain") {
    return buildPainPhrase(locale, painIntensity);
  }
  return dictionaries[locale].phrases[phraseId];
}
