import type { Locale } from "@/lib/i18n/dictionaries";

export const FALLBACK_DETECTED_LOCALE: Locale = "en";

export interface NavigatorLanguageLike {
  readonly languages?: readonly (string | null | undefined)[] | null;
  readonly language?: string | null;
}

export function matchSupportedLocale(
  tag: string | null | undefined,
): Locale | null {
  if (typeof tag !== "string") {
    return null;
  }

  const normalized = tag.trim().replace(/_/g, "-").toLowerCase();
  if (!normalized) {
    return null;
  }

  const primary = normalized.split("-")[0];
  if (primary === "es" || primary === "en") {
    return primary;
  }

  return null;
}

export function detectLocaleFromLanguages(
  languages?: readonly (string | null | undefined)[] | null,
  fallbackLanguage?: string | null,
): Locale {
  if (languages && languages.length > 0) {
    for (const tag of languages) {
      const matched = matchSupportedLocale(tag);
      if (matched) {
        return matched;
      }
    }
    return FALLBACK_DETECTED_LOCALE;
  }

  const fallbackMatched = matchSupportedLocale(fallbackLanguage);
  return fallbackMatched ?? FALLBACK_DETECTED_LOCALE;
}

export function detectBrowserLocale(
  nav?: NavigatorLanguageLike | null,
): Locale {
  const target =
    nav !== undefined
      ? nav
      : typeof navigator !== "undefined"
        ? navigator
        : null;

  if (!target) {
    return FALLBACK_DETECTED_LOCALE;
  }

  return detectLocaleFromLanguages(target.languages, target.language);
}

export function resolveLocale(
  storedLocale: Locale | null,
  nav?: NavigatorLanguageLike | null,
): Locale {
  if (storedLocale !== null) {
    return storedLocale;
  }
  return detectBrowserLocale(nav);
}
